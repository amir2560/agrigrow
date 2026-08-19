from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.soil import SoilRecord
from app.models.field import Field
from app.schemas.crop import SoilCreate, SoilResponse, SoilAnalysisResult
from app.services.soil_service import analyze_soil

router = APIRouter(prefix="/soil", tags=["soil"])


@router.get("/", response_model=List[SoilResponse])
async def list_soil_records(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SoilRecord)
        .where(SoilRecord.user_id == current_user.id)
        .order_by(SoilRecord.created_at.desc())
    )
    return [SoilResponse.model_validate(s) for s in result.scalars().all()]


@router.post("/", response_model=SoilResponse, status_code=201)
async def create_soil_record(
    data: SoilCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    record = SoilRecord(user_id=current_user.id, **data.model_dump())
    db.add(record)
    await db.flush()

    analysis = analyze_soil(
        nitrogen=data.nitrogen,
        phosphorus=data.phosphorus,
        potassium=data.potassium,
        ph=data.ph,
        organic_carbon=data.organic_carbon,
        moisture=data.moisture,
        soil_type=data.soil_type,
    )
    record.health_score = analysis.health_score
    if data.fertility:
        record.fertility = data.fertility

    await db.commit()
    await db.refresh(record)
    return SoilResponse.model_validate(record)


@router.post("/analyze", response_model=SoilAnalysisResult)
async def analyze_soil_data(
    data: SoilCreate,
    current_user=Depends(get_current_user),
):
    return analyze_soil(
        nitrogen=data.nitrogen,
        phosphorus=data.phosphorus,
        potassium=data.potassium,
        ph=data.ph,
        organic_carbon=data.organic_carbon,
        moisture=data.moisture,
        soil_type=data.soil_type,
    )


@router.get("/{record_id}", response_model=SoilResponse)
async def get_soil_record(
    record_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SoilRecord).where(
            SoilRecord.id == record_id,
            SoilRecord.user_id == current_user.id,
        )
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(status_code=404, detail="Soil record not found")
    return SoilResponse.model_validate(record)
