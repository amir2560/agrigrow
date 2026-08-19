from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.field import Field
from app.schemas.field import FieldCreate, FieldUpdate, FieldResponse

router = APIRouter(prefix="/fields", tags=["fields"])


@router.get("/", response_model=List[FieldResponse])
async def list_fields(current_user=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Field).where(Field.user_id == current_user.id).order_by(Field.created_at.desc())
    )
    return [FieldResponse.model_validate(f) for f in result.scalars().all()]


@router.post("/", response_model=FieldResponse, status_code=201)
async def create_field(
    data: FieldCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    field = Field(user_id=current_user.id, **data.model_dump())
    db.add(field)
    await db.commit()
    await db.refresh(field)
    return FieldResponse.model_validate(field)


@router.get("/{field_id}", response_model=FieldResponse)
async def get_field(
    field_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Field).where(Field.id == field_id, Field.user_id == current_user.id)
    )
    field = result.scalar_one_or_none()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
    return FieldResponse.model_validate(field)


@router.put("/{field_id}", response_model=FieldResponse)
async def update_field(
    field_id: int,
    data: FieldUpdate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Field).where(Field.id == field_id, Field.user_id == current_user.id)
    )
    field = result.scalar_one_or_none()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")

    for field_name, value in data.model_dump(exclude_unset=True).items():
        setattr(field, field_name, value)

    await db.commit()
    await db.refresh(field)
    return FieldResponse.model_validate(field)


@router.delete("/{field_id}", status_code=204)
async def delete_field(
    field_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Field).where(Field.id == field_id, Field.user_id == current_user.id)
    )
    field = result.scalar_one_or_none()
    if not field:
        raise HTTPException(status_code=404, detail="Field not found")
    await db.delete(field)
    await db.commit()
