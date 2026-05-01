from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import json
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

# Persistence paths
DATA_DIR = ROOT_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)

def _db_file(name: str) -> Path:
    return DATA_DIR / f"{name}.json"


def _load_db(name: str):
    path = _db_file(name)
    if not path.exists():
        return []
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_db(name: str, data):
    path = _db_file(name)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")

# In-memory storage instead of MongoDB
vehicles_db = _load_db("vehicles")
parking_spots_db = _load_db("parking_spots")
events_db = _load_db("events")
security_staff_db = _load_db("security_staff")
duty_schedules_db = _load_db("duty_schedules")
users_db = _load_db("users")
otp_codes_db = _load_db("otp_codes")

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
    existing = next((item for item in otp_codes_db if item["email"] == request.email), None)
    if existing:
        existing.update({"otp": otp, "created_at": datetime.now(timezone.utc).isoformat()})
    else:
        otp_codes_db.append({"email": request.email, "otp": otp, "created_at": datetime.now(timezone.utc).isoformat()})
        _save_db("otp_codes", otp_codes_db)
    
    return AuthResponse(
        success=True, 
        message=f"OTP sent to {request.email}. For demo, use OTP: {otp}"
    )

@api_router.post("/auth/verify-otp", response_model=AuthResponse)
async def verify_otp(request: OTPVerifyRequest):
    """Verify OTP and login"""
    # Get stored OTP
    otp_doc = next((item for item in otp_codes_db if item["email"] == request.email), None)
    
    if not otp_doc:
        return AuthResponse(success=False, message="OTP not found. Please request a new one.")
    
    if otp_doc["otp"] != request.otp:
        return AuthResponse(success=False, message="Invalid OTP. Please try again.")
    
    # Create/get user
    user = next((item for item in users_db if item["email"] == request.email), None)
    if not user:
        user = {
            "id": str(uuid.uuid4()),
            "email": request.email,
            "name": request.email.split("@")[0].title(),
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        users_db.append(user.copy())
        _save_db("users", users_db)
    
    # Generate token (mock)
    token = str(uuid.uuid4())
    
    # Delete used OTP
    otp_codes_db[:] = [item for item in otp_codes_db if item["email"] != request.email]
    _save_db("otp_codes", otp_codes_db)
    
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
        spot = next((item for item in parking_spots_db if item["spot_number"] == vehicle.parking_spot), None)
        if spot:
            spot["status"] = "occupied"
            spot["vehicle_id"] = vehicle_obj.id
    
    vehicles_db.append(doc)
    return vehicle_obj

@api_router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles(status: Optional[str] = None):
    """Get all vehicles or filter by status"""
    vehicles = [item for item in vehicles_db if not status or item.get("status") == status]
    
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
    
    vehicle = next((item for item in vehicles_db if item["id"] == exit_data.vehicle_id), None)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    # Update vehicle status
    vehicle["status"] = "exited"
    vehicle["exit_time"] = exit_time.isoformat()
    
    # Free up parking spot
    if vehicle.get('parking_spot'):
        spot = next((item for item in parking_spots_db if item["spot_number"] == vehicle['parking_spot']), None)
        if spot:
            spot["status"] = "available"
            spot["vehicle_id"] = None
    
    return {"success": True, "message": "Vehicle exit registered"}

@api_router.get("/vehicles/stats")
async def get_vehicle_stats():
    """Get real-time vehicle statistics"""
    total_inside = len([v for v in vehicles_db if v.get("status") == "inside"])
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0).isoformat()
    total_exited_today = len([v for v in vehicles_db if v.get("status") == "exited" and v.get("exit_time", "") >= today_start])
    
    # Get department-wise count
    dept_counts = {}
    for v in vehicles_db:
        if v.get("status") == "inside":
            dept = v.get("department", "Unknown")
            dept_counts[dept] = dept_counts.get(dept, 0) + 1
    
    dept_stats = [{"_id": dept, "count": count} for dept, count in dept_counts.items()]
    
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
    parking_spots_db.append(doc)
    return spot_obj

@api_router.get("/parking-spots", response_model=List[ParkingSpot])
async def get_parking_spots(department: Optional[str] = None, status: Optional[str] = None):
    """Get parking spots with optional filters"""
    spots = parking_spots_db
    if department:
        spots = [s for s in spots if s.get("department") == department]
    if status:
        spots = [s for s in spots if s.get("status") == status]
    return spots

