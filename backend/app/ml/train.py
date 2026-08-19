import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
import joblib

MODEL_DIR = os.path.join(os.path.dirname(__file__), "saved_models")


def generate_training_data():
    csv_path = os.path.join(os.path.dirname(__file__), "data", "Crop_recommendation.csv")
    if os.path.exists(csv_path):
        df = pd.read_csv(csv_path)
        feature_cols = ["N", "P", "K", "ph", "temperature", "humidity", "rainfall"]
        X = df[feature_cols].values
        y = df["label"].str.title().values
        print(f"Loaded {len(X)} samples from Kaggle Crop Recommendation dataset!")
        return X, y

    np.random.seed(42)
    n_samples = 5000

    crops = [
        "Rice", "Wheat", "Maize", "Cotton", "Sugarcane",
        "Groundnut", "Soybean", "Tomato", "Potato", "Onion",
        "Chickpea", "Mustard", "Sunflower", "Pigeon Pea", "Turmeric",
    ]

    data = []
    labels = []

    crop_params = {
        "Rice": {"n": (80, 200), "p": (20, 80), "k": (40, 200), "ph": (5.5, 7.0), "temp": (20, 37), "hum": (50, 90), "rain": (1000, 3000)},
        "Wheat": {"n": (40, 120), "p": (20, 70), "k": (30, 150), "ph": (6.0, 7.5), "temp": (10, 25), "hum": (40, 70), "rain": (400, 1200)},
        "Maize": {"n": (60, 150), "p": (25, 70), "k": (40, 160), "ph": (5.5, 7.5), "temp": (18, 33), "hum": (40, 80), "rain": (500, 1500)},
        "Cotton": {"n": (40, 120), "p": (20, 60), "k": (40, 160), "ph": (6.0, 8.0), "temp": (20, 35), "hum": (40, 70), "rain": (600, 1200)},
        "Sugarcane": {"n": (60, 200), "p": (30, 100), "k": (60, 200), "ph": (6.0, 7.5), "temp": (20, 38), "hum": (50, 85), "rain": (1000, 2500)},
        "Groundnut": {"n": (10, 50), "p": (20, 80), "k": (30, 120), "ph": (6.0, 7.0), "temp": (22, 32), "hum": (30, 70), "rain": (400, 1000)},
        "Soybean": {"n": (10, 40), "p": (25, 80), "k": (30, 120), "ph": (6.0, 7.5), "temp": (20, 32), "hum": (40, 80), "rain": (500, 1200)},
        "Tomato": {"n": (40, 120), "p": (30, 80), "k": (50, 150), "ph": (6.0, 7.0), "temp": (18, 30), "hum": (40, 70), "rain": (400, 800)},
        "Potato": {"n": (60, 150), "p": (40, 100), "k": (80, 200), "ph": (5.0, 6.5), "temp": (15, 25), "hum": (50, 80), "rain": (500, 1000)},
        "Onion": {"n": (30, 100), "p": (25, 70), "k": (40, 140), "ph": (6.0, 7.5), "temp": (15, 30), "hum": (40, 70), "rain": (400, 800)},
        "Chickpea": {"n": (5, 30), "p": (25, 80), "k": (30, 100), "ph": (6.0, 7.5), "temp": (15, 30), "hum": (30, 60), "rain": (400, 800)},
        "Mustard": {"n": (20, 80), "p": (20, 60), "k": (20, 80), "ph": (6.0, 7.5), "temp": (10, 25), "hum": (30, 60), "rain": (300, 700)},
        "Sunflower": {"n": (20, 80), "p": (25, 70), "k": (30, 120), "ph": (6.0, 7.5), "temp": (18, 30), "hum": (30, 60), "rain": (400, 800)},
        "Pigeon Pea": {"n": (5, 30), "p": (20, 60), "k": (30, 100), "ph": (6.0, 7.5), "temp": (18, 33), "hum": (40, 70), "rain": (400, 1000)},
        "Turmeric": {"n": (30, 100), "p": (20, 60), "k": (50, 150), "ph": (5.5, 7.5), "temp": (20, 35), "hum": (50, 85), "rain": (1000, 2000)},
    }

    samples_per_crop = n_samples // len(crops)
    for crop in crops:
        params = crop_params[crop]
        for _ in range(samples_per_crop):
            n = np.random.uniform(params["n"][0] * 0.5, params["n"][1] * 1.2)
            p = np.random.uniform(params["p"][0] * 0.5, params["p"][1] * 1.2)
            k = np.random.uniform(params["k"][0] * 0.5, params["k"][1] * 1.2)
            ph = np.random.uniform(params["ph"][0] - 0.5, params["ph"][1] + 0.5)
            temp = np.random.uniform(params["temp"][0] - 3, params["temp"][1] + 3)
            hum = np.random.uniform(params["hum"][0] - 5, params["hum"][1] + 5)
            rain = np.random.uniform(params["rain"][0] * 0.5, params["rain"][1] * 1.2)

            data.append([n, p, k, ph, temp, hum, rain])
            labels.append(crop)

    return np.array(data), np.array(labels)


def train_models():
    os.makedirs(MODEL_DIR, exist_ok=True)

    X, y = generate_training_data()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    rf = RandomForestClassifier(n_estimators=200, max_depth=15, random_state=42, n_jobs=-1)
    rf.fit(X_train, y_train)
    rf_accuracy = accuracy_score(y_test, rf.predict(X_test))

    lr = LogisticRegression(max_iter=1000, random_state=42)
    lr.fit(X_train, y_train)
    lr_accuracy = accuracy_score(y_test, lr.predict(X_test))

    joblib.dump(rf, os.path.join(MODEL_DIR, "random_forest.pkl"))
    joblib.dump(lr, os.path.join(MODEL_DIR, "logistic_regression.pkl"))

    metrics = {
        "random_forest": {
            "accuracy": float(rf_accuracy),
            "n_estimators": 200,
            "max_depth": 15,
        },
        "logistic_regression": {
            "accuracy": float(lr_accuracy),
            "max_iter": 1000,
        },
        "n_samples": len(X),
        "n_features": X.shape[1],
        "n_classes": len(set(y)),
    }

    with open(os.path.join(MODEL_DIR, "metrics.json"), "w") as f:
        json.dump(metrics, f, indent=2)

    print(f"Random Forest accuracy: {rf_accuracy:.4f}")
    print(f"Logistic Regression accuracy: {lr_accuracy:.4f}")
    print(f"Models saved to {MODEL_DIR}")

    return metrics


if __name__ == "__main__":
    train_models()
