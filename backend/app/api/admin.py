from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List
from app.core.database import get_db
from app.core.security import get_admin_user, hash_password
from app.models.user import User
from app.models.crop import Crop
from app.models.recommendation import Recommendation
from app.models.pest import Pest, Disease
from app.models.scheme import Scheme, News

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/dashboard")
async def admin_dashboard(
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    users_count = (await db.execute(select(func.count(User.id)))).scalar() or 0
    crops_count = (await db.execute(select(func.count(Crop.id)))).scalar() or 0
    recs_count = (await db.execute(select(func.count(Recommendation.id)))).scalar() or 0
    pests_count = (await db.execute(select(func.count(Pest.id)))).scalar() or 0
    diseases_count = (await db.execute(select(func.count(Disease.id)))).scalar() or 0
    schemes_count = (await db.execute(select(func.count(Scheme.id)))).scalar() or 0
    news_count = (await db.execute(select(func.count(News.id)))).scalar() or 0

    return {
        "users": users_count,
        "crops": crops_count,
        "recommendations": recs_count,
        "pests": pests_count,
        "diseases": diseases_count,
        "schemes": schemes_count,
        "news": news_count,
    }


@router.get("/users")
async def list_users(
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(User).order_by(User.created_at.desc()).limit(100))
    users = result.scalars().all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "role": u.role,
            "is_active": u.is_active,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.get("/crops")
async def list_all_crops(
    admin=Depends(get_admin_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(select(Crop).order_by(Crop.name))
    crops = result.scalars().all()
    return [{"id": c.id, "name": c.name, "slug": c.slug, "is_active": c.is_active} for c in crops]