@api_router.get("/parking-spots/stats")
async def get_parking_stats():
    """Get parking occupancy statistics"""
    total_spots = len(parking_spots_db)
    occupied_spots = len([s for s in parking_spots_db if s.get("status") == "occupied"])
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
    
    events_db.append(doc)
    return event_obj

@api_router.get("/events", response_model=List[Event])
async def get_events(status: Optional[str] = None):
    """Get all events or filter by status"""
    events = [e for e in events_db if not status or e.get("status") == status]
    
    for event in events:
        if isinstance(event.get('created_at'), str):
            event['created_at'] = datetime.fromisoformat(event['created_at'])
    
    return events

@api_router.put("/events/{event_id}")
async def update_event(event_id: str, status: str):
    """Update event status"""
    event = next((e for e in events_db if e["id"] == event_id), None)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    event["status"] = status
    return {"success": True, "message": "Event updated"}

@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str):
    """Delete an event"""
    events_db[:] = [e for e in events_db if e["id"] != event_id]
    return {"success": True, "message": "Event deleted"}

# ==================== SECURITY STAFF ROUTES ====================

@api_router.post("/security-staff", response_model=SecurityStaff)
async def create_security_staff(staff: SecurityStaffCreate):
    """Add security staff member"""
    staff_obj = SecurityStaff(**staff.model_dump())
    doc = staff_obj.model_dump()
    security_staff_db.append(doc)
    return staff_obj

@api_router.get("/security-staff", response_model=List[SecurityStaff])
async def get_security_staff(status: Optional[str] = None):
    """Get all security staff"""
    staff = [s for s in security_staff_db if not status or s.get("status") == status]
    return staff

@api_router.put("/security-staff/{staff_id}")
async def update_security_staff_status(staff_id: str, status: str):
    """Update security staff status"""
    staff = next((s for s in security_staff_db if s["id"] == staff_id), None)
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    staff["status"] = status
    return {"success": True, "message": "Staff status updated"}

# ==================== DUTY SCHEDULE ROUTES ====================

@api_router.post("/duty-schedules", response_model=DutySchedule)
async def create_duty_schedule(schedule: DutyScheduleCreate):
    """Create duty schedule"""
    schedule_obj = DutySchedule(**schedule.model_dump())
    doc = schedule_obj.model_dump()
    duty_schedules_db.append(doc)
    return schedule_obj

@api_router.get("/duty-schedules", response_model=List[DutySchedule])
async def get_duty_schedules(date: Optional[str] = None):
    """Get duty schedules"""
    schedules = [s for s in duty_schedules_db if not date or s.get("date") == date]
    return schedules

# ==================== REPORTS ROUTES ====================

@api_router.get("/reports/daily")
async def get_daily_report():
    """Get daily parking report"""
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0).isoformat()
    
    vehicles_entered = len([v for v in vehicles_db if v.get("entry_time", "") >= today])
    
    vehicles_exited = len([v for v in vehicles_db if v.get("status") == "exited" and v.get("exit_time", "") >= today])
    
    # Peak hour analysis - simplified
    hour_counts = {}
    for v in vehicles_db:
        if v.get("entry_time", "") >= today:
            try:
                hour = datetime.fromisoformat(v["entry_time"]).hour
                hour_counts[hour] = hour_counts.get(hour, 0) + 1
            except:
                pass
    peak_hour = max(hour_counts, key=hour_counts.get) if hour_counts else None
    
    return {
        "date": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "vehicles_entered": vehicles_entered,
        "vehicles_exited": vehicles_exited,
        "currently_inside": vehicles_entered - vehicles_exited,
        "peak_hour": peak_hour
    }

@api_router.get("/reports/department-wise")
async def get_department_report():
    """Get department-wise parking usage"""
    dept_stats = {}
    for v in vehicles_db:
        dept = v.get("department", "Unknown")
        if dept not in dept_stats:
            dept_stats[dept] = {"total_vehicles": 0, "currently_inside": 0}
        dept_stats[dept]["total_vehicles"] += 1
        if v.get("status") == "inside":
            dept_stats[dept]["currently_inside"] += 1
    
    # Sort by total_vehicles descending
    sorted_depts = sorted(dept_stats.items(), key=lambda x: x[1]["total_vehicles"], reverse=True)
    return {"departments": [{"_id": dept, **stats} for dept, stats in sorted_depts]}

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