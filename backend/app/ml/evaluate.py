import os
import json
import numpy as np
import joblib
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

MODEL_DIR = os.path.join(os.path.dirname(__file__), "saved_models")


def evaluate_models():
    rf_path = os.path.join(MODEL_DIR, "random_forest.pkl")
    lr_path = os.path.join(MODEL_DIR, "logistic_regression.pkl")

    if not os.path.exists(rf_path) or not os.path.exists(lr_path):
        print("Models not found. Please train first.")
        return None

    from app.ml.train import generate_training_data
    from sklearn.model_selection import train_test_split

    X, y = generate_training_data()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    rf = joblib.load(rf_path)
    lr = joblib.load(lr_path)

    rf_pred = rf.predict(X_test)
    lr_pred = lr.predict(X_test)

    results = {
        "random_forest": {
            "accuracy": float(accuracy_score(y_test, rf_pred)),
            "classification_report": classification_report(y_test, rf_pred, output_dict=True),
        },
        "logistic_regression": {
            "accuracy": float(accuracy_score(y_test, lr_pred)),
            "classification_report": classification_report(y_test, lr_pred, output_dict=True),
        },
    }

    print("=== Random Forest ===")
    print(f"Accuracy: {results['random_forest']['accuracy']:.4f}")
    print(classification_report(y_test, rf_pred))

    print("=== Logistic Regression ===")
    print(f"Accuracy: {results['logistic_regression']['accuracy']:.4f}")
    print(classification_report(y_test, lr_pred))

    metrics_path = os.path.join(MODEL_DIR, "evaluation.json")
    with open(metrics_path, "w") as f:
        json.dump(results, f, indent=2)

    return results


if __name__ == "__main__":
    evaluate_models()
