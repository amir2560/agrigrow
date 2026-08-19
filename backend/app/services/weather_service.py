import httpx
from app.core.config import get_settings
from datetime import datetime, timezone

settings = get_settings()


async def get_weather_data(lat: float, lon: float) -> dict:
    if not settings.WEATHER_API_KEY:
        return {
            "temperature": None,
            "humidity": None,
            "rainfall": None,
            "wind_speed": None,
            "description": "Weather data unavailable",
            "forecast": [],
            "alerts": [],
            "farming_alerts": ["Weather API key not configured. Please add WEATHER_API_KEY to environment."],
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            current_url = f"{settings.WEATHER_API_URL}/weather"
            current_resp = await client.get(
                current_url,
                params={"lat": lat, "lon": lon, "appid": settings.WEATHER_API_KEY, "units": "metric"},
            )
            current_data = current_resp.json()

            forecast_url = f"{settings.WEATHER_API_URL}/forecast"
            forecast_resp = await client.get(
                forecast_url,
                params={"lat": lat, "lon": lon, "appid": settings.WEATHER_API_KEY, "units": "metric"},
            )
            forecast_data = forecast_resp.json()

        temp = current_data.get("main", {}).get("temp")
        humidity = current_data.get("main", {}).get("humidity")
        wind = current_data.get("wind", {}).get("speed")
        description = current_data.get("weather", [{}])[0].get("description", "")
        rain_1h = current_data.get("rain", {}).get("1h", 0)

        forecast_list = []
        for item in forecast_data.get("list", [])[:8]:
            forecast_list.append({
                "time": item.get("dt_txt"),
                "temp": item.get("main", {}).get("temp"),
                "humidity": item.get("main", {}).get("humidity"),
                "rain": item.get("rain", {}).get("3h", 0),
                "description": item.get("weather", [{}])[0].get("description", ""),
            })

        farming_alerts = _generate_farming_alerts(temp, humidity, rain_1h, wind)

        return {
            "temperature": temp,
            "humidity": humidity,
            "rainfall": rain_1h,
            "wind_speed": wind,
            "description": description,
            "feels_like": current_data.get("main", {}).get("feels_like"),
            "pressure": current_data.get("main", {}).get("pressure"),
            "visibility": current_data.get("visibility"),
            "forecast": forecast_list,
            "alerts": [],
            "farming_alerts": farming_alerts,
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }
    except Exception as e:
        return {
            "temperature": None,
            "humidity": None,
            "rainfall": None,
            "wind_speed": None,
            "description": f"Weather data unavailable: {str(e)}",
            "forecast": [],
            "alerts": [],
            "farming_alerts": ["Unable to fetch weather data at this time."],
            "last_updated": datetime.now(timezone.utc).isoformat(),
        }


def _generate_farming_alerts(temp, humidity, rainfall, wind):
    alerts = []
    if temp is not None:
        if temp > 40:
            alerts.append("High temperature expected. Consider early morning irrigation and provide shade for sensitive crops.")
        elif temp > 35:
            alerts.append("Warm conditions. Monitor crops for heat stress, especially during flowering.")
        elif temp < 5:
            alerts.append("Low temperature detected. Protect frost-sensitive crops.")
        elif temp < 10:
            alerts.append("Cool conditions. Growth of warm-season crops may slow down.")

    if humidity is not None:
        if humidity > 85:
            alerts.append("High humidity may increase risk of fungal diseases. Monitor crops closely.")
        elif humidity < 30:
            alerts.append("Low humidity. Consider increasing irrigation frequency.")

    if rainfall is not None and rainfall > 10:
        alerts.append("Significant rainfall detected. Delay irrigation and check field drainage.")

    if wind is not None and wind > 10:
        alerts.append("Strong winds expected. Secure tall crops and young plants.")

    if not alerts:
        alerts.append("Weather conditions look favorable for farming activities.")

    return alerts
