from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.farm import FarmRecord, FarmExpense, HarvestRecord
from app.schemas.farm import (
    FarmRecordCreate, FarmRecordResponse,
    ExpenseCreate, ExpenseResponse,
    HarvestCreate, HarvestResponse,
    ExpenseSummary, HarvestSummary,
)

router = APIRouter(prefix="/farm", tags=["farm"])


@router.get("/records", response_model=List[FarmRecordResponse])
async def list_records(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FarmRecord)
        .where(FarmRecord.user_id == current_user.id)
        .order_by(FarmRecord.created_at.desc())
    )
    return [FarmRecordResponse.model_validate(r) for r in result.scalars().all()]


@router.post("/records", response_model=FarmRecordResponse, status_code=201)
async def create_record(
    data: FarmRecordCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    record = FarmRecord(user_id=current_user.id, **data.model_dump())
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return FarmRecordResponse.model_validate(record)


@router.get("/expenses", response_model=List[ExpenseResponse])
async def list_expenses(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FarmExpense)
        .where(FarmExpense.user_id == current_user.id)
        .order_by(FarmExpense.created_at.desc())
    )
    return [ExpenseResponse.model_validate(e) for e in result.scalars().all()]


@router.post("/expenses", response_model=ExpenseResponse, status_code=201)
async def create_expense(
    data: ExpenseCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    expense = FarmExpense(user_id=current_user.id, **data.model_dump())
    db.add(expense)
    await db.commit()
    await db.refresh(expense)
    return ExpenseResponse.model_validate(expense)


@router.get("/expenses/summary", response_model=ExpenseSummary)
async def expense_summary(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FarmExpense).where(FarmExpense.user_id == current_user.id)
    )
    expenses = result.scalars().all()
    total = sum(e.amount for e in expenses)
    by_category = {}
    by_month = {}
    for e in expenses:
        by_category[e.category] = by_category.get(e.category, 0) + e.amount
        if e.date:
            month_key = e.date.strftime("%Y-%m")
            by_month[month_key] = by_month.get(month_key, 0) + e.amount
    return ExpenseSummary(total_expenses=total, by_category=by_category, by_month=by_month)


@router.get("/harvest", response_model=List[HarvestResponse])
async def list_harvests(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(HarvestRecord)
        .where(HarvestRecord.user_id == current_user.id)
        .order_by(HarvestRecord.created_at.desc())
    )
    return [HarvestResponse.model_validate(h) for h in result.scalars().all()]


@router.post("/harvest", response_model=HarvestResponse, status_code=201)
async def create_harvest(
    data: HarvestCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    harvest = HarvestRecord(user_id=current_user.id, **data.model_dump())
    db.add(harvest)
    await db.commit()
    await db.refresh(harvest)
    return HarvestResponse.model_validate(harvest)


@router.get("/harvest/summary", response_model=HarvestSummary)
async def harvest_summary(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(HarvestRecord).where(HarvestRecord.user_id == current_user.id)
    )
    harvests = result.scalars().all()
    total_revenue = sum(h.revenue or 0 for h in harvests)
    total_expenses = sum(h.expenses or 0 for h in harvests)
    total_yield = sum(h.yield_amount or 0 for h in harvests)
    total_area = sum(h.area or 0 for h in harvests)
    yield_per_acre = total_yield / total_area if total_area > 0 else 0
    by_crop = {}
    for h in harvests:
        if h.crop_name not in by_crop:
            by_crop[h.crop_name] = {"revenue": 0, "expenses": 0, "yield": 0}
        by_crop[h.crop_name]["revenue"] += h.revenue or 0
        by_crop[h.crop_name]["expenses"] += h.expenses or 0
        by_crop[h.crop_name]["yield"] += h.yield_amount or 0
    return HarvestSummary(
        total_revenue=total_revenue,
        total_expenses=total_expenses,
        total_profit=total_revenue - total_expenses,
        yield_per_acre=yield_per_acre,
        by_crop=by_crop,
    )
