from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, Boolean
from app.core.database import Base


class Scheme(Base):
    __tablename__ = "schemes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    eligibility = Column(Text, nullable=True)
    benefits = Column(Text, nullable=True)
    how_to_apply = Column(Text, nullable=True)
    official_source = Column(String(500), nullable=True)
    country = Column(String(100), default="India")
    state = Column(String(100), nullable=True)
    farmer_category = Column(String(100), nullable=True)
    crop_type = Column(String(100), nullable=True)
    agriculture_type = Column(String(100), nullable=True)
    is_active = Column(Boolean, default=True)
    last_verified = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class News(Base):
    __tablename__ = "news"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    summary = Column(Text, nullable=True)
    content = Column(Text, nullable=True)
    source_url = Column(String(500), nullable=True)
    source_name = Column(String(255), nullable=True)
    image_url = Column(String(500), nullable=True)
    category = Column(String(50), nullable=True)
    country = Column(String(100), default="India")
    state = Column(String(100), nullable=True)
    is_published = Column(Boolean, default=True)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
