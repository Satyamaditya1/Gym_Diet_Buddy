from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, Enum, ForeignKey, Date
from sqlalchemy.dialects.postgresql import UUID
from datetime import datetime, date
import uuid
import enum

from .database import Base


class FitnessGoal(str, enum.Enum):
    WEIGHT_LOSS = "weight_loss"
    MUSCLE_GAIN = "muscle_gain"
    MAINTENANCE = "maintenance"
    GENERAL_FITNESS = "general_fitness"


class Gender(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"
    PREFER_NOT_TO_SAY = "prefer_not_to_say"


class MealType(str, enum.Enum):
    BREAKFAST = "breakfast"
    LUNCH = "lunch"
    DINNER = "dinner"
    SNACK = "snack"


class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(320), unique=True, nullable=True, index=True)
    phone = Column(String(15), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    
    # Profile info
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100))
    profile_picture_url = Column(String(500), nullable=True)
    
    # Physical metrics
    age = Column(Integer)
    height_cm = Column(Float)  # in centimeters
    weight_kg = Column(Float)  # in kilograms
    gender = Column(Enum(Gender))
    
    # Fitness info
    fitness_goal = Column(Enum(FitnessGoal))
    is_vegetarian = Column(Boolean, default=False)
    
    # Account status
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class DietEntry(Base):
    __tablename__ = "diet_entries"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Date and meal info
    date = Column(Date, default=date.today, nullable=False, index=True)
    meal_type = Column(Enum(MealType), nullable=False)
    
    # Food details
    food_name = Column(String(200), nullable=False)
    quantity = Column(Float, nullable=False)
    unit = Column(String(50), nullable=False)
    
    # Nutritional info (calculated via API)
    calories = Column(Float, nullable=False)
    protein = Column(Float, nullable=False)
    carbs = Column(Float, nullable=False)
    fats = Column(Float, nullable=False)
    fiber = Column(Float)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)


class WaterIntake(Base):
    __tablename__ = "water_intake"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Water tracking
    date = Column(Date, default=date.today, nullable=False, index=True)
    glasses = Column(Integer, default=0, nullable=False)
    ml_per_glass = Column(Integer, default=250, nullable=False)
    total_ml = Column(Integer, default=0, nullable=False)
    
    # Timestamp
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
