import os
import json
import numpy as np
from typing import List, Optional
from app.schemas.crop import RecommendationItem, CropExplanation

CROP_DATABASE = {
    "Rice": {
        "n_range": (80, 200), "p_range": (20, 80), "k_range": (40, 200),
        "ph_range": (5.5, 7.0), "temp_range": (20, 37), "rainfall_range": (1000, 3000),
        "water": "High", "days": 120, "seasons": ["Kharif"],
        "soils": ["clay", "loamy", "alluvial", "black"],
        "desc": "Staple cereal crop, major food source across Asia.",
    },
    "Wheat": {
        "n_range": (40, 120), "p_range": (20, 70), "k_range": (30, 150),
        "ph_range": (6.0, 7.5), "temp_range": (10, 25), "rainfall_range": (400, 1200),
        "water": "Medium", "days": 120, "seasons": ["Rabi"],
        "soils": ["loamy", "clay", "alluvial"],
        "desc": "Second most important cereal crop globally.",
    },
    "Maize": {
        "n_range": (60, 150), "p_range": (25, 70), "k_range": (40, 160),
        "ph_range": (5.5, 7.5), "temp_range": (18, 33), "rainfall_range": (500, 1500),
        "water": "Medium", "days": 90, "seasons": ["Kharif", "Rabi"],
        "soils": ["loamy", "sandy", "alluvial"],
        "desc": "Versatile cereal used for food, feed, and industrial purposes.",
    },
    "Cotton": {
        "n_range": (40, 120), "p_range": (20, 60), "k_range": (40, 160),
        "ph_range": (6.0, 8.0), "temp_range": (20, 35), "rainfall_range": (600, 1200),
        "water": "Medium", "days": 150, "seasons": ["Kharif"],
        "soils": ["black", "loamy", "alluvial"],
        "desc": "Major fiber crop, important for textile industry.",
    },
    "Sugarcane": {
        "n_range": (60, 200), "p_range": (30, 100), "k_range": (60, 200),
        "ph_range": (6.0, 7.5), "temp_range": (20, 38), "rainfall_range": (1000, 2500),
        "water": "High", "days": 365, "seasons": ["Kharif"],
        "soils": ["loamy", "clay", "alluvial", "black"],
        "desc": "Perennial crop used for sugar production and biofuel.",
    },
    "Groundnut": {
        "n_range": (10, 50), "p_range": (20, 80), "k_range": (30, 120),
        "ph_range": (6.0, 7.0), "temp_range": (22, 32), "rainfall_range": (400, 1000),
        "water": "Low", "days": 100, "seasons": ["Kharif"],
        "soils": ["sandy", "red", "loamy"],
        "desc": "Important oilseed crop, rich in protein and healthy fats.",
    },
    "Soybean": {
        "n_range": (10, 40), "p_range": (25, 80), "k_range": (30, 120),
        "ph_range": (6.0, 7.5), "temp_range": (20, 32), "rainfall_range": (500, 1200),
        "water": "Medium", "days": 100, "seasons": ["Kharif"],
        "soils": ["black", "loamy", "alluvial"],
        "desc": "Major oilseed and protein crop.",
    },
    "Tomato": {
        "n_range": (40, 120), "p_range": (30, 80), "k_range": (50, 150),
        "ph_range": (6.0, 7.0), "temp_range": (18, 30), "rainfall_range": (400, 800),
        "water": "Medium", "days": 75, "seasons": ["Kharif", "Rabi"],
        "soils": ["loamy", "sandy", "alluvial"],
        "desc": "Widely grown vegetable, rich in lycopene.",
    },
    "Potato": {
        "n_range": (60, 150), "p_range": (40, 100), "k_range": (80, 200),
        "ph_range": (5.0, 6.5), "temp_range": (15, 25), "rainfall_range": (500, 1000),
        "water": "Medium", "days": 90, "seasons": ["Rabi"],
        "soils": ["loamy", "sandy", "alluvial"],
        "desc": "Important tuber crop, staple food in many regions.",
    },
    "Onion": {
        "n_range": (30, 100), "p_range": (25, 70), "k_range": (40, 140),
        "ph_range": (6.0, 7.5), "temp_range": (15, 30), "rainfall_range": (400, 800),
        "water": "Low", "days": 110, "seasons": ["Rabi", "Kharif"],
        "soils": ["loamy", "sandy", "alluvial"],
        "desc": "Essential vegetable used in cuisines worldwide.",
    },
    "Chickpea": {
        "n_range": (5, 30), "p_range": (25, 80), "k_range": (30, 100),
        "ph_range": (6.0, 7.5), "temp_range": (15, 30), "rainfall_range": (400, 800),
        "water": "Low", "days": 100, "seasons": ["Rabi"],
        "soils": ["loamy", "clay", "alluvial", "black"],
        "desc": "Major pulse crop, important source of protein.",
    },
    "Pigeon Pea": {
        "n_range": (5, 30), "p_range": (20, 60), "k_range": (30, 100),
        "ph_range": (6.0, 7.5), "temp_range": (18, 33), "rainfall_range": (400, 1000),
        "water": "Low", "days": 150, "seasons": ["Kharif"],
        "soils": ["loamy", "black", "clay"],
        "desc": "Important perennial pulse crop in tropical regions.",
    },
    "Mustard": {
        "n_range": (20, 80), "p_range": (20, 60), "k_range": (20, 80),
        "ph_range": (6.0, 7.5), "temp_range": (10, 25), "rainfall_range": (300, 700),
        "water": "Low", "days": 110, "seasons": ["Rabi"],
        "soils": ["loamy", "sandy", "alluvial"],
        "desc": "Important oilseed crop, also used as spice.",
    },
    "Sunflower": {
        "n_range": (20, 80), "p_range": (25, 70), "k_range": (30, 120),
        "ph_range": (6.0, 7.5), "temp_range": (18, 30), "rainfall_range": (400, 800),
        "water": "Medium", "days": 90, "seasons": ["Kharif", "Rabi"],
        "soils": ["loamy", "sandy", "alluvial"],
        "desc": "Oilseed crop with high nutritional value.",
    },
    "Mango": {
        "n_range": (20, 80), "p_range": (15, 60), "k_range": (30, 120),
        "ph_range": (5.5, 7.5), "temp_range": (22, 38), "rainfall_range": (750, 2500),
        "water": "Medium", "days": 150, "seasons": ["Kharif"],
        "soils": ["loamy", "alluvial", "red"],
        "desc": "King of fruits, major tropical fruit crop.",
    },
    "Banana": {
        "n_range": (60, 200), "p_range": (30, 100), "k_range": (80, 250),
        "ph_range": (6.0, 7.5), "temp_range": (15, 35), "rainfall_range": (1000, 2500),
        "water": "High", "days": 300, "seasons": ["Kharif"],
        "soils": ["loamy", "clay", "alluvial", "red"],
        "desc": "Major fruit crop, consumed worldwide.",
    },
    "Turmeric": {
        "n_range": (30, 100), "p_range": (20, 60), "k_range": (50, 150),
        "ph_range": (5.5, 7.5), "temp_range": (20, 35), "rainfall_range": (1000, 2000),
        "water": "Medium", "days": 240, "seasons": ["Kharif"],
        "soils": ["loamy", "red", "alluvial"],
        "desc": "Important spice crop with medicinal properties.",
    },
    "Ginger": {
        "n_range": (30, 100), "p_range": (20, 60), "k_range": (50, 150),
        "ph_range": (5.5, 6.5), "temp_range": (20, 35), "rainfall_range": (1200, 3000),
        "water": "High", "days": 240, "seasons": ["Kharif"],
        "soils": ["loamy", "sandy", "red"],
        "desc": "Valued spice crop with extensive culinary and medicinal uses.",
    },
    "Jute": {
        "n_range": (40, 120), "p_range": (15, 50), "k_range": (30, 100),
        "ph_range": (6.0, 7.5), "temp_range": (20, 35), "rainfall_range": (1200, 2500),
        "water": "High", "days": 120, "seasons": ["Kharif"],
        "soils": ["alluvial", "loamy"],
        "desc": "Fiber crop, known as golden fiber.",
    },
    "Tea": {
        "n_range": (20, 80), "p_range": (10, 40), "k_range": (30, 100),
        "ph_range": (4.5, 5.5), "temp_range": (15, 30), "rainfall_range": (1500, 3000),
        "water": "Medium", "days": 180, "seasons": ["Kharif"],
        "soils": ["loamy", "sandy"],
        "desc": "Major beverage crop grown in tropical and subtropical regions.",
    },
    "Coffee": {
        "n_range": (20, 80), "p_range": (10, 40), "k_range": (30, 100),
        "ph_range": (5.0, 6.5), "temp_range": (15, 28), "rainfall_range": (1200, 2500),
        "water": "Medium", "days": 365, "seasons": ["Kharif"],
        "soils": ["loamy", "red"],
        "desc": "Important beverage crop grown in hilly regions.",
    },
}


