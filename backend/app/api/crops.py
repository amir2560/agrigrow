from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.crop import Crop
from app.schemas.crop import CropResponse

router = APIRouter(prefix="/crops", tags=["crops"])


@router.get("/", response_model=List[CropResponse])
async def list_crops(
    search: Optional[str] = Query(None),
    season: Optional[str] = Query(None),
    soil_type: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Crop).where(Crop.is_active == True)

    if search:
        query = query.where(
            or_(
                Crop.name.ilike(f"%{search}%"),
                Crop.scientific_name.ilike(f"%{search}%"),
            )
        )
    if season:
        query = query.where(Crop.planting_seasons.contains([season]))
    if soil_type:
        query = query.where(Crop.suitable_soil_types.contains([soil_type]))

    result = await db.execute(query.order_by(Crop.name))
    return [CropResponse.model_validate(c) for c in result.scalars().all()]


@router.get("/{slug}", response_model=CropResponse)
async def get_crop(slug: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Crop).where(Crop.slug == slug))
    crop = result.scalar_one_or_none()
    if not crop:
        raise HTTPException(status_code=404, detail="Crop not found")
    return CropResponse.model_validate(crop)
