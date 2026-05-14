import pandas as pd
import joblib
import time

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score

# Start timer
start_time = time.time()

# Load dataset
data = pd.read_csv("../data/weather1.csv")

print("\nDataset Loaded Successfully!")

# ==============================
# BALANCED SAMPLING FROM STATES
# ==============================

data = (
    data.groupby("state", group_keys=False)
    .apply(lambda x: x.sample(min(len(x), 2000), random_state=42))
)

print(f"\nDataset Size After Sampling: {len(data)} rows")

# ==============================
# HANDLE MISSING VALUES
# ==============================

numeric_cols = data.select_dtypes(
    include=["float64", "int64"]
).columns

for col in numeric_cols:
    data[col] = data[col].fillna(
        data[col].median()
    )

# ==============================
# FEATURE ENGINEERING
# ==============================

# Temperature instability
data["temp_instability"] = (
    data["max_temp"] - data["min_temp"]
)

# Wind contribution
wind_factor = (
    data["wind_speed"] / 12
).clip(0, 1) * 25

# Rainfall contribution
rain_factor = (
    data["rainfall"] / 50
).clip(0, 1) * 35

# Pressure contribution
pressure_factor = (
    (1018 - data["air_pressure"]) / 18
).clip(0, 1) * 20

# Temperature instability contribution
temp_factor = (
    data["temp_instability"] / 20
).clip(0, 1) * 20

# Final hailstorm probability
data["hailstorm_probability"] = (
    wind_factor +
    rain_factor +
    pressure_factor +
    temp_factor
)

# Keep within 0-100
data["hailstorm_probability"] = (
    data["hailstorm_probability"]
    .clip(0, 100)
)

# ==============================
# FEATURES
# ==============================

features = [
    "avg_temp",
    "min_temp",
    "max_temp",
    "temp_instability",
    "wind_speed",
    "air_pressure",
    "elevation",
    "latitude",
    "longitude",
    "rainfall"
]

# Keep only required columns
data = data[
    features + ["hailstorm_probability"]
]

print(f"\nFinal Dataset Size: {len(data)} rows")

# ==============================
# TRAIN TEST SPLIT
# ==============================

X = data[features]

y = data["hailstorm_probability"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("\nTraining model...\n")

# ==============================
# MODEL
# ==============================

model = RandomForestRegressor(
    n_estimators=20,
    random_state=42,
    n_jobs=-1
)

# Train model
model.fit(X_train, y_train)

# ==============================
# PREDICTIONS
# ==============================

y_pred = model.predict(X_test)

# ==============================
# EVALUATION
# ==============================

mae = mean_absolute_error(
    y_test,
    y_pred
)

r2 = r2_score(
    y_test,
    y_pred
)

print(f"\nMean Absolute Error: {mae:.2f}")

print(f"R² Score: {r2:.2f}")

# ==============================
# SAVE MODEL
# ==============================

joblib.dump(
    model,
    "../models/hailstorm_model.pkl"
)

print("\nModel saved successfully!")

# ==============================
# TRAINING TIME
# ==============================

end_time = time.time()

training_time = (
    end_time - start_time
) / 60

print(
    f"\nTraining Time: "
    f"{training_time:.2f} minutes"
)