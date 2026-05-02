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
    token_number: Optional[int] = None
    phone: Optional[str] = None
    entry_gate: Optional[str] = None
    notes: Optional[str] = None

class VehicleCreate(BaseModel):
    license_plate: str
    vehicle_type: str
    department: str
    owner_name: str
    parking_spot: Optional[str] = None
    token_number: Optional[int] = None
    phone: Optional[str] = None
    entry_gate: Optional[str] = None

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
    vehicle_number: Optional[str] = None
    contact_number: Optional[str] = None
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
    vehicle_number: Optional[str] = None
    contact_number: Optional[str] = None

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
        # Insert user but get clean copy without ObjectId
        await db.users.insert_one(user.copy())
        # Remove any potential ObjectId fields for response
        user = {k: v for k, v in user.items() if k != "_id"}
    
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

# ==================== VEHICLE ROUTES ====================

@api_router.post("/vehicles", response_model=Vehicle)
async def create_vehicle_entry(vehicle: VehicleCreate):
    """Register vehicle entry"""
    vehicle_obj = Vehicle(**vehicle.model_dump())
    doc = vehicle_obj.model_dump()
    doc['entry_time'] = doc['entry_time'].isoformat()
    
    # Update parking spot if provided
    if vehicle.parking_spot:
        await db.parking_spots.update_one(
            {"spot_number": vehicle.parking_spot},
            {"$set": {"status": "occupied", "vehicle_id": vehicle_obj.id}}
        )
    
    await db.vehicles.insert_one(doc)
    return vehicle_obj

@api_router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles(status: Optional[str] = None):
    """Get all vehicles or filter by status"""
    query = {} if not status else {"status": status}
    vehicles = await db.vehicles.find(query, {"_id": 0}).limit(200).to_list(200)
    
    for vehicle in vehicles:
        if isinstance(vehicle.get('entry_time'), str):
            vehicle['entry_time'] = datetime.fromisoformat(vehicle['entry_time'])
        if vehicle.get('exit_time') and isinstance(vehicle['exit_time'], str):
            vehicle['exit_time'] = datetime.fromisoformat(vehicle['exit_time'])
    
    return vehicles

@api_router.post("/vehicles/exit")
async def vehicle_exit(exit_data: VehicleExit):
    """Register vehicle exit"""
    exit_time = datetime.now(timezone.utc)
    
    vehicle = await db.vehicles.find_one({"id": exit_data.vehicle_id}, {"_id": 0})
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    # Update vehicle status
    await db.vehicles.update_one(
        {"id": exit_data.vehicle_id},
        {"$set": {"status": "exited", "exit_time": exit_time.isoformat()}}
    )
    
    # Free up parking spot
    if vehicle.get('parking_spot'):
        await db.parking_spots.update_one(
            {"spot_number": vehicle['parking_spot']},
            {"$set": {"status": "available", "vehicle_id": None}}
        )
    
    return {"success": True, "message": "Vehicle exit registered"}

@api_router.get("/vehicles/stats")
async def get_vehicle_stats():
    """Get real-time vehicle statistics"""
    total_inside = await db.vehicles.count_documents({"status": "inside"})
    total_exited_today = await db.vehicles.count_documents({
        "status": "exited",
        "exit_time": {"$gte": datetime.now(timezone.utc).replace(hour=0, minute=0, second=0).isoformat()}
    })
    
    # Get department-wise count
    pipeline = [
        {"$match": {"status": "inside"}},
        {"$group": {"_id": "$department", "count": {"$sum": 1}}}
    ]
    dept_stats = await db.vehicles.aggregate(pipeline).to_list(100)
    
    return {
        "vehicles_inside": total_inside,
        "vehicles_exited_today": total_exited_today,
        "department_wise": dept_stats
    }

# ==================== PARKING SPOT ROUTES ====================

@api_router.post("/parking-spots", response_model=ParkingSpot)
async def create_parking_spot(spot: ParkingSpotCreate):
    """Create a new parking spot"""
    spot_obj = ParkingSpot(**spot.model_dump())
    doc = spot_obj.model_dump()
    await db.parking_spots.insert_one(doc)
    return spot_obj

@api_router.get("/parking-spots", response_model=List[ParkingSpot])
async def get_parking_spots(department: Optional[str] = None, status: Optional[str] = None):
    """Get parking spots with optional filters"""
    query = {}
    if department:
        query["department"] = department
    if status:
        query["status"] = status
    
    spots = await db.parking_spots.find(query, {"_id": 0}).limit(500).to_list(500)
    return spots

