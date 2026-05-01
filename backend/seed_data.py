"""
Enhanced MongoDB Seed Data for Parking Lot Management System
Based on real parking register format with diverse vehicle numbers and names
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

mongo_url = os.environ['MONGO_URI']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Realistic Indian vehicle registration numbers (different states)
VEHICLE_NUMBERS = [
    # Delhi
    "DL-01-AB-1234", "DL-02-CD-5678", "DL-03-EF-9012", "DL-04-GH-3456",
    "DL-05-IJ-7890", "DL-06-KL-2345", "DL-07-MN-6789", "DL-08-OP-0123",
    "DL-09-QR-4567", "DL-10-ST-8901",
    # Uttarakhand
    "UK-07-AA-1111", "UK-07-BB-2222", "UK-07-CC-3333", "UK-07-DD-4444",
    "UK-07-EE-5555", "UK-07-FF-6666", "UK-07-GG-7777", "UK-07-HH-8888",
    "UK-01-AB-9999", "UK-02-CD-1010",
    # Karnataka
    "KA-01-MN-1234", "KA-02-OP-5678", "KA-03-QR-9012", "KA-04-ST-3456",
    "KA-05-UV-7890", "KA-53-BN-2345",
    # Uttar Pradesh
    "UP-14-AB-1234", "UP-16-CD-5678", "UP-32-EF-9012", "UP-70-GH-3456",
    # Haryana
    "HR-26-AB-1234", "HR-51-CD-5678", "HR-55-EF-9012",
    # Punjab
    "PB-01-AB-1234", "PB-02-CD-5678", "PB-03-EF-9012",
    # Rajasthan
    "RJ-01-AB-1234", "RJ-14-CD-5678", "RJ-19-EF-9012",
    # Maharashtra
    "MH-01-AB-1234", "MH-02-CD-5678", "MH-12-EF-9012",
    # Gujarat
    "GJ-01-AB-1234", "GJ-06-CD-5678",
    # Jammu & Kashmir
    "JK-01-AB-1234", "JK-02-CD-5678",
    # Bihar
    "BR-01-AB-1234", "BR-02-CD-5678",
    # West Bengal
    "WB-01-AB-1234", "WB-12-CD-5678",
    # Tamil Nadu
    "TN-01-AB-1234", "TN-09-CD-5678",
]

# Diverse Indian names (English transliteration)
NAMES = [
    # Male names
    "Rahul Sharma", "Amit Kumar", "Rajesh Singh", "Suresh Patel", "Deepak Verma",
    "Vikram Reddy", "Anil Gupta", "Sandeep Yadav", "Manoj Joshi", "Vinod Mehta",
    "Ashish Agarwal", "Gaurav Malhotra", "Rohit Kapoor", "Sanjay Mishra", "Ajay Pandey",
    "Nitin Saxena", "Ravi Tiwari", "Pradeep Chauhan", "Vivek Sinha", "Manish Dubey",
    "Dinesh Rao", "Sunil Nair", "Ramesh Iyer", "Prakash Menon", "Kiran Pillai",
    "Arjun Desai", "Varun Jain", "Akash Bansal", "Harsh Goyal", "Yash Mittal",
    # Female names
    "Priya Sharma", "Anjali Kumar", "Neha Singh", "Pooja Patel", "Kavita Verma",
    "Sneha Reddy", "Ritu Gupta", "Swati Yadav", "Meera Joshi", "Divya Mehta",
    "Shweta Agarwal", "Nisha Malhotra", "Preeti Kapoor", "Anita Mishra", "Sunita Pandey",
    "Rekha Saxena", "Geeta Tiwari", "Seema Chauhan", "Asha Sinha", "Radha Dubey",
]

# Departments
DEPARTMENTS = ["CSE", "ECE", "ME", "Civil", "EE", "Faculty", "Admin", "Visitor"]

# Vehicle types
VEHICLE_TYPES = ["car", "bike", "scooter", "suv"]

async def clear_all_collections():
    """Clear all existing data"""
    print("🗑️  Clearing existing data...")
    await db.vehicles.delete_many({})
    await db.parking_spots.delete_many({})
    await db.events.delete_many({})
    await db.security_staff.delete_many({})
    await db.duty_schedules.delete_many({})
    await db.users.delete_many({})
    await db.otp_codes.delete_many({})
    print("✓ All collections cleared")

async def seed_parking_spots():
    """Create parking spots for different departments"""
    print("\n📍 Seeding parking spots...")
    
    zones = ["A", "B", "C", "D"]
    spots = []
    
    for zone in zones:
        for dept in DEPARTMENTS:
            for i in range(8):  # 8 spots per department per zone
                spot = {
                    "id": str(uuid.uuid4()),
                    "spot_number": f"{zone}-{dept}-{i+1}",
                    "department": dept,
                    "status": "available",
                    "vehicle_id": None,
                    "zone": zone
                }
                spots.append(spot)
    
    await db.parking_spots.insert_many(spots)
    print(f"✓ Created {len(spots)} parking spots")

async def seed_vehicles():
    """Create realistic vehicle entries based on register format"""
    print("\n🚗 Seeding vehicles...")
    
    vehicles = []
    used_numbers = set()
    
    # Create 50 vehicles (30 inside, 20 exited)
    for i in range(50):
        # Get unique vehicle number
        vehicle_number = random.choice(VEHICLE_NUMBERS)
        while vehicle_number in used_numbers:
            vehicle_number = random.choice(VEHICLE_NUMBERS)
        used_numbers.add(vehicle_number)
        
        dept = random.choice(DEPARTMENTS)
        status = "inside" if i < 30 else "exited"
        
        # Entry time (last 12 hours)
        entry_time = datetime.now(timezone.utc) - timedelta(hours=random.randint(1, 12))
        
        # Exit time for exited vehicles
        exit_time = None
        if status == "exited":
            exit_time = entry_time + timedelta(hours=random.randint(1, 6))
        
        # Token number (4-digit)
        token_number = random.randint(1000, 9999)
        
        vehicle = {
            "id": str(uuid.uuid4()),
            "license_plate": vehicle_number,
            "vehicle_type": random.choice(VEHICLE_TYPES),
            "department": dept,
            "owner_name": random.choice(NAMES),
            "entry_time": entry_time.isoformat(),
            "exit_time": exit_time.isoformat() if exit_time else None,
            "status": status,
            "speed": round(random.uniform(10, 30), 1),
            "parking_spot": f"{random.choice(['A', 'B', 'C', 'D'])}-{dept}-{random.randint(1, 8)}" if status == "inside" else None,
            "token_number": token_number,
            "phone": f"+91-{random.randint(7000000000, 9999999999)}",
            "entry_gate": random.choice(["Main Gate", "Side Gate A", "Side Gate B"]),
            "notes": ""
        }
        vehicles.append(vehicle)
    
    await db.vehicles.insert_many(vehicles)
    
    # Update parking spots status for vehicles inside
    for vehicle in vehicles:
        if vehicle["status"] == "inside" and vehicle["parking_spot"]:
            await db.parking_spots.update_one(
                {"spot_number": vehicle["parking_spot"]},
                {"$set": {"status": "occupied", "vehicle_id": vehicle["id"]}}
            )
    
    print(f"✓ Created {len(vehicles)} vehicles ({sum(1 for v in vehicles if v['status'] == 'inside')} inside, {sum(1 for v in vehicles if v['status'] == 'exited')} exited)")

async def seed_security_staff():
    """Create security staff members"""
    print("\n👮 Seeding security staff...")
    
    staff_members = [
        {"name": "Rajesh Kumar", "employee_id": "SEC001", "phone": "+91-9876543210", "email": "rajesh.kumar@college.edu", "shift": "morning", "department_assigned": "Main Gate"},
        {"name": "Amit Singh", "employee_id": "SEC002", "phone": "+91-9876543211", "email": "amit.singh@college.edu", "shift": "morning", "department_assigned": "CSE Block"},
        {"name": "Priya Sharma", "employee_id": "SEC003", "phone": "+91-9876543212", "email": "priya.sharma@college.edu", "shift": "evening", "department_assigned": "Main Gate"},
        {"name": "Vikram Patel", "employee_id": "SEC004", "phone": "+91-9876543213", "email": "vikram.patel@college.edu", "shift": "evening", "department_assigned": "ECE Block"},
        {"name": "Suresh Reddy", "employee_id": "SEC005", "phone": "+91-9876543214", "email": "suresh.reddy@college.edu", "shift": "night", "department_assigned": "Main Gate"},
        {"name": "Deepak Verma", "employee_id": "SEC006", "phone": "+91-9876543215", "email": "deepak.verma@college.edu", "shift": "night", "department_assigned": "Faculty Parking"},
        {"name": "Anil Gupta", "employee_id": "SEC007", "phone": "+91-9876543216", "email": "anil.gupta@college.edu", "shift": "morning", "department_assigned": "ME Block"},
        {"name": "Sandeep Yadav", "employee_id": "SEC008", "phone": "+91-9876543217", "email": "sandeep.yadav@college.edu", "shift": "evening", "department_assigned": "Civil Block"},
    ]
    
    staff_list = []
    for staff in staff_members:
        staff_list.append({
            "id": str(uuid.uuid4()),
            **staff,
            "status": random.choice(["available", "on-duty", "off-duty"])
        })
    
    await db.security_staff.insert_many(staff_list)
    print(f"✓ Created {len(staff_list)} security staff members")

async def seed_events():
    """Create VIP/Examiner events"""
    print("\n📅 Seeding events...")
    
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
            "notes": "VIP parking near main entrance. Ensure area is clear.",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "vehicle_number": "DL-01-VIP-0001",
            "contact_number": "+91-9999999999"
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
            "notes": "PhD viva examination. Reserved parking for full day.",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "vehicle_number": "MH-02-AB-5678",
            "contact_number": "+91-9888888888"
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
            "notes": "Guest lecture on IoT. Two vehicles expected.",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "vehicle_number": "KA-01-MN-1234",
            "contact_number": "+91-9777777777"
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Board of Governors Meeting",
            "visitor_type": "VIP",
            "visitor_name": "Multiple Board Members",
            "department": "Administration",
            "event_date": (datetime.now(timezone.utc) + timedelta(days=10)).strftime("%Y-%m-%d"),
            "event_time": "11:00 AM",
            "reserved_spots": ["A-Faculty-3", "A-Faculty-4", "A-Faculty-5", "A-Faculty-6"],
            "status": "scheduled",
            "assigned_security": "Rajesh Kumar",
            "notes": "Multiple VIP vehicles. Reserve entire Faculty Zone A.",
            "created_at": datetime.now(timezone.utc).isoformat(),
            "vehicle_number": "Multiple",
            "contact_number": "+91-9666666666"
        }
    ]
    
    await db.events.insert_many(events)
    print(f"✓ Created {len(events)} events")

async def seed_duty_schedules():
    """Create duty schedules for next 7 days"""
    print("\n📋 Seeding duty schedules...")
    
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
    
    await db.duty_schedules.insert_many(schedules)
    print(f"✓ Created {len(schedules)} duty schedules")

async def seed_users():
    """Create sample users"""
    print("\n👤 Seeding users...")
    
    users = [
        {
            "id": str(uuid.uuid4()),
            "email": "admin@college.edu",
            "name": "Admin User",
            "role": "admin",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "email": "security@college.edu",
            "name": "Security Manager",
            "role": "security",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.users.insert_many(users)
    print(f"✓ Created {len(users)} users")

async def print_summary():
    """Print database summary"""
    print("\n" + "="*60)
    print("📊 DATABASE SUMMARY")
    print("="*60)
    
    vehicles_count = await db.vehicles.count_documents({})
    vehicles_inside = await db.vehicles.count_documents({"status": "inside"})
    vehicles_exited = await db.vehicles.count_documents({"status": "exited"})
    
    spots_count = await db.parking_spots.count_documents({})
    spots_occupied = await db.parking_spots.count_documents({"status": "occupied"})
    spots_available = await db.parking_spots.count_documents({"status": "available"})
    
    staff_count = await db.security_staff.count_documents({})
    events_count = await db.events.count_documents({})
    schedules_count = await db.duty_schedules.count_documents({})
    
    print(f"\n🚗 Vehicles:")
    print(f"   Total: {vehicles_count}")
    print(f"   Currently Inside: {vehicles_inside}")
    print(f"   Exited Today: {vehicles_exited}")
    
    print(f"\n📍 Parking Spots:")
    print(f"   Total: {spots_count}")
    print(f"   Occupied: {spots_occupied}")
    print(f"   Available: {spots_available}")
    print(f"   Occupancy Rate: {round((spots_occupied/spots_count)*100, 1)}%")
    
    print(f"\n👮 Security Staff: {staff_count}")
    print(f"📅 Events: {events_count}")
    print(f"📋 Duty Schedules: {schedules_count}")
    
    print("\n" + "="*60)
    
    # Show sample vehicle entries
    print("\n📋 Sample Vehicle Entries (First 5):")
    print("-" * 60)
    vehicles = await db.vehicles.find({}, {"_id": 0}).limit(5).to_list(5)
    for v in vehicles:
        print(f"Token: {v['token_number']} | {v['license_plate']} | {v['owner_name']} | {v['department']} | Status: {v['status']}")
    
    print("\n" + "="*60)

async def main():
    if 'MONGO_URI' not in os.environ or 'DB_NAME' not in os.environ:
        print("❌ Error: MONGO_URI and DB_NAME must be set in .env file.")
        return
    
    print("\n" + "="*60)
    print("🚀 PARKING LOT MANAGEMENT SYSTEM - DATABASE SEEDING")
    print("="*60)
    
    await clear_all_collections()
    await seed_parking_spots()
    await seed_vehicles()
    await seed_security_staff()
    await seed_events()
    await seed_duty_schedules()
    await seed_users()
    await print_summary()
    
    print("\n✅ Database seeding completed successfully!")
    print("="*60 + "\n")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(main())