def get_crop_recommendations(
    soil_data: dict,
    weather_data: dict,
    region_data: dict,
    farming_data: dict,
    season: Optional[str] = None,
) -> List[RecommendationItem]:
    results = []

    for crop_name, crop_data in CROP_DATABASE.items():
        score, explanation = _score_crop(
            crop_name, crop_data, soil_data, weather_data, region_data, farming_data, season
        )
        results.append((score, crop_name, crop_data, explanation))

    results.sort(key=lambda x: x[0], reverse=True)
    top_5 = results[:5]

    recommendations = []
    for rank, (score, crop_name, crop_data, explanation) in enumerate(top_5, 1):
        recommendations.append(
            RecommendationItem(
                rank=rank,
                crop_name=crop_name,
                crop_slug=crop_name.lower().replace(" ", "-"),
                suitability_score=round(min(score, 99.0), 1),
                confidence=round(min(score / 100 * 1.1, 0.99), 2),
                water_requirement=crop_data["water"],
                growing_duration=crop_data["days"],
                expected_season=", ".join(crop_data["seasons"]),
                soil_compatibility=round(explanation[-1]["score"] if explanation else 50, 1),
                weather_compatibility=round(explanation[-2]["score"] if len(explanation) > 1 else 50, 1),
                regional_suitability=round(explanation[0]["score"] if explanation else 50, 1),
                explanation=explanation,
            )
        )

    return recommendations