@api_router.get("/parking-spots/stats")
async def get_parking_stats():
    """Get parking occupancy statistics"""
    total_spots = await db.parking_spots.count_documents({})
    occupied_spots = await db.parking_spots.count_documents({"status": "occupied"})
    available_spots = total_spots - occupied_spots
    
    occupancy_rate = (occupied_spots / total_spots * 100) if total_spots > 0 else 0
    
    return {
        "total_spots": total_spots,
        "occupied_spots": occupied_spots,
        "available_spots": available_spots,
        "occupancy_rate": round(occupancy_rate, 1)
    }

# ==================== EVENT ROUTES ====================

@api_router.post("/events", response_model=Event)
async def create_event(event: EventCreate):
    """Create VIP/Examiner event"""
    event_obj = Event(**event.model_dump())
    doc = event_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.events.insert_one(doc)
    return event_obj

@api_router.get("/events", response_model=List[Event])
async def get_events(status: Optional[str] = None):
    """Get all events or filter by status"""
    query = {} if not status else {"status": status}
    events = await db.events.find(query, {"_id": 0}).limit(100).to_list(100)
    
    for event in events:
        if isinstance(event.get('created_at'), str):
            event['created_at'] = datetime.fromisoformat(event['created_at'])
    
    return events

@api_router.put("/events/{event_id}")
async def update_event(event_id: str, status: str):
    """Update event status"""
    result = await db.events.update_one(
        {"id": event_id},
        {"$set": {"status": status}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    
    return {"success": True, "message": "Event updated"}

@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str):
    """Delete an event"""
    result = await db.events.delete_one({"id": event_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    
    return {"success": True, "message": "Event deleted"}

# ==================== SECURITY STAFF ROUTES ====================

@api_router.post("/security-staff", response_model=SecurityStaff)
async def create_security_staff(staff: SecurityStaffCreate):
    """Add security staff member"""
    staff_obj = SecurityStaff(**staff.model_dump())
    doc = staff_obj.model_dump()
    await db.security_staff.insert_one(doc)
    return staff_obj

@api_router.get("/security-staff", response_model=List[SecurityStaff])
async def get_security_staff(status: Optional[str] = None):
    """Get all security staff"""
    query = {} if not status else {"status": status}
    staff = await db.security_staff.find(query, {"_id": 0}).limit(100).to_list(100)
    return staff

@api_router.put("/security-staff/{staff_id}")
async def update_security_staff_status(staff_id: str, status: str):
    """Update security staff status"""
    result = await db.security_staff.update_one(
        {"id": staff_id},
        {"$set": {"status": status}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Staff not found")
    
    return {"success": True, "message": "Staff status updated"}

# ==================== DUTY SCHEDULE ROUTES ====================

@api_router.post("/duty-schedules", response_model=DutySchedule)
async def create_duty_schedule(schedule: DutyScheduleCreate):
    """Create duty schedule"""
    schedule_obj = DutySchedule(**schedule.model_dump())
    doc = schedule_obj.model_dump()
    await db.duty_schedules.insert_one(doc)
    return schedule_obj

@api_router.get("/duty-schedules", response_model=List[DutySchedule])
async def get_duty_schedules(date: Optional[str] = None):
    """Get duty schedules"""
    query = {} if not date else {"date": date}
    schedules = await db.duty_schedules.find(query, {"_id": 0}).limit(200).to_list(200)
    return schedules

# ==================== REPORTS ROUTES ====================

@api_router.get("/reports/daily")
async def get_daily_report():
    """Get daily parking report"""
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0).isoformat()
    
    vehicles_entered = await db.vehicles.count_documents({
        "entry_time": {"$gte": today}
    })
    
    vehicles_exited = await db.vehicles.count_documents({
        "status": "exited",
        "exit_time": {"$gte": today}
    })
    
    # Peak hour analysis
    pipeline = [
        {"$match": {"entry_time": {"$gte": today}}},
        {"$group": {
            "_id": {"$hour": {"$toDate": "$entry_time"}},
            "count": {"$sum": 1}
        }},
        {"$sort": {"count": -1}},
        {"$limit": 1}
    ]
    
    return {
        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "vehicles_entered": vehicles_entered,
        "vehicles_exited": vehicles_exited,
        "currently_inside": vehicles_entered - vehicles_exited
    }

@api_router.get("/reports/department-wise")
async def get_department_report():
    """Get department-wise parking usage"""
    pipeline = [
        {"$group": {
            "_id": "$department",
            "total_vehicles": {"$sum": 1},
            "currently_inside": {
                "$sum": {"$cond": [{"$eq": ["$status", "inside"]}, 1, 0]}
            }
        }},
        {"$sort": {"total_vehicles": -1}}
    ]
    
    dept_stats = await db.vehicles.aggregate(pipeline).to_list(100)
    return {"departments": dept_stats}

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