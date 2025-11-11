from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel
import uuid

from ..database import get_db
from ..models import User, DietEntry, WaterIntake, MealType
from ..core.dependencies import get_current_user
from ..services.fdc_service import FDCService

router = APIRouter()


# ===== Pydantic Schemas =====

class DietEntryCreate(BaseModel):
    meal_type: str  # breakfast, lunch, dinner, snack
    food_name: str
    quantity: float
    unit: str  # grams, ml, pieces, cups, etc.


class DietEntryResponse(BaseModel):
    id: uuid.UUID
    meal_type: str
    food_name: str
    quantity: float
    unit: str
    calories: float
    protein: float
    carbs: float
    fats: float
    fiber: Optional[float]
    date: date
    created_at: datetime

    class Config:
        from_attributes = True


class WaterIntakeCreate(BaseModel):
    glasses: int


class WaterIntakeResponse(BaseModel):
    id: uuid.UUID
    date: date
    glasses: int
    ml_per_glass: int
    total_ml: int

    class Config:
        from_attributes = True


class DailySummaryResponse(BaseModel):
    date: date
    calories: float
    protein: float
    carbs: float
    fats: float
    fiber: float
    calorie_goal: float
    protein_goal: float


# ===== Helper Functions =====

def calculate_bmr(user: User) -> float:
    """
    Calculate Basal Metabolic Rate using Mifflin-St Jeor Equation
    BMR = 10 * weight(kg) + 6.25 * height(cm) - 5 * age + s
    where s = +5 for males, -161 for females
    """
    if not all([user.weight_kg, user.height_cm, user.age]):
        return 2000  # Default if data missing
    
    bmr = 10 * user.weight_kg + 6.25 * user.height_cm - 5 * user.age
    
    if user.gender and user.gender.value == "male":
        bmr += 5
    else:
        bmr -= 161
    
    return bmr


def calculate_calorie_goal(user: User) -> float:
    """
    Calculate daily calorie goal based on BMR and fitness goal
    - Weight loss: BMR * 1.2 - 500 (deficit)
    - Muscle gain: BMR * 1.5 + 300 (surplus)
    - Maintenance: BMR * 1.375
    - General fitness: BMR * 1.4
    """
    bmr = calculate_bmr(user)
    
    if not user.fitness_goal:
        return bmr * 1.375
    
    goal = user.fitness_goal.value
    
    if goal == "weight_loss":
        return bmr * 1.2 - 500
    elif goal == "muscle_gain":
        return bmr * 1.5 + 300
    elif goal == "maintenance":
        return bmr * 1.375
    else:  # general_fitness
        return bmr * 1.4


def calculate_protein_goal(user: User) -> float:
    """
    Calculate daily protein goal based on weight and fitness goal
    - Weight loss: 2.2g per kg
    - Muscle gain: 2.0g per kg
    - Maintenance: 1.8g per kg
    - General fitness: 1.6g per kg
    """
    if not user.weight_kg:
        return 150  # Default
    
    if not user.fitness_goal:
        return user.weight_kg * 1.8
    
    goal = user.fitness_goal.value
    
    if goal == "weight_loss":
        return user.weight_kg * 2.2
    elif goal == "muscle_gain":
        return user.weight_kg * 2.0
    elif goal == "maintenance":
        return user.weight_kg * 1.8
    else:  # general_fitness
        return user.weight_kg * 1.6


# ===== API Endpoints =====

@router.post("/entry", response_model=DietEntryResponse)
async def log_food_entry(
    entry: DietEntryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Log a food entry with automatic macro calculation using USDA FoodData Central API
    """
    try:
        # Initialize FDC service
        fdc = FDCService()
        
        # Get nutrition data
        nutrition = fdc.get_nutrition(entry.food_name, entry.quantity, entry.unit)
        
        if not nutrition:
            raise HTTPException(
                status_code=404, 
                detail="Could not find nutritional information for this food. Please try a different description."
            )
        
        # Validate meal_type
        try:
            meal_type = MealType(entry.meal_type.lower())
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail="Invalid meal type. Must be: breakfast, lunch, dinner, or snack"
            )
        
        # Create diet entry
        diet_entry = DietEntry(
            user_id=current_user.id,
            date=date.today(),
            meal_type=meal_type,
            food_name=entry.food_name,
            quantity=entry.quantity,
            unit=entry.unit,
            calories=nutrition["calories"],
            protein=nutrition["protein"],
            carbs=nutrition["carbs"],
            fats=nutrition["fats"],
            fiber=nutrition.get("fiber")
        )
        
        db.add(diet_entry)
        db.commit()
        db.refresh(diet_entry)
        
        return diet_entry
        
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Error logging food entry: {str(e)}")


@router.get("/today", response_model=List[DietEntryResponse])
async def get_today_entries(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all diet entries for today"""
    entries = db.query(DietEntry).filter(
        DietEntry.user_id == current_user.id,
        DietEntry.date == date.today()
    ).order_by(DietEntry.created_at).all()
    
    return entries


@router.get("/summary/today", response_model=DailySummaryResponse)
async def get_daily_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get daily summary with totals and goals"""
    entries = db.query(DietEntry).filter(
        DietEntry.user_id == current_user.id,
        DietEntry.date == date.today()
    ).all()
    
    # Calculate totals
    total_calories = sum(e.calories for e in entries)
    total_protein = sum(e.protein for e in entries)
    total_carbs = sum(e.carbs for e in entries)
    total_fats = sum(e.fats for e in entries)
    total_fiber = sum(e.fiber or 0 for e in entries)
    
    # Calculate goals
    calorie_goal = calculate_calorie_goal(current_user)
    protein_goal = calculate_protein_goal(current_user)
    
    return DailySummaryResponse(
        date=date.today(),
        calories=total_calories,
        protein=total_protein,
        carbs=total_carbs,
        fats=total_fats,
        fiber=total_fiber,
        calorie_goal=calorie_goal,
        protein_goal=protein_goal
    )


@router.delete("/entry/{entry_id}")
async def delete_entry(
    entry_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a diet entry"""
    entry = db.query(DietEntry).filter(
        DietEntry.id == entry_id,
        DietEntry.user_id == current_user.id
    ).first()
    
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")
    
    db.delete(entry)
    db.commit()
    
    return {"message": "Entry deleted successfully"}


@router.post("/water", response_model=WaterIntakeResponse)
async def log_water_intake(
    water: WaterIntakeCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Add glasses of water to today's total"""
    # Check if entry exists for today
    intake = db.query(WaterIntake).filter(
        WaterIntake.user_id == current_user.id,
        WaterIntake.date == date.today()
    ).first()
    
    if intake:
        # Update existing entry
        intake.glasses += water.glasses
        intake.total_ml = intake.glasses * intake.ml_per_glass
        intake.updated_at = datetime.utcnow()
    else:
        # Create new entry
        intake = WaterIntake(
            user_id=current_user.id,
            date=date.today(),
            glasses=water.glasses,
            ml_per_glass=250,
            total_ml=water.glasses * 250
        )
        db.add(intake)
    
    db.commit()
    db.refresh(intake)
    
    return intake


@router.get("/water/today", response_model=WaterIntakeResponse)
async def get_water_intake(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get today's water intake"""
    intake = db.query(WaterIntake).filter(
        WaterIntake.user_id == current_user.id,
        WaterIntake.date == date.today()
    ).first()
    
    if not intake:
        # Return default empty intake
        return WaterIntakeResponse(
            id=uuid.uuid4(),
            date=date.today(),
            glasses=0,
            ml_per_glass=250,
            total_ml=0
        )
    
    return intake
