def process_assistant_message(message: str, context: dict) -> dict:
    msg_lower = message.lower().strip()
    profile = context.get("profile", {})
    fields = context.get("fields", [])

    state = profile.get("state", "")
    district = profile.get("district", "")
    language = profile.get("language", "en")

    if any(w in msg_lower for w in ["what crop", "which crop", "what should i grow", "recommend", "suggest"]):
        season_info = ""
        if context.get("last_recommendation"):
            season_info = f"Your last recommendation was for {context['last_recommendation'].get('season', 'the current season')}."
        return {
            "text": (
                f"To give you the best crop recommendation, please go to the Recommend page and enter your soil details. "
                f"{'Your region is set to ' + district + ', ' + state + '. ' if district else ''}"
                f"{season_info} "
                f"The AI recommendation engine considers your soil, weather, region, and farming conditions to suggest the top 5 most suitable crops."
            ),
            "suggestions": ["Go to Recommend page", "Check weather", "View soil guide"],
        }

    if any(w in msg_lower for w in ["weather", "temperature", "rain", "forecast"]):
        return {
            "text": (
                "You can check detailed weather information on the Weather page. "
                "It provides current conditions, forecasts, and farming-specific alerts "
                "like when to irrigate and when to protect crops from weather extremes."
            ),
            "suggestions": ["View Weather page", "Check irrigation schedule"],
        }

    if any(w in msg_lower for w in ["soil", "ph", "nitrogen", "fertiliz", "nutrient"]):
        return {
            "text": (
                "For soil analysis, visit the Soil Analysis page where you can enter your soil parameters "
                "(N, P, K, pH, organic carbon) and get a health score with recommendations. "
                "You can also check the Soil Guide for information about different soil types."
            ),
            "suggestions": ["Go to Soil Analysis", "View Soil Guide", "Get fertilizer guidance"],
        }

    if any(w in msg_lower for w in ["pest", "disease", "insect", "bug", "fungal", "yellow leaf", "spots"]):
        return {
            "text": (
                "For pest and disease identification and management, visit the Pest Advisory page. "
                "You can select your crop and region to see common pests and diseases, "
                "along with prevention methods and integrated pest management guidance. "
                "Always consult local agricultural officers for confirmed diagnoses."
            ),
            "suggestions": ["Visit Pest Advisory", "Check crop health tips"],
        }

    if any(w in msg_lower for w in ["irrigat", "water", "schedule"]):
        return {
            "text": (
                "Irrigation guidance depends on your crop, soil type, weather, and water availability. "
                "Generally: water deeply but less frequently for most crops. "
                "Check the weather forecast before irrigating - if rain is expected, you can delay. "
                "Early morning or evening irrigation is best to reduce evaporation."
            ),
            "suggestions": ["Check weather forecast", "View crop calendar"],
        }

    if any(w in msg_lower for w in ["calendar", "when to plant", "sowing", "harvest"]):
        return {
            "text": (
                "The Crop Calendar page helps you plan farming activities throughout the year. "
                "Select your region and crop to see a month-by-month timeline of activities "
                "from land preparation to harvest."
            ),
            "suggestions": ["Open Crop Calendar", "Create Farm Plan"],
        }

    if any(w in msg_lower for w in ["expense", "cost", "spend", "budget", "money"]):
        return {
            "text": (
                "Track your farm expenses on the Expenses page. You can log costs for seeds, fertilizer, "
                "pesticides, labor, irrigation, machinery, and more. "
                "The system calculates totals and shows category-wise breakdowns."
            ),
            "suggestions": ["Log expenses", "View expense summary", "Check harvest records"],
        }

    if any(w in msg_lower for w in ["hello", "hi", "hey", "namaste"]):
        greeting = "Hello"
        if language == "hi":
            greeting = "नमस्ते"
        elif language == "kn":
            greeting = "ನಮಸ್ಕಾರ"
        elif language == "ta":
            greeting = "வணக்கம்"
        elif language == "te":
            greeting = "నమస్కారం"

        return {
            "text": (
                f"{greeting}! I'm your AgriGrow AI agricultural assistant. "
                f"I can help you with crop recommendations, soil analysis, weather information, "
                f"pest management, irrigation guidance, farm planning, and more. "
                f"What would you like to know?"
            ),
            "suggestions": ["Get crop recommendation", "Check weather", "Soil analysis", "View crop calendar"],
        }

    if any(w in msg_lower for w in ["thank", "thanks"]):
        return {
            "text": "You're welcome! Happy farming. Feel free to ask anytime you need help.",
            "suggestions": [],
        }

    if fields:
        field_names = ", ".join(f["name"] for f in fields)
        return {
            "text": (
                f"I see you have {len(fields)} field(s): {field_names}. "
                f"How can I help you with your farming today? "
                f"I can assist with crop recommendations, weather updates, soil analysis, "
                f"pest management, farm planning, and more."
            ),
            "suggestions": ["Get crop recommendation", "Check weather", "View crop calendar", "Track expenses"],
        }

    return {
        "text": (
            "I'm here to help with your farming needs. You can ask me about: "
            "crop recommendations, weather conditions, soil health, pest and disease management, "
            "irrigation guidance, crop calendar, farm expenses, and more. "
            "How can I help you today?"
        ),
        "suggestions": ["Get crop recommendation", "Check weather", "Soil analysis", "View crops"],
    }
