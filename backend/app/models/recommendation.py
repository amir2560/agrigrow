from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    field_id = Column(Integer, nullable=True, index=True)
    season = Column(String(50), nullable=True)
    soil_data = Column(JSON, nullable=True)
    weather_data = Column(JSON, nullable=True)
    region_data = Column(JSON, nullable=True)
    farming_data = Column(JSON, nullable=True)
    model_version = Column(String(50), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="recommendations")
    results = relationship("RecommendationResult", back_populates="recommendation")


class RecommendationResult(Base):
    __tablename__ = "recommendation_results"

    id = Column(Integer, primary_key=True, index=True)
    recommendation_id = Column(Integer, nullable=False, index=True)
    crop_name = Column(String(255), nullable=False)
    crop_slug = Column(String(255), nullable=True)
    suitability_score = Column(Float, nullable=False)
    confidence = Column(Float, nullable=True)
    water_requirement = Column(String(50), nullable=True)
    growing_duration = Column(Integer, nullable=True)
    expected_season = Column(String(50), nullable=True)
    soil_compatibility = Column(Float, nullable=True)
    weather_compatibility = Column(Float, nullable=True)
    regional_suitability = Column(Float, nullable=True)
    explanation = Column(JSON, nullable=True)
    rank = Column(Integer, nullable=True)

    recommendation = relationship("Recommendation", back_populates="results")
