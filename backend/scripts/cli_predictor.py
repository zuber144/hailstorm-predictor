import os
import subprocess
import joblib
import pandas as pd
import sys

from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split


MODEL_PATH = "model/hailstorm_model.pkl"
DATA_PATH = "data/weather1.csv"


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

    print("\n====================================")
    print("   HAILSTORM PREDICTION SYSTEM")
    print("====================================\n")

    try:

        # Load model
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

        # Feature engineering
        temp_instability = max_temp - min_temp

        # Create dataframe
        features = pd.DataFrame([{
            "avg_temp": avg_temp,
            "min_temp": min_temp,
            "max_temp": max_temp,
            "temp_instability": temp_instability,
            "wind_speed": wind_speed,
            "air_pressure": air_pressure,
            "elevation": elevation,
            "latitude": latitude,
            "longitude": longitude,
            "rainfall": rainfall
        }])

        # Predict probability
        probability = model.predict(features)[0]

        # Clamp between 0 and 100
        probability = max(0, min(probability, 100))

        print("\n========== PREDICTION RESULT ==========\n")

        print(f"Hailstorm Probability : {probability:.2f}%")

        # Risk interpretation
        if probability < 20:
            risk = "VERY LOW"

        elif probability < 40:
            risk = "LOW"

        elif probability < 60:
            risk = "MODERATE"

        elif probability < 80:
            risk = "HIGH"

        else:
            risk = "SEVERE"

        print(f"Risk Level            : {risk}")

        # Risk Meter
        bars = int(probability // 5)

        print("\nRisk Meter:")
        print("[" + "█" * bars + "-" * (20 - bars) + "]")

        # Weather analysis
        print("\n===== WEATHER ANALYSIS =====")

        if rainfall > 15:
            print("• Heavy rainfall detected")

        if wind_speed > 5:
            print("• Strong wind conditions detected")

        if air_pressure < 1005:
            print("• Low pressure instability detected")

        if temp_instability > 15:
            print("• High atmospheric instability detected")

        print("\n====================================")

    except FileNotFoundError:
        print("\nModel not found!")
        print("Please train the model first.")

    except Exception as e:
        print(f"\nError:\n{e}")


def show_accuracy():

    print("\n===== MODEL PERFORMANCE =====\n")

    try:

        # Load dataset
        data = pd.read_csv(DATA_PATH)

        # Balanced sampling
        data = (
            data.groupby("state", group_keys=False)
            .apply(
                lambda x: x.sample(
                    min(len(x), 2000),
                    random_state=42
                )
            )
        )

        # Fill missing numeric values
        numeric_cols = data.select_dtypes(
            include=["float64", "int64"]
        ).columns

        for col in numeric_cols:
            data[col] = data[col].fillna(
                data[col].median()
            )

        # Feature engineering
        data["temp_instability"] = (
            data["max_temp"] - data["min_temp"]
        )

        # Probability generation
        wind_factor = (
            data["wind_speed"] /
            data["wind_speed"].max()
        ) * 25

        rain_factor = (
            data["rainfall"] /
            data["rainfall"].max()
        ) * 35

        pressure_factor = (
            (1025 - data["air_pressure"]) /
            (1025 - data["air_pressure"].min())
        ) * 20

        temp_factor = (
            data["temp_instability"] /
            data["temp_instability"].max()
        ) * 20

        data["hailstorm_probability"] = (
            wind_factor +
            rain_factor +
            pressure_factor +
            temp_factor
        ).clip(0, 100)

        # Features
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

        # Dataset
        data = data[
            features + ["hailstorm_probability"]
        ]

        # Split
        X = data[features]

        y = data["hailstorm_probability"]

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

        # Metrics
        mae = mean_absolute_error(
            y_test,
            y_pred
        )

        r2 = r2_score(
            y_test,
            y_pred
        )

        print(f"Mean Absolute Error : {mae:.2f}")

        print(f"R² Score            : {r2:.2f}")

    except FileNotFoundError:
        print("\nDataset or model not found!")

    except Exception as e:
        print(f"\nError:\n{e}")


def main():
    while True:

        print("=" * 45)
        print("     HAILSTORM PREDICTION SYSTEM")
        print("=" * 45)

        print("\n1. Train Model")
        print("2. Predict Hailstorm")
        print("3. Show Model Performance")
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