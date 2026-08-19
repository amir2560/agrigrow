from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class WeatherResponse(BaseModel):
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    rainfall: Optional[float] = None
    wind_speed: Optional[float] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    feels_like: Optional[float] = None
    pressure: Optional[float] = None
    visibility: Optional[float] = None
    forecast: Optional[List[Dict[str, Any]]] = None
    alerts: Optional[List[Dict[str, Any]]] = None
    farming_alerts: Optional[List[str]] = None
    last_updated: Optional[datetime] = None


class AssistantMessage(BaseModel):
    message: str
    context: Optional[Dict[str, Any]] = None


class AssistantResponse(BaseModel):
    response: str
    suggestions: Optional[List[str]] = None
    context_used: Optional[Dict[str, Any]] = None


class SavedItemCreate(BaseModel):
    item_type: str
    item_id: Optional[int] = None
    item_data: Optional[Dict[str, Any]] = None
    title: Optional[str] = None
    notes: Optional[str] = None


class SavedItemResponse(BaseModel):
    id: int
    user_id: int
    item_type: str
    item_id: Optional[int] = None
    item_data: Optional[Dict[str, Any]] = None
    title: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class NotificationResponse(BaseModel):
    id: int
    title: str
    message: str
    notification_type: str
    is_read: bool
    link: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SchemeResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    eligibility: Optional[str] = None
    benefits: Optional[str] = None
    how_to_apply: Optional[str] = None
    official_source: Optional[str] = None
    country: str
    state: Optional[str] = None
    farmer_category: Optional[str] = None
    crop_type: Optional[str] = None
    agriculture_type: Optional[str] = None
    last_verified: Optional[datetime] = None

    class Config:
        from_attributes = True


class NewsResponse(BaseModel):
    id: int
    title: str
    summary: Optional[str] = None
    content: Optional[str] = None
    source_url: Optional[str] = None
    source_name: Optional[str] = None
    image_url: Optional[str] = None
    category: Optional[str] = None
    state: Optional[str] = None
    published_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class CropCalendarEntry(BaseModel):
    month: int
    month_name: str
    activity: str
    description: Optional[str] = None
    is_current: bool = False


class FarmPlanCreate(BaseModel):
    name: str
    year: int
    farm_size: float
    farm_size_unit: str = "acres"
    water_availability: Optional[str] = None
    budget: Optional[float] = None
    preferred_season: Optional[str] = None
    plan_data: Optional[Dict[str, Any]] = None


class SearchRequest(BaseModel):
    query: str
    category: Optional[str] = None
    language: str = "en"
