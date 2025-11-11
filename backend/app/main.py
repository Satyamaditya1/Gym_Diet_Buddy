from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine
from app import models
from app.api import auth, diet

app = FastAPI(title="Fitness Tracker API")

app.include_router(auth.router, prefix="/api")
app.include_router(diet.router, prefix="/api/diet", tags=["diet"])
# Create all tables
models.Base.metadata.create_all(bind=engine)

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Fitness Tracker API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/db-test")
def test_db():
    try:
        engine.connect()
        return {"database": "connected"}
    except Exception as e:
        return {"database": "error", "detail": str(e)}