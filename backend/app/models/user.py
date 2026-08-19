from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Text, Float
from sqlalchemy.orm import relationship
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=True)
    phone = Column(String(20), unique=True, index=True, nullable=True)
    name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="USER", nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    profile = relationship("UserProfile", back_populates="user", uselist=False)
    fields = relationship("Field", back_populates="user")
    recommendations = relationship("Recommendation", back_populates="user")
    soil_records = relationship("SoilRecord", back_populates="user")
    farm_records = relationship("FarmRecord", back_populates="user")
    expenses = relationship("FarmExpense", back_populates="user")
    harvest_records = relationship("HarvestRecord", back_populates="user")
    saved_items = relationship("SavedItem", back_populates="user")
    notifications = relationship("Notification", back_populates="user")


class UserProfile(Base):
    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, unique=True)
    language = Column(String(10), default="en")
    country = Column(String(100), default="India")
    state = Column(String(100), nullable=True)
    district = Column(String(100), nullable=True)
    village = Column(String(100), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    farm_size = Column(Float, nullable=True)
    farm_size_unit = Column(String(20), default="acres")
    land_ownership = Column(String(50), nullable=True)
    irrigation_availability = Column(Boolean, default=False)
    water_source = Column(String(100), nullable=True)
    farming_experience = Column(Integer, nullable=True)
    preferred_crops = Column(Text, nullable=True)
    organic_farming = Column(Boolean, default=False)
    current_crops = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="profile")
