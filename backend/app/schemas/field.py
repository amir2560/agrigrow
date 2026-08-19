from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class FieldCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    area: float = Field(..., gt=0)
    area_unit: str = "acres"
    country: str = "India"
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    soil_type: Optional[str] = None
    irrigation_type: Optional[str] = None
    water_source: Optional[str] = None
    description: Optional[str] = None


class FieldUpdate(BaseModel):
    name: Optional[str] = None
    area: Optional[float] = None
    area_unit: Optional[str] = None
    soil_type: Optional[str] = None
    irrigation_type: Optional[str] = None
    water_source: Optional[str] = None
    description: Optional[str] = None


class FieldResponse(BaseModel):
    id: int
    user_id: int
    name: str
    area: float
    area_unit: str
    country: str
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    soil_type: Optional[str] = None
    irrigation_type: Optional[str] = None
    water_source: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