def _score_crop(crop_name, crop_data, soil_data, weather_data, region_data, farming_data, season):
    explanation = []
    total_score = 0
    weights = {
        "season": 20,
        "soil": 25,
        "temperature": 20,
        "rainfall": 15,
        "ph": 10,
        "water": 5,
        "n": 5,
    }

    # Season score
    season_score = 50.0
    if season:
        season_normalized = season.capitalize()
        if season_normalized in crop_data["seasons"]:
            season_score = 95.0
        else:
            season_score = 30.0
    else:
        season_score = 70.0
    explanation.append(CropExplanation(
        factor="Season", score=season_score,
        status=_status_label(season_score),
        detail=f"{'Good' if season_score > 60 else 'Not ideal'} for {crop_name} growing season",
    ))
    total_score += season_score * (weights["season"] / 100)

    # Soil type score
    soil_type = (soil_data.get("soil_type") or "").lower()
    soil_score = 60.0
    if soil_type:
        if any(s in soil_type for s in crop_data["soils"]):
            soil_score = 90.0
        else:
            soil_score = 45.0
    explanation.append(CropExplanation(
        factor="Soil Type", score=soil_score,
        status=_status_label(soil_score),
        detail=f"Soil type {'matches' if soil_score > 60 else 'may not be ideal for'} {crop_name}",
    ))
    total_score += soil_score * (weights["soil"] / 100)

    # Temperature score
    temp = weather_data.get("temperature")
    temp_score = 60.0
    if temp is not None:
        t_min, t_max = crop_data["temp_range"]
        if t_min <= temp <= t_max:
            center = (t_min + t_max) / 2
            deviation = abs(temp - center) / ((t_max - t_min) / 2)
            temp_score = 95 - (deviation * 20)
        else:
            if temp < t_min:
                diff = t_min - temp
                temp_score = max(20, 60 - diff * 5)
            else:
                diff = temp - t_max
                temp_score = max(20, 60 - diff * 5)
    explanation.append(CropExplanation(
        factor="Temperature", score=round(temp_score, 1),
        status=_status_label(temp_score),
        detail=f"{'Good' if temp_score > 60 else 'Below optimal'} temperature match for {crop_name}",
    ))
    total_score += temp_score * (weights["temperature"] / 100)

    # Rainfall score
    rainfall = weather_data.get("rainfall")
    rain_score = 60.0
    if rainfall is not None:
        r_min, r_max = crop_data["rainfall_range"]
        if r_min <= rainfall <= r_max:
            rain_score = 90.0
        elif rainfall < r_min:
            rain_score = max(30, 60 - (r_min - rainfall) / 10)
        else:
            rain_score = max(30, 60 - (rainfall - r_max) / 10)
    explanation.append(CropExplanation(
        factor="Rainfall", score=round(rain_score, 1),
        status=_status_label(rain_score),
        detail=f"{'Good' if rain_score > 60 else 'Variable'} rainfall match",
    ))
    total_score += rain_score * (weights["rainfall"] / 100)

    # pH score
    ph = soil_data.get("ph")
    ph_score = 60.0
    if ph is not None:
        ph_min, ph_max = crop_data["ph_range"]
        if ph_min <= ph <= ph_max:
            ph_score = 92.0
        else:
            deviation = min(abs(ph - ph_min), abs(ph - ph_max))
            ph_score = max(25, 60 - deviation * 10)
    explanation.append(CropExplanation(
        factor="Soil pH", score=round(ph_score, 1),
        status=_status_label(ph_score),
        detail=f"{'Excellent' if ph_score > 80 else 'Acceptable'} pH match",
    ))
    total_score += ph_score * (weights["ph"] / 100)

    # Water availability score
    irrigation = farming_data.get("irrigation", "")
    water_req = crop_data["water"]
    water_score = 60.0
    if irrigation:
        if water_req == "Low":
            water_score = 85.0
        elif water_req == "Medium":
            water_score = 80.0 if "available" in str(irrigation).lower() else 55.0
        else:
            water_score = 85.0 if "available" in str(irrigation).lower() else 30.0
    explanation.append(CropExplanation(
        factor="Water Availability", score=water_score,
        status=_status_label(water_score),
        detail=f"{'Suitable' if water_score > 50 else 'May need additional irrigation'} water conditions",
    ))
    total_score += water_score * (weights["water"] / 100)

    # Nitrogen score
    n = soil_data.get("nitrogen")
    n_score = 60.0
    if n is not None:
        n_min, n_max = crop_data["n_range"]
        if n_min <= n <= n_max:
            n_score = 90.0
        elif n > n_max:
            n_score = 70.0
        else:
            n_score = max(30, 60 - (n_min - n) / 5)
    explanation.append(CropExplanation(
        factor="Nitrogen Level", score=n_score,
        status=_status_label(n_score),
        detail=f"{'Good' if n_score > 60 else 'May need supplementation'} nitrogen for {crop_name}",
    ))
    total_score += n_score * (weights["n"] / 100)

    # Organic preference bonus
    if farming_data.get("organic_preference"):
        organic_crops = ["Turmeric", "Ginger", "Pulse", "Chickpea", "Mustard", "Groundnut"]
        if crop_name in organic_crops:
            total_score += 3

    total_score = max(10, min(99, total_score))
    return total_score, explanation


def _status_label(score):
    if score >= 85:
        return "Excellent match"
    elif score >= 70:
        return "Good match"
    elif score >= 50:
        return "Suitable"
    elif score >= 35:
        return "Below optimal"
    else:
        return "Not recommended"
