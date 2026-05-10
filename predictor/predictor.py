import joblib
import pandas as pd

# Load trained model
model = joblib.load("../model/hailstorm_model.pkl")

print("\n===== HAILSTORM PREDICTION SYSTEM =====\n")

# User input
avg_temp = float(input("Enter Average Temperature: "))
min_temp = float(input("Enter Minimum Temperature: "))
max_temp = float(input("Enter Maximum Temperature: "))
wind_speed = float(input("Enter Wind Speed: "))
air_pressure = float(input("Enter Air Pressure: "))
elevation = float(input("Enter Elevation: "))
latitude = float(input("Enter Latitude: "))
longitude = float(input("Enter Longitude: "))
rainfall = float(input("Enter Rainfall: "))

# Create dataframe
features = pd.DataFrame([{
    "avg_temp": avg_temp,
    "min_temp": min_temp,
    "max_temp": max_temp,
    "wind_speed": wind_speed,
    "air_pressure": air_pressure,
    "elevation": elevation,
    "latitude": latitude,
    "longitude": longitude,
    "rainfall": rainfall
}])

# Prediction
prediction = model.predict(features)[0]

# Probability
probability = model.predict_proba(features)[0][1] * 100

print("\n===== RESULT =====\n")

if prediction == 1:
    print("⚠ HIGH POSSIBILITY OF HAILSTORM")
else:
    print("✅ LOW POSSIBILITY OF HAILSTORM")

print(f"Confidence: {probability:.2f}%")