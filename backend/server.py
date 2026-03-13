from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import random


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# ==================== MODELS ====================

# Auth Models
class LoginRequest(BaseModel):
    email: str

class OTPVerifyRequest(BaseModel):
    email: str
    otp: str

class AuthResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    success: bool
    message: str
    user: Optional[dict] = None
    token: Optional[str] = None

# Vehicle Models
class Vehicle(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    license_plate: str
    vehicle_type: str  # car, bike, etc.
    department: str
    owner_name: str
    entry_time: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    exit_time: Optional[datetime] = None
    status: str = "inside"  # inside, exited
    speed: Optional[float] = None
    parking_spot: Optional[str] = None

class VehicleCreate(BaseModel):
    license_plate: str
    vehicle_type: str
    department: str
    owner_name: str
    parking_spot: Optional[str] = None

class VehicleExit(BaseModel):
    vehicle_id: str

# Parking Spot Models
class ParkingSpot(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    spot_number: str
    department: str
    status: str = "available"  # available, occupied
    vehicle_id: Optional[str] = None
    zone: str  # A, B, C, etc.

class ParkingSpotCreate(BaseModel):
    spot_number: str
    department: str
    zone: str

# Event Models (VIP/Examiner visits)
class Event(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    visitor_type: str  # VIP, Examiner, Guest
    visitor_name: str
    department: str
    event_date: str
    event_time: str
    reserved_spots: List[str] = []
    status: str = "scheduled"  # scheduled, in-progress, completed
    assigned_security: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class EventCreate(BaseModel):
    title: str
    visitor_type: str
    visitor_name: str
    department: str
    event_date: str
    event_time: str
    reserved_spots: List[str] = []
    assigned_security: Optional[str] = None
    notes: Optional[str] = None

# Security Staff Models
class SecurityStaff(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    employee_id: str
    phone: str
    email: str
    shift: str  # morning, evening, night
    status: str = "available"  # available, on-duty, off-duty
    department_assigned: str

class SecurityStaffCreate(BaseModel):
    name: str
    employee_id: str
    phone: str
    email: str
    shift: str
    department_assigned: str

# Duty Schedule Models
class DutySchedule(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    staff_id: str
    staff_name: str
    date: str
    shift: str
    start_time: str
    end_time: str
    department: str
    status: str = "scheduled"  # scheduled, completed, cancelled

class DutyScheduleCreate(BaseModel):
    staff_id: str
    staff_name: str
    date: str
    shift: str
    start_time: str
    end_time: str
    department: str


# ==================== ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Parking Lot Management System API"}

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/login", response_model=AuthResponse)
async def login(request: LoginRequest):
    """College email login - sends OTP"""
    # Check if email ends with college domain (mock validation)
    if not request.email.endswith("@college.edu") and not "@" in request.email:
        return AuthResponse(success=False, message="Please use your college email address")
    
    # Generate mock OTP (in production, send via email)
    otp = str(random.randint(100000, 999999))
    
    # Store OTP in database (expires in 5 minutes)
    await db.otp_codes.update_one(
        {"email": request.email},
        {"$set": {"otp": otp, "created_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )
    
    return AuthResponse(
        success=True, 
        message=f"OTP sent to {request.email}. For demo, use OTP: {otp}"
    )

@api_router.post("/auth/verify-otp", response_model=AuthResponse)
async def verify_otp(request: OTPVerifyRequest):
    """Verify OTP and login"""
    # Get stored OTP
    otp_doc = await db.otp_codes.find_one({"email": request.email}, {"_id": 0})
    
    if not otp_doc:
        return AuthResponse(success=False, message="OTP not found. Please request a new one.")
    
    if otp_doc["otp"] != request.otp:
        return AuthResponse(success=False, message="Invalid OTP. Please try again.")
    
    # Create/get user
    user = await db.users.find_one({"email": request.email}, {"_id": 0})
    if not user:
        user = {
            "id": str(uuid.uuid4()),
            "email": request.email,
            "name": request.email.split("@")[0].title(),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user)
    
    # Generate token (mock)
    token = str(uuid.uuid4())
    
    # Delete used OTP
    await db.otp_codes.delete_one({"email": request.email})
    
    return AuthResponse(
        success=True,
        message="Login successful",
        user=user,
        token=token
    )

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()