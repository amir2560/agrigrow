from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text, JSON
from app.core.database import Base


class Pest(Base):
    __tablename__ = "pests"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False)
    scientific_name = Column(String(255), nullable=True)
    category = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)
    symptoms = Column(Text, nullable=True)
    identification = Column(Text, nullable=True)
    prevention = Column(Text, nullable=True)
    cultural_control = Column(Text, nullable=True)
    biological_control = Column(Text, nullable=True)
    ipm_guidance = Column(Text, nullable=True)
    affected_crops = Column(JSON, nullable=True)
    regions = Column(JSON, nullable=True)
    image_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class Disease(Base):
    __tablename__ = "diseases"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False)
    scientific_name = Column(String(255), nullable=True)
    category = Column(String(50), nullable=True)
    description = Column(Text, nullable=True)
    symptoms = Column(Text, nullable=True)
    identification = Column(Text, nullable=True)
    conditions_favoring = Column(Text, nullable=True)
    prevention = Column(Text, nullable=True)
    cultural_control = Column(Text, nullable=True)
    biological_control = Column(Text, nullable=True)
    ipm_guidance = Column(Text, nullable=True)
    affected_crops = Column(JSON, nullable=True)
    regions = Column(JSON, nullable=True)
    image_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
