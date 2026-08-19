from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.recommendation import Recommendation, RecommendationResult
from app.models.field import Field
from app.models.soil import SoilRecord
from app.schemas.crop import RecommendationRequest, RecommendationResponse, RecommendationItem, CropExplanation
from app.ml.predict import get_crop_recommendations

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.post("/", response_model=RecommendationResponse)
async def create_recommendation(
    data: RecommendationRequest,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    soil_data = {
        "nitrogen": data.nitrogen,
        "phosphorus": data.phosphorus,
        "potassium": data.potassium,
        "ph": data.ph,
        "organic_carbon": data.organic_carbon,
        "moisture": data.moisture,
        "soil_type": data.soil_type,
    }

    if data.field_id:
        result = await db.execute(
            select(Field).where(Field.id == data.field_id, Field.user_id == current_user.id)
        )
        field = result.scalar_one_or_none()
        if field:
            if not soil_data.get("soil_type"):
                soil_data["soil_type"] = field.soil_type
            soil_result = await db.execute(
                select(SoilRecord)
                .where(SoilRecord.field_id == data.field_id)
                .order_by(SoilRecord.created_at.desc())
                .limit(1)
            )
            latest_soil = soil_result.scalar_one_or_none()
            if latest_soil:
                for attr in ["nitrogen", "phosphorus", "potassium", "ph", "organic_carbon", "moisture"]:
                    if soil_data.get(attr) is None:
                        val = getattr(latest_soil, attr, None)
                        if val is not None:
                            soil_data[attr] = val

    weather_data = {
        "temperature": data.temperature,
        "humidity": data.humidity,
        "rainfall": data.rainfall,
    }

    from app.models.user import UserProfile
    profile_result = await db.execute(
        select(UserProfile).where(UserProfile.user_id == current_user.id)
    )
    profile = profile_result.scalar_one_or_none()
    region_data = {}
    farming_data = {}
    if profile:
        region_data = {
            "country": profile.country,
            "state": profile.state,
            "district": profile.district,
        }
        farming_data = {
            "farm_size": data.farm_size or profile.farm_size,
            "irrigation": data.irrigation or ("available" if profile.irrigation_availability else "rainfed"),
            "water_availability": data.water_availability,
            "previous_crop": data.previous_crop,
            "organic_preference": data.organic_preference or profile.organic_farming,
        }

    recommendations = get_crop_recommendations(
        soil_data=soil_data,
        weather_data=weather_data,
        region_data=region_data,
        farming_data=farming_data,
        season=data.season,
    )

    rec_record = Recommendation(
        user_id=current_user.id,
        field_id=data.field_id,
        season=data.season,
        soil_data=soil_data,
        weather_data=weather_data,
        region_data=region_data,
        farming_data=farming_data,
        model_version="v1.0",
    )
    db.add(rec_record)
    await db.flush()

    for item in recommendations:
        result_record = RecommendationResult(
            recommendation_id=rec_record.id,
            crop_name=item.crop_name,
            crop_slug=item.crop_slug,
            suitability_score=item.suitability_score,
            confidence=item.confidence,
            water_requirement=item.water_requirement,
            growing_duration=item.growing_duration,
            expected_season=item.expected_season,
            soil_compatibility=item.soil_compatibility,
            weather_compatibility=item.weather_compatibility,
            regional_suitability=item.regional_suitability,
            explanation=[e.model_dump() for e in item.explanation],
            rank=item.rank,
        )
        db.add(result_record)

    await db.commit()
    await db.refresh(rec_record)

    return RecommendationResponse(
        id=rec_record.id,
        recommendations=recommendations,
        season=data.season,
        created_at=rec_record.created_at,
    )


@router.get("/", response_model=List[RecommendationResponse])
async def list_recommendations(
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Recommendation)
        .where(Recommendation.user_id == current_user.id)
        .order_by(Recommendation.created_at.desc())
        .limit(20)
    )
    records = result.scalars().all()

    responses = []
    for rec in records:
        results = await db.execute(
            select(RecommendationResult)
            .where(RecommendationResult.recommendation_id == rec.id)
            .order_by(RecommendationResult.rank)
        )
        items = results.scalars().all()
        response_items = [
            RecommendationItem(
                rank=r.rank,
                crop_name=r.crop_name,
                crop_slug=r.crop_slug,
                suitability_score=r.suitability_score,
                confidence=r.confidence,
                water_requirement=r.water_requirement,
                growing_duration=r.growing_duration,
                expected_season=r.expected_season,
                soil_compatibility=r.soil_compatibility,
                weather_compatibility=r.weather_compatibility,
                regional_suitability=r.regional_suitability,
                explanation=[CropExplanation(**e) for e in (r.explanation or [])],
            )
            for r in items
        ]
        responses.append(
            RecommendationResponse(
                id=rec.id,
                recommendations=response_items,
                season=rec.season,
                created_at=rec.created_at,
            )
        )
    return responses


@router.get("/{rec_id}", response_model=RecommendationResponse)
async def get_recommendation(
    rec_id: int,
    current_user=Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Recommendation).where(
            Recommendation.id == rec_id,
            Recommendation.user_id == current_user.id,
        )
    )
    rec = result.scalar_one_or_none()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")

    results = await db.execute(
        select(RecommendationResult)
        .where(RecommendationResult.recommendation_id == rec.id)
        .order_by(RecommendationResult.rank)
    )
    items = results.scalars().all()
    response_items = [
        RecommendationItem(
            rank=r.rank,
            crop_name=r.crop_name,
            crop_slug=r.crop_slug,
            suitability_score=r.suitability_score,
            confidence=r.confidence,
            water_requirement=r.water_requirement,
            growing_duration=r.growing_duration,
            expected_season=r.expected_season,
            soil_compatibility=r.soil_compatibility,
            weather_compatibility=r.weather_compatibility,
            regional_suitability=r.regional_suitability,
            explanation=[CropExplanation(**e) for e in (r.explanation or [])],
        )
        for r in items
    ]
    return RecommendationResponse(
        id=rec.id,
        recommendations=response_items,
        season=rec.season,
        created_at=rec.created_at,
    )
