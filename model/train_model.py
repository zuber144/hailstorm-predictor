import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report


# Load dataset
data = pd.read_csv("../data/weather1.csv")

print("\nDataset Loaded Successfully!")

# Create hailstorm labels using rules
data["hailstorm"] = (
    (data["wind_speed"] > 4) &
    (data["rainfall"] > 10) &
    (data["air_pressure"] < 1018)
).astype(int)

# Select features
features = [
    "avg_temp",
    "min_temp",
    "max_temp",
    "wind_speed",
    "air_pressure",
    "elevation",
    "latitude",
    "longitude",
    "rainfall"
]

# Keep required columns
data = data[features + ["hailstorm"]]

# Remove missing values
data = data.dropna()

print(f"\nDataset Size: {len(data)} rows")

# Features and labels
X = data[features]
y = data["hailstorm"]

# Split dataset
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42
)

print("\nTraining model...\n")

# Random Forest Model
model = RandomForestClassifier(
    n_estimators=100,
    random_state=42
)

# Train
model.fit(X_train, y_train)

# Predict
y_pred = model.predict(X_test)

# Accuracy
accuracy = accuracy_score(y_test, y_pred)

print(f"\nModel Accuracy: {accuracy * 100:.2f}%\n")

# Detailed report
print(classification_report(y_test, y_pred))

# Save model
joblib.dump(model, "hailstorm_model.pkl")

print("\nModel saved successfully!")