from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.security import get_current_user
from app.services.weather_service import get_weather_data

router = APIRouter(prefix="/weather", tags=["weather"])


@router.get("/")
async def get_weather(
    lat: float = Query(...),
    lon: float = Query(...),
    current_user=Depends(get_current_user),
):
    weather = await get_weather_data(lat, lon)
    return weather
