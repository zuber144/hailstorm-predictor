import os
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Hailstorm Prediction API",
    description="Karnataka Weather Intelligence — AI Risk Dashboard",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Model loading ─────────────────────────────────────────────────────────────
BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BACKEND_DIR, "ml", "models", "hailstorm_model.pkl")

try:
    model = joblib.load(MODEL_PATH)
    print(f"Model loaded from {MODEL_PATH}")
except Exception as e:
    model = None
    print(f"Model not loaded: {e}")


# ── Schema ────────────────────────────────────────────────────────────────────
class WeatherInput(BaseModel):
    avg_temp: float
    min_temp: float
    max_temp: float
    wind_speed: float
    air_pressure: float
    elevation: float
    latitude: float
    longitude: float
    rainfall: float


# ── Helpers ───────────────────────────────────────────────────────────────────
def get_risk_label(probability: float) -> str:
    if probability < 20:
        return "VERY LOW"
    elif probability < 40:
        return "LOW"
    elif probability < 60:
        return "MODERATE"
    elif probability < 80:
        return "HIGH"
    else:
        return "SEVERE"


def get_analyses(data: WeatherInput, temp_instability: float) -> list[str]:
    analyses = []
    if data.rainfall > 15:
        analyses.append("Heavy rainfall detected")
    if data.wind_speed > 5:
        analyses.append("Strong wind conditions detected")
    if data.air_pressure < 1005:
        analyses.append("Low pressure instability detected")
    if temp_instability > 15:
        analyses.append("High atmospheric instability detected")
    if not analyses:
        analyses.append("Atmospheric conditions are stable")
    return analyses


# ── Endpoints ─────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "service": "Hailstorm Prediction API",
        "status": "running",
        "model_loaded": model is not None,
    }


@app.post("/predict")
def predict(data: WeatherInput):
    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Train the model first.",
        )

    # Feature engineering — must match train_model.py
    temp_instability = data.max_temp - data.min_temp

    features = pd.DataFrame([{
        "avg_temp": data.avg_temp,
        "min_temp": data.min_temp,
        "max_temp": data.max_temp,
        "temp_instability": temp_instability,
        "wind_speed": data.wind_speed,
        "air_pressure": data.air_pressure,
        "elevation": data.elevation,
        "latitude": data.latitude,
        "longitude": data.longitude,
        "rainfall": data.rainfall,
    }])

    raw = model.predict(features)[0]
    probability = float(max(0.0, min(raw, 100.0)))

    return {
        "probability": round(probability, 2),
        "risk": get_risk_label(probability),
        "analyses": get_analyses(data, temp_instability),
    }
