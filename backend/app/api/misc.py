from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.notification import Notification, SavedItem
from app.models.scheme import Scheme, News
from app.schemas.common import (
    SavedItemCreate, SavedItemResponse,
    NotificationResponse, SchemeResponse, NewsResponse,
)

router = APIRouter(prefix="/misc", tags=["misc"])


@router.get("/notifications", response_model=List[NotificationResponse])
async def list_notifications(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Notification)
        .where(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(50)
    )
    return [NotificationResponse.model_validate(n) for n in result.scalars().all()]


@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Notification).where(
            Notification.id == notification_id,
            Notification.user_id == current_user.id,
        )
    )
    notif = result.scalar_one_or_none()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    await db.commit()
    return {"status": "ok"}


@router.get("/saved", response_model=List[SavedItemResponse])
async def list_saved(
    item_type: Optional[str] = Query(None),
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    query = select(SavedItem).where(SavedItem.user_id == current_user.id)
    if item_type:
        query = query.where(SavedItem.item_type == item_type)
    result = await db.execute(query.order_by(SavedItem.created_at.desc()))
    return [SavedItemResponse.model_validate(s) for s in result.scalars().all()]


@router.post("/saved", response_model=SavedItemResponse, status_code=201)
async def create_saved_item(
    data: SavedItemCreate,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    item = SavedItem(user_id=current_user.id, **data.model_dump())
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return SavedItemResponse.model_validate(item)


@router.delete("/saved/{item_id}", status_code=204)
async def delete_saved_item(
    item_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SavedItem).where(
            SavedItem.id == item_id,
            SavedItem.user_id == current_user.id,
        )
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Saved item not found")
    await db.delete(item)
    await db.commit()


@router.get("/schemes", response_model=List[SchemeResponse])
async def list_schemes(
    state: Optional[str] = Query(None),
    country: str = Query("India"),
    db: AsyncSession = Depends(get_db),
):
    query = select(Scheme).where(Scheme.is_active == True, Scheme.country == country)
    if state:
        query = query.where((Scheme.state == state) | (Scheme.state.is_(None)))
    result = await db.execute(query.order_by(Scheme.name))
    return [SchemeResponse.model_validate(s) for s in result.scalars().all()]


@router.get("/news", response_model=List[NewsResponse])
async def list_news(
    state: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    country: str = Query("India"),
    db: AsyncSession = Depends(get_db),
):
    query = select(News).where(News.is_published == True, News.country == country)
    if state:
        query = query.where((News.state == state) | (News.state.is_(None)))
    if category:
        query = query.where(News.category == category)
    result = await db.execute(query.order_by(News.published_at.desc()).limit(20))
    return [NewsResponse.model_validate(n) for n in result.scalars().all()]
