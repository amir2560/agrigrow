from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Boolean, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class Crop(Base):
    __tablename__ = "crops"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    scientific_name = Column(String(255), nullable=True)
    family = Column(String(255), nullable=True)
    description = Column(Text, nullable=True)
    image_url = Column(String(500), nullable=True)

    suitable_soil_types = Column(JSON, nullable=True)
    suitable_ph_min = Column(Float, nullable=True)
    suitable_ph_max = Column(Float, nullable=True)
    suitable_temp_min = Column(Float, nullable=True)
    suitable_temp_max = Column(Float, nullable=True)
    suitable_rainfall_min = Column(Float, nullable=True)
    suitable_rainfall_max = Column(Float, nullable=True)
    water_requirement = Column(String(50), nullable=True)
    growing_period_days = Column(Integer, nullable=True)
    planting_seasons = Column(JSON, nullable=True)

    land_preparation = Column(Text, nullable=True)
    seed_selection = Column(Text, nullable=True)
    sowing_method = Column(Text, nullable=True)
    spacing = Column(Text, nullable=True)
    irrigation_guide = Column(Text, nullable=True)
    fertilization_guide = Column(Text, nullable=True)
    weeding_guide = Column(Text, nullable=True)
    harvesting_guide = Column(Text, nullable=True)

    common_pests = Column(JSON, nullable=True)
    common_diseases = Column(JSON, nullable=True)

    input_cost_level = Column(String(20), nullable=True)
    yield_info = Column(Text, nullable=True)
    market_info = Column(Text, nullable=True)

    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))


class CropRegion(Base):
    __tablename__ = "crop_regions"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, nullable=False, index=True)
    country = Column(String(100), default="India")
    state = Column(String(100), nullable=True)
    district = Column(String(100), nullable=True)
    suitability_score = Column(Float, default=1.0)
    notes = Column(Text, nullable=True)


class CropSeason(Base):
    __tablename__ = "crop_seasons"

    id = Column(Integer, primary_key=True, index=True)
    crop_id = Column(Integer, nullable=False, index=True)
    season_name = Column(String(50), nullable=False)
    region_country = Column(String(100), default="India")
    region_state = Column(String(100), nullable=True)
    planting_month_start = Column(Integer, nullable=True)
    planting_month_end = Column(Integer, nullable=True)
    harvest_month_start = Column(Integer, nullable=True)
    harvest_month_end = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)
