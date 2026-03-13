"""
Seed data script for Parking Lot Management System
Run this to populate initial data
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
import uuid
from datetime import datetime, timezone, timedelta
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def seed_parking_spots():
    """Create parking spots for different departments"""
    print("Seeding parking spots...")
    
    departments = ["CSE", "ECE", "ME", "Civil", "Faculty", "Visitor"]
    zones = ["A", "B", "C", "D"]
    
    spots = []
    spot_counter = 1
    
    for zone in zones:
        for dept in departments:
            for i in range(5):  # 5 spots per department per zone
                spot = {
                    "id": str(uuid.uuid4()),
                    "spot_number": f"{zone}-{dept}-{i+1}",
                    "department": dept,
                    "status": "available",
                    "vehicle_id": None,
                    "zone": zone
                }
                spots.append(spot)
                spot_counter += 1
    
    # Clear existing and insert new
    await db.parking_spots.delete_many({})
    await db.parking_spots.insert_many(spots)
    print(f"✓ Created {len(spots)} parking spots")

async def seed_security_staff():
    """Create security staff members"""
    print("Seeding security staff...")
    
    staff_members = [
        {"name": "Rajesh Kumar", "employee_id": "SEC001", "phone": "+91-9876543210", "email": "rajesh.kumar@college.edu", "shift": "morning", "department_assigned": "Main Gate"},
        {"name": "Amit Singh", "employee_id": "SEC002", "phone": "+91-9876543211", "email": "amit.singh@college.edu", "shift": "morning", "department_assigned": "CSE Block"},
        {"name": "Priya Sharma", "employee_id": "SEC003", "phone": "+91-9876543212", "email": "priya.sharma@college.edu", "shift": "evening", "department_assigned": "Main Gate"},
        {"name": "Vikram Patel", "employee_id": "SEC004", "phone": "+91-9876543213", "email": "vikram.patel@college.edu", "shift": "evening", "department_assigned": "ECE Block"},
        {"name": "Suresh Reddy", "employee_id": "SEC005", "phone": "+91-9876543214", "email": "suresh.reddy@college.edu", "shift": "night", "department_assigned": "Main Gate"},
        {"name": "Deepak Verma", "employee_id": "SEC006", "phone": "+91-9876543215", "email": "deepak.verma@college.edu", "shift": "night", "department_assigned": "Faculty Parking"},
    ]
    
    staff_list = []
    for staff in staff_members:
        staff_list.append({
            "id": str(uuid.uuid4()),
            **staff,
            "status": "available"
        })
    
    await db.security_staff.delete_many({})
    await db.security_staff.insert_many(staff_list)
    print(f"✓ Created {len(staff_list)} security staff members")

async def seed_sample_vehicles():
    """Create sample vehicles for demo"""
    print("Seeding sample vehicles...")
    
    departments = ["CSE", "ECE", "ME", "Civil", "Faculty"]
    vehicle_types = ["car", "bike", "scooter"]
    
    vehicles = []
    
    # Create 20 vehicles currently inside
    for i in range(20):
        dept = random.choice(departments)
        vehicle = {
            "id": str(uuid.uuid4()),
            "license_plate": f"DL-{random.randint(10, 99)}-{random.choice(['A', 'B', 'C'])}-{random.randint(1000, 9999)}",
            "vehicle_type": random.choice(vehicle_types),
            "department": dept,
            "owner_name": f"Student/Faculty {i+1}",
            "entry_time": (datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 8))).isoformat(),
            "exit_time": None,
            "status": "inside",
            "speed": round(random.uniform(10, 25), 1),
            "parking_spot": f"{random.choice(['A', 'B', 'C'])}-{dept}-{random.randint(1, 5)}"
        }
        vehicles.append(vehicle)
    
    # Create 15 vehicles that exited today
    for i in range(15):
        dept = random.choice(departments)
        entry = datetime.now(timezone.utc) - timedelta(hours=random.randint(4, 10))
        exit = entry + timedelta(hours=random.randint(1, 4))
        
        vehicle = {
            "id": str(uuid.uuid4()),
            "license_plate": f"DL-{random.randint(10, 99)}-{random.choice(['A', 'B', 'C'])}-{random.randint(1000, 9999)}",
            "vehicle_type": random.choice(vehicle_types),
            "department": dept,
            "owner_name": f"Student/Faculty {i+21}",
            "entry_time": entry.isoformat(),
            "exit_time": exit.isoformat(),
            "status": "exited",
            "speed": round(random.uniform(10, 25), 1),
            "parking_spot": None
        }
        vehicles.append(vehicle)
    
    await db.vehicles.delete_many({})
    await db.vehicles.insert_many(vehicles)
    
    # Update parking spots status
    for vehicle in vehicles:
        if vehicle["status"] == "inside" and vehicle["parking_spot"]:
            await db.parking_spots.update_one(
                {"spot_number": vehicle["parking_spot"]},
                {"$set": {"status": "occupied", "vehicle_id": vehicle["id"]}}
            )
    
    print(f"✓ Created {len(vehicles)} sample vehicles")

async def seed_sample_events():
    """Create sample VIP/Examiner events"""
    print("Seeding sample events...")
    
    events = [
        {
            "id": str(uuid.uuid4()),
            "title": "Vice Chancellor Visit",
            "visitor_type": "VIP",
            "visitor_name": "Dr. Rajesh Gupta",
            "department": "Administration",
            "event_date": (datetime.now(timezone.utc) + timedelta(days=2)).strftime("%Y-%m-%d"),
            "event_time": "10:00 AM",
            "reserved_spots": ["A-Faculty-1", "A-Faculty-2"],
            "status": "scheduled",
            "assigned_security": "Rajesh Kumar",
            "notes": "VIP parking near main entrance",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "title": "External Examiner - CSE Department",
            "visitor_type": "Examiner",
            "visitor_name": "Prof. Anita Desai",
            "department": "CSE",
            "event_date": (datetime.now(timezone.utc) + timedelta(days=5)).strftime("%Y-%m-%d"),
            "event_time": "09:00 AM",
            "reserved_spots": ["B-Visitor-1"],
            "status": "scheduled",
            "assigned_security": "Amit Singh",
            "notes": "PhD viva examination",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Industry Expert Seminar",
            "visitor_type": "Guest",
            "visitor_name": "Mr. Sunil Mehta",
            "department": "ECE",
            "event_date": (datetime.now(timezone.utc) + timedelta(days=7)).strftime("%Y-%m-%d"),
            "event_time": "02:00 PM",
            "reserved_spots": ["C-Visitor-1", "C-Visitor-2"],
            "status": "scheduled",
            "assigned_security": "Vikram Patel",
            "notes": "Guest lecture on IoT",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.events.delete_many({})
    await db.events.insert_many(events)
    print(f"✓ Created {len(events)} sample events")

async def seed_duty_schedules():
    """Create duty schedules for next 7 days"""
    print("Seeding duty schedules...")
    
    staff_list = await db.security_staff.find({}, {"_id": 0}).to_list(100)
    schedules = []
    
    shifts = {
        "morning": {"start": "06:00 AM", "end": "02:00 PM"},
        "evening": {"start": "02:00 PM", "end": "10:00 PM"},
        "night": {"start": "10:00 PM", "end": "06:00 AM"}
    }
    
    for day_offset in range(7):
        date = (datetime.now(timezone.utc) + timedelta(days=day_offset)).strftime("%Y-%m-%d")
        
        for staff in staff_list:
            shift_times = shifts[staff["shift"]]
            schedule = {
                "id": str(uuid.uuid4()),
                "staff_id": staff["id"],
                "staff_name": staff["name"],
                "date": date,
                "shift": staff["shift"],
                "start_time": shift_times["start"],
                "end_time": shift_times["end"],
                "department": staff["department_assigned"],
                "status": "scheduled"
            }
            schedules.append(schedule)
    
    await db.duty_schedules.delete_many({})
    await db.duty_schedules.insert_many(schedules)
    print(f"✓ Created {len(schedules)} duty schedules")

async def main():
    print("\n🚀 Starting database seeding...\n")
    
    await seed_parking_spots()
    await seed_security_staff()
    await seed_sample_vehicles()
    await seed_sample_events()
    await seed_duty_schedules()
    
    print("\n✅ Database seeding completed successfully!\n")
    client.close()

if __name__ == "__main__":
    asyncio.run(main())
