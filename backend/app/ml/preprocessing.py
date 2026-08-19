import numpy as np
from typing import Dict, Optional


def preprocess_soil_data(
    nitrogen: Optional[float] = None,
    phosphorus: Optional[float] = None,
    potassium: Optional[float] = None,
    ph: Optional[float] = None,
    organic_carbon: Optional[float] = None,
    moisture: Optional[float] = None,
    soil_type: Optional[str] = None,
) -> Dict:
    return {
        "nitrogen": _normalize(nitrogen, 0, 200),
        "phosphorus": _normalize(phosphorus, 0, 200),
        "potassium": _normalize(potassium, 0, 500),
        "ph": _normalize(ph, 0, 14),
        "organic_carbon": _normalize(organic_carbon, 0, 10),
        "moisture": _normalize(moisture, 0, 100),
        "soil_type": soil_type,
    }


def preprocess_weather_data(
    temperature: Optional[float] = None,
    humidity: Optional[float] = None,
    rainfall: Optional[float] = None,
) -> Dict:
    return {
        "temperature": temperature,
        "humidity": humidity,
        "rainfall": rainfall,
    }


def prepare_model_input(
    nitrogen: float,
    phosphorus: float,
    potassium: float,
    ph: float,
    temperature: float,
    humidity: float,
    rainfall: float,
) -> np.ndarray:
    return np.array([[nitrogen, phosphorus, potassium, ph, temperature, humidity, rainfall]])


def _normalize(value, min_val, max_val):
    if value is None:
        return None
    return max(0, min(1, (value - min_val) / (max_val - min_val) if max_val > min_val else 0))
