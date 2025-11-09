from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext
from app.database import get_db
from app.models import User
from app.core.security import create_token
from app.core.dependencies import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Request/Response schemas
class UserRegister(BaseModel):
    first_name: str
    last_name: str | None = None
    phone: str
    email: EmailStr | None = None
    password: str
    height: float
    weight: float
    age: int
    gender: str
    goal: str
    is_vegetarian: bool

class UserLogin(BaseModel):
    identifier: str  # email or phone
    password: str

class UserResponse(BaseModel):
    id: str
    first_name: str
    phone: str
    email: str | None
    
    class Config:
        from_attributes = True

# Registration endpoint
@router.post("/register", response_model=UserResponse)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    # Check if user exists
    existing = db.query(User).filter(
        (User.phone == user_data.phone) | (User.email == user_data.email)
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Hash password
    hashed_password = pwd_context.hash(user_data.password)
    
    # Create user
    new_user = User(
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        phone=user_data.phone,
        email=user_data.email,
        hashed_password=hashed_password,
        height_cm=user_data.height,
        weight_kg=user_data.weight,
        age=user_data.age,
        gender=user_data.gender,
        fitness_goal=user_data.goal,
        is_vegetarian=user_data.is_vegetarian
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return UserResponse(
        id=str(new_user.id),
        first_name=new_user.first_name,
        phone=new_user.phone,
        email=new_user.email
    )

# Login endpoint
@router.post("/login")
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    # Find user by email or phone
    user = db.query(User).filter(
        (User.email == credentials.identifier) | (User.phone == credentials.identifier)
    ).first()
    
    if not user or not pwd_context.verify(credentials.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Generate token
    token = create_token(str(user.id))
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user_id": str(user.id),
        "name": user.first_name
    }


@router.get("/me", response_model=UserResponse)
def get_my_profile(current_user: User = Depends(get_current_user)):
    """Get current user's profile (requires authentication)"""
    return UserResponse(
        id=str(current_user.id),
        first_name=current_user.first_name,
        phone=current_user.phone,
        email=current_user.email
    )