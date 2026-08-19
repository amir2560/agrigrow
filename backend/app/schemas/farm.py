from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class FarmRecordCreate(BaseModel):
    field_id: Optional[int] = None
    crop_name: str
    season: Optional[str] = None
    year: Optional[int] = None
    record_type: str
    description: Optional[str] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    cost: Optional[float] = None
    date: Optional[datetime] = None
    notes: Optional[str] = None


class FarmRecordResponse(BaseModel):
    id: int
    user_id: int
    field_id: Optional[int] = None
    crop_name: str
    season: Optional[str] = None
    year: Optional[int] = None
    record_type: str
    description: Optional[str] = None
    quantity: Optional[float] = None
    unit: Optional[str] = None
    cost: Optional[float] = None
    date: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ExpenseCreate(BaseModel):
    field_id: Optional[int] = None
    crop_name: Optional[str] = None
    category: str
    description: Optional[str] = None
    amount: float = Field(..., gt=0)
    date: Optional[datetime] = None
    notes: Optional[str] = None


class ExpenseResponse(BaseModel):
    id: int
    user_id: int
    field_id: Optional[int] = None
    crop_name: Optional[str] = None
    category: str
    description: Optional[str] = None
    amount: float
    date: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class HarvestCreate(BaseModel):
    field_id: Optional[int] = None
    crop_name: str
    area: Optional[float] = None
    area_unit: str = "acres"
    yield_amount: Optional[float] = None
    yield_unit: str = "kg"
    selling_price: Optional[float] = None
    price_unit: str = "per_kg"
    revenue: Optional[float] = None
    expenses: Optional[float] = None
    profit: Optional[float] = None
    season: Optional[str] = None
    year: Optional[int] = None
    harvest_date: Optional[datetime] = None
    notes: Optional[str] = None


class HarvestResponse(BaseModel):
    id: int
    user_id: int
    field_id: Optional[int] = None
    crop_name: str
    area: Optional[float] = None
    area_unit: str
    yield_amount: Optional[float] = None
    yield_unit: str
    selling_price: Optional[float] = None
    price_unit: str
    revenue: Optional[float] = None
    expenses: Optional[float] = None
    profit: Optional[float] = None
    season: Optional[str] = None
    year: Optional[int] = None
    harvest_date: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class ExpenseSummary(BaseModel):
    total_expenses: float
    by_category: dict
    by_month: dict


class HarvestSummary(BaseModel):
    total_revenue: float
    total_expenses: float
    total_profit: float
    yield_per_acre: float
    by_crop: dict
