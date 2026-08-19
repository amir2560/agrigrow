from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import UserProfile
from app.models.field import Field
from app.models.recommendation import Recommendation
from app.schemas.common import AssistantMessage, AssistantResponse
from app.services.ai_assistant import process_assistant_message

router = APIRouter(prefix="/assistant", tags=["assistant"])


@router.post("/", response_model=AssistantResponse)
async def chat_with_assistant(
    data: AssistantMessage,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    context = data.context or {}

    profile_result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    )
    profile = profile_result.scalar_one_or_none()
    if profile:
        context["profile"] = {
            "language": profile.language,
            "state": profile.state,
            "district": profile.district,
            "farm_size": profile.farm_size,
            "irrigation": profile.irrigation_availability,
            "organic": profile.organic_farming,
        }

    fields_result = await db.execute(
        select(Field).where(Field.user_id == current_user.id)
    )
    fields = fields_result.scalars().all()
    context["fields"] = [
        {"name": f.name, "area": f.area, "soil_type": f.soil_type, "irrigation": f.irrigation_type}
        for f in fields
    ]

    rec_result = await db.execute(
        select(Recommendation)
        .where(Recommendation.user_id == current_user.id)
        .order_by(Recommendation.created_at.desc())
        .limit(1)
    )
    last_rec = rec_result.scalar_one_or_none()
    if last_rec:
        context["last_recommendation"] = {
            "season": last_rec.season,
            "created_at": last_rec.created_at.isoformat() if last_rec.created_at else None,
        }

    response = process_assistant_message(data.message, context)
    return AssistantResponse(
        response=response["text"],
        suggestions=response.get("suggestions", []),
        context_used=context,
    )
