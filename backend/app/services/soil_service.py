from app.schemas.crop import SoilAnalysisResult


def analyze_soil(
    nitrogen=None,
    phosphorus=None,
    potassium=None,
    ph=None,
    organic_carbon=None,
    moisture=None,
    soil_type=None,
) -> SoilAnalysisResult:
    score = 50.0
    suitable_crops = []
    attention_areas = []
    recommendations = []

    nitrogen_status = _evaluate_range(nitrogen, 0, 280, [20, 60, 120, 200])
    phosphorus_status = _evaluate_range(phosphorus, 0, 200, [10, 25, 50, 100])
    potassium_status = _evaluate_range(potassium, 0, 500, [50, 120, 200, 350])
    ph_status = _evaluate_ph(ph)
    organic_matter_status = _evaluate_range(organic_carbon, 0, 10, [0.5, 1.5, 3, 5])

    if nitrogen_status in ["excellent", "good"]:
        score += 10
    elif nitrogen_status in ["low", "very_low"]:
        score -= 10
        attention_areas.append("Low nitrogen levels. Consider nitrogen-rich fertilizers or legume crops.")
        recommendations.append("Add nitrogen through organic matter, compost, or nitrogen-fixing cover crops.")

    if phosphorus_status in ["excellent", "good"]:
        score += 8
    elif phosphorus_status in ["low", "very_low"]:
        score -= 8
        attention_areas.append("Low phosphorus levels.")
        recommendations.append("Apply rock phosphate or bone meal to improve phosphorus.")

    if potassium_status in ["excellent", "good"]:
        score += 8
    elif potassium_status in ["low", "very_low"]:
        score -= 8
        attention_areas.append("Low potassium levels.")
        recommendations.append("Add potash or wood ash to improve potassium.")

    if ph_status in ["excellent", "good"]:
        score += 10
    elif ph_status == "acidic":
        score -= 5
        attention_areas.append("Soil is too acidic.")
        recommendations.append("Apply lime to raise pH.")
    elif ph_status == "alkaline":
        score -= 5
        attention_areas.append("Soil is too alkaline.")
        recommendations.append("Apply sulfur or organic matter to lower pH.")

    if organic_matter_status in ["excellent", "good"]:
        score += 10
    elif organic_matter_status in ["low", "very_low"]:
        score -= 10
        attention_areas.append("Low organic matter.")
        recommendations.append("Add compost, manure, or green manure crops.")

    if moisture is not None:
        if 20 <= moisture <= 60:
            score += 5
        elif moisture < 10:
            attention_areas.append("Very low soil moisture.")
            recommendations.append("Improve irrigation or mulching.")
        elif moisture > 80:
            attention_areas.append("Soil moisture is very high. Check drainage.")
            recommendations.append("Improve drainage to prevent waterlogging.")

    score = max(0, min(100, score))

    crop_scores = _get_suitable_crops(nitrogen, phosphorus, potassium, ph, soil_type)
    suitable_crops = sorted(crop_scores.keys(), key=lambda x: crop_scores[x], reverse=True)[:10]

    if not recommendations:
        recommendations.append("Your soil appears to be in good condition. Maintain current practices.")

    return SoilAnalysisResult(
        health_score=round(score, 1),
        nitrogen_status=nitrogen_status,
        phosphorus_status=phosphorus_status,
        potassium_status=potassium_status,
        ph_status=ph_status,
        organic_matter_status=organic_matter_status,
        suitable_crops=suitable_crops,
        attention_areas=attention_areas,
        recommendations=recommendations,
    )


def _evaluate_range(value, min_val, max_val, thresholds):
    if value is None:
        return "unknown"
    ratio = (value - min_val) / (max_val - min_val) if max_val > min_val else 0
    if ratio < 0.1:
        return "very_low"
    elif ratio < 0.25:
        return "low"
    elif ratio < 0.5:
        return "moderate"
    elif ratio < 0.75:
        return "good"
    else:
        return "excellent"


def _evaluate_ph(ph):
    if ph is None:
        return "unknown"
    if ph < 5.5:
        return "very_acidic"
    elif ph < 6.0:
        return "acidic"
    elif ph < 7.0:
        return "slightly_acidic"
    elif ph <= 7.5:
        return "excellent"
    elif ph <= 8.0:
        return "slightly_alkaline"
    elif ph <= 8.5:
        return "alkaline"
    else:
        return "very_alkaline"


def _get_suitable_crops(n, p, k, ph, soil_type):
    crops = {
        "Rice": 70, "Wheat": 65, "Maize": 60, "Cotton": 55,
        "Sugarcane": 60, "Groundnut": 55, "Soybean": 55,
        "Tomato": 60, "Potato": 55, "Onion": 55,
        "Chilli": 50, "Turmeric": 50, "Ginger": 50,
        "Pulse": 55, "Chickpea": 50, "Lentil": 50,
        "Mustard": 50, "Sunflower": 50, "Sesame": 45,
        "Mango": 50, "Banana": 55, "Coconut": 45,
    }

    if n is not None and n > 60:
        crops["Rice"] += 10
        crops["Sugarcane"] += 8
        crops["Maize"] += 5
    if p is not None and p > 25:
        crops["Wheat"] += 8
        crops["Pulse"] += 8
        crops["Chickpea"] += 5
    if k is not None and k > 120:
        crops["Potato"] += 8
        crops["Cotton"] += 8
        crops["Sugarcane"] += 5
    if ph is not None:
        if 6.0 <= ph <= 7.5:
            for crop in crops:
                crops[crop] += 5
        elif ph < 5.5:
            crops["Rice"] += 5
            crops["Tea"] = crops.get("Tea", 45) + 10
        elif ph > 8.0:
            crops["Cotton"] += 5
            crops["Mustard"] += 5
    if soil_type:
        soil_lower = soil_type.lower()
        if "red" in soil_lower:
            crops["Groundnut"] += 10
            crops["Rice"] += 5
        elif "black" in soil_lower:
            crops["Cotton"] += 12
            crops["Soybean"] += 8
        elif "alluvial" in soil_lower:
            crops["Rice"] += 10
            crops["Wheat"] += 8
            crops["Sugarcane"] += 8
        elif "loamy" in soil_lower:
            for crop in ["Wheat", "Maize", "Potato", "Tomato"]:
                crops[crop] += 8
        elif "sandy" in soil_lower:
            crops["Groundnut"] += 8
            crops["Potato"] += 8
            crops["Watermelon"] = crops.get("Watermelon", 40) + 10

    return crops
