from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base


class FarmRecord(Base):
    __tablename__ = "farm_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    field_id = Column(Integer, nullable=True, index=True)
    crop_name = Column(String(255), nullable=False)
    season = Column(String(50), nullable=True)
    year = Column(Integer, nullable=True)
    record_type = Column(String(50), nullable=False)
    description = Column(Text, nullable=True)
    quantity = Column(Float, nullable=True)
    unit = Column(String(50), nullable=True)
    cost = Column(Float, nullable=True)
    date = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    extra_data = Column("metadata", JSON, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="farm_records")


class FarmExpense(Base):
    __tablename__ = "farm_expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    field_id = Column(Integer, nullable=True, index=True)
    crop_name = Column(String(255), nullable=True)
    category = Column(String(50), nullable=False)
    description = Column(String(255), nullable=True)
    amount = Column(Float, nullable=False)
    date = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="expenses")


class HarvestRecord(Base):
    __tablename__ = "harvest_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, index=True)
    field_id = Column(Integer, nullable=True, index=True)
    crop_name = Column(String(255), nullable=False)
    area = Column(Float, nullable=True)
    area_unit = Column(String(20), default="acres")
    yield_amount = Column(Float, nullable=True)
    yield_unit = Column(String(50), default="kg")
    selling_price = Column(Float, nullable=True)
    price_unit = Column(String(50), default="per_kg")
    revenue = Column(Float, nullable=True)
    expenses = Column(Float, nullable=True)
    profit = Column(Float, nullable=True)
    season = Column(String(50), nullable=True)
    year = Column(Integer, nullable=True)
    harvest_date = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="harvest_records")
