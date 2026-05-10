import os
import subprocess
import joblib
import pandas as pd
import sys

from sklearn.metrics import accuracy_score
from sklearn.model_selection import train_test_split


MODEL_PATH = "model/hailstorm_model.pkl"
DATA_PATH = "data/weather.csv"


def clear_screen():
    os.system("cls" if os.name == "nt" else "clear")


def train_model():
    print("\nTraining model...\n")

    try:
        subprocess.run(
            [sys.executable, "train_model.py"],
            cwd="model",
            check=True
        )

    except Exception as e:
        print(f"\nError while training model:\n{e}")


def predict_hailstorm():
    print("\n===== HAILSTORM PREDICTION =====\n")

    try:
        # Load trained model
        model = joblib.load(MODEL_PATH)

        # User Inputs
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

    except FileNotFoundError:
        print("\nModel not found!")
        print("Please train the model first.")

    except Exception as e:
        print(f"\nError:\n{e}")


def show_accuracy():
    print("\n===== MODEL ACCURACY =====\n")

    try:
        # Load dataset
        data = pd.read_csv(DATA_PATH)

        # Create hailstorm labels again
        data["hailstorm"] = (
            (data["wind_speed"] > 4) &
            (data["rainfall"] > 10) &
            (data["air_pressure"] < 1018)
        ).astype(int)

        # Features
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

        # Clean dataset
        data = data[features + ["hailstorm"]]
        data = data.dropna()

        # Split data
        X = data[features]
        y = data["hailstorm"]

        X_train, X_test, y_train, y_test = train_test_split(
            X,
            y,
            test_size=0.2,
            random_state=42
        )

        # Load model
        model = joblib.load(MODEL_PATH)

        # Predict
        y_pred = model.predict(X_test)

        # Accuracy
        accuracy = accuracy_score(y_test, y_pred)

        print(f"Model Accuracy: {accuracy * 100:.2f}%")

    except FileNotFoundError:
        print("\nDataset or model not found!")

    except Exception as e:
        print(f"\nError:\n{e}")


def main():
    while True:
        clear_screen()

        print("\n=" * 45)
        print("     HAILSTORM PREDICTION SYSTEM")
        print("=" * 45)

        print("\n1. Train Model")
        print("2. Predict Hailstorm")
        print("3. Show Accuracy")
        print("4. Exit")

        choice = input("\nEnter your choice: ")

        if choice == "1":
            train_model()

        elif choice == "2":
            predict_hailstorm()

        elif choice == "3":
            show_accuracy()

        elif choice == "4":
            print("\nExiting system...")
            break

        else:
            print("\nInvalid choice!")

        input("\nPress Enter to continue...")


if __name__ == "__main__":
    main()