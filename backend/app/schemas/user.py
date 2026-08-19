from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=255)
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str = Field(..., min_length=6)
    language: str = "en"


class UserLogin(BaseModel):
    email: Optional[str] = None
    phone: Optional[str] = None
    password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class ProfileUpdate(BaseModel):
    language: Optional[str] = None
    country: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    farm_size: Optional[float] = None
    farm_size_unit: Optional[str] = None
    land_ownership: Optional[str] = None
    irrigation_availability: Optional[bool] = None
    water_source: Optional[str] = None
    farming_experience: Optional[int] = None
    preferred_crops: Optional[str] = None
    organic_farming: Optional[bool] = None
    current_crops: Optional[str] = None


class ProfileResponse(BaseModel):
    id: int
    user_id: int
    language: str
    country: str
    state: Optional[str] = None
    district: Optional[str] = None
    village: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    farm_size: Optional[float] = None
    farm_size_unit: str
    land_ownership: Optional[str] = None
    irrigation_availability: bool
    water_source: Optional[str] = None
    farming_experience: Optional[int] = None
    preferred_crops: Optional[str] = None
    organic_farming: bool
    current_crops: Optional[str] = None

    class Config:
        from_attributes = True
