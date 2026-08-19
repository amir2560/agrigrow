from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


class SoilCreate(BaseModel):
    field_id: Optional[int] = None
    nitrogen: Optional[float] = Field(None, ge=0, le=200)
    phosphorus: Optional[float] = Field(None, ge=0, le=200)
    potassium: Optional[float] = Field(None, ge=0, le=500)
    ph: Optional[float] = Field(None, ge=0, le=14)
    organic_carbon: Optional[float] = Field(None, ge=0, le=10)
    moisture: Optional[float] = Field(None, ge=0, le=100)
    soil_type: Optional[str] = None
    fertility: Optional[str] = None
    notes: Optional[str] = None


class SoilResponse(BaseModel):
    id: int
    user_id: int
    field_id: Optional[int] = None
    nitrogen: Optional[float] = None
    phosphorus: Optional[float] = None
    potassium: Optional[float] = None
    ph: Optional[float] = None
    organic_carbon: Optional[float] = None
    moisture: Optional[float] = None
    soil_type: Optional[str] = None
    fertility: Optional[str] = None
    health_score: Optional[float] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class SoilAnalysisResult(BaseModel):
    health_score: float
    nitrogen_status: str
    phosphorus_status: str
    potassium_status: str
    ph_status: str
    organic_matter_status: str
    suitable_crops: List[str]
    attention_areas: List[str]
    recommendations: List[str]


class RecommendationRequest(BaseModel):
    field_id: Optional[int] = None
    nitrogen: Optional[float] = None
    phosphorus: Optional[float] = None
    potassium: Optional[float] = None
    ph: Optional[float] = None
    organic_carbon: Optional[float] = None
    moisture: Optional[float] = None
    soil_type: Optional[str] = None
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    rainfall: Optional[float] = None
    season: Optional[str] = None
    irrigation: Optional[str] = None
    water_availability: Optional[str] = None
    previous_crop: Optional[str] = None
    farm_size: Optional[float] = None
    organic_preference: bool = False


class CropExplanation(BaseModel):
    factor: str
    score: float
    status: str
    detail: str


class RecommendationItem(BaseModel):
    rank: int
    crop_name: str
    crop_slug: Optional[str] = None
    suitability_score: float
    confidence: Optional[float] = None
    water_requirement: Optional[str] = None
    growing_duration: Optional[int] = None
    expected_season: Optional[str] = None
    soil_compatibility: Optional[float] = None
    weather_compatibility: Optional[float] = None
    regional_suitability: Optional[float] = None
    explanation: List[CropExplanation] = []


class RecommendationResponse(BaseModel):
    id: int
    recommendations: List[RecommendationItem]
    season: Optional[str] = None
    created_at: datetime


class CropResponse(BaseModel):
    id: int
    name: str
    slug: str
    scientific_name: Optional[str] = None
    family: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    suitable_soil_types: Optional[List[str]] = None
    suitable_ph_min: Optional[float] = None
    suitable_ph_max: Optional[float] = None
    suitable_temp_min: Optional[float] = None
    suitable_temp_max: Optional[float] = None
    suitable_rainfall_min: Optional[float] = None
    suitable_rainfall_max: Optional[float] = None
    water_requirement: Optional[str] = None
    growing_period_days: Optional[int] = None
    planting_seasons: Optional[List[str]] = None
    land_preparation: Optional[str] = None
    seed_selection: Optional[str] = None
    sowing_method: Optional[str] = None
    spacing: Optional[str] = None
    irrigation_guide: Optional[str] = None
    fertilization_guide: Optional[str] = None
    weeding_guide: Optional[str] = None
    harvesting_guide: Optional[str] = None
    common_pests: Optional[List[str]] = None
    common_diseases: Optional[List[str]] = None
    input_cost_level: Optional[str] = None
    yield_info: Optional[str] = None
    market_info: Optional[str] = None

    class Config:
        from_attributes = True
