from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, Float
from app.core.database import Base


class WeatherRecord(Base):
    __tablename__ = "weather_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=True, index=True)
    location_lat = Column(Float, nullable=True)
    location_lon = Column(Float, nullable=True)
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    rainfall = Column(Float, nullable=True)
    wind_speed = Column(Float, nullable=True)
    description = Column(String(255), nullable=True)
    forecast = Column(JSON, nullable=True)
    alerts = Column(JSON, nullable=True)
    raw_data = Column(JSON, nullable=True)
    recorded_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
