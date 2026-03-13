# MongoDB Database Import/Export Guide

## Exporting Current Database

If you want to export your current database to share or backup:

### Export All Collections:
```bash
# Export entire database
mongodump --db parking_management --out ./backup

# Export to JSON format
mongoexport --db parking_management --collection vehicles --out vehicles.json --jsonArray
mongoexport --db parking_management --collection parking_spots --out parking_spots.json --jsonArray
mongoexport --db parking_management --collection events --out events.json --jsonArray
mongoexport --db parking_management --collection security_staff --out security_staff.json --jsonArray
mongoexport --db parking_management --collection duty_schedules --out duty_schedules.json --jsonArray
```

## Importing Database

### Method 1: Using Python Seed Script (Recommended)
```bash
cd backend
python seed_data.py
```

This will:
- Clear existing data
- Create 256 parking spots
- Add 50 vehicles (30 inside, 20 exited)
- Add 8 security staff members
- Create 4 VIP/Examiner events
- Generate 56 duty schedules for next 7 days

### Method 2: Using MongoDB Import
```bash
# Import from JSON files
mongoimport --db parking_management --collection vehicles --file vehicles.json --jsonArray
mongoimport --db parking_management --collection parking_spots --file parking_spots.json --jsonArray
mongoimport --db parking_management --collection events --file events.json --jsonArray
mongoimport --db parking_management --collection security_staff --file security_staff.json --jsonArray
mongoimport --db parking_management --collection duty_schedules --file duty_schedules.json --jsonArray
```

### Method 3: Using MongoDB Compass (GUI)
1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. Select database `parking_management`
4. For each collection:
   - Click "ADD DATA" → "Import File"
   - Select JSON file
   - Click "Import"

## Database Structure

### Collections:

1. **vehicles** - Vehicle entry/exit records
   - Fields: id, license_plate, vehicle_type, department, owner_name, entry_time, exit_time, status, speed, parking_spot, token_number, phone, entry_gate

2. **parking_spots** - Parking spot inventory
   - Fields: id, spot_number, department, status, vehicle_id, zone

3. **events** - VIP/Examiner visit events
   - Fields: id, title, visitor_type, visitor_name, department, event_date, event_time, reserved_spots, status, assigned_security, notes, vehicle_number, contact_number

4. **security_staff** - Security guard information
   - Fields: id, name, employee_id, phone, email, shift, department_assigned, status

5. **duty_schedules** - Security shift schedules
   - Fields: id, staff_id, staff_name, date, shift, start_time, end_time, department, status

6. **users** - User accounts
   - Fields: id, email, name, role, created_at

7. **otp_codes** - OTP verification codes (temporary)
   - Fields: email, otp, created_at

## Sample Data Overview

### Vehicle Numbers (Indian Registration Format):
- Delhi: DL-01-AB-1234, DL-02-CD-5678, etc.
- Uttarakhand: UK-07-AA-1111, UK-07-BB-2222, etc.
- Karnataka: KA-01-MN-1234, KA-53-BN-2345, etc.
- Uttar Pradesh: UP-14-AB-1234, UP-16-CD-5678, etc.
- Haryana: HR-26-AB-1234, HR-51-CD-5678, etc.
- Punjab: PB-01-AB-1234, PB-02-CD-5678, etc.
- And more from different states

### Names (Diverse Indian Names):
- Male: Rahul Sharma, Amit Kumar, Rajesh Singh, Suresh Patel, Deepak Verma, etc.
- Female: Priya Sharma, Anjali Kumar, Neha Singh, Pooja Patel, Kavita Verma, etc.

### Departments:
- CSE (Computer Science)
- ECE (Electronics)
- ME (Mechanical)
- Civil
- EE (Electrical)
- Faculty
- Admin
- Visitor

### Token Numbers:
- 4-digit random numbers (1000-9999)
- Unique for each vehicle entry

## Resetting Database

To completely reset and reseed:

```bash
# Method 1: Using Python script
cd backend
python seed_data.py

# Method 2: Using MongoDB shell
mongosh
use parking_management
db.dropDatabase()
exit
# Then run seed_data.py
```

## Verifying Data

Check if data is loaded correctly:

```bash
# Using MongoDB shell
mongosh
use parking_management

# Count documents
db.vehicles.countDocuments()          # Should return 50
db.parking_spots.countDocuments()     # Should return 256
db.security_staff.countDocuments()    # Should return 8
db.events.countDocuments()            # Should return 4

# View sample data
db.vehicles.find().limit(5).pretty()
db.events.find().pretty()

exit
```

## Customizing Data

To customize the seed data:

1. Edit `backend/seed_data.py`
2. Modify these sections:
   - `VEHICLE_NUMBERS` - Add/change vehicle registration numbers
   - `NAMES` - Add/change person names
   - `DEPARTMENTS` - Add/change departments
   - Number of vehicles, spots, staff, etc.

3. Run the script:
```bash
cd backend
python seed_data.py
```

## Troubleshooting

### Issue: "Connection refused"
**Solution:** Make sure MongoDB is running
```bash
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
# Windows: Start MongoDB service from Services
```

### Issue: "Database not found"
**Solution:** The database will be created automatically when you run seed_data.py

### Issue: "Duplicate key error"
**Solution:** Clear the database first
```bash
mongosh
use parking_management
db.dropDatabase()
exit
```

Then run seed_data.py again.

## Production Considerations

For production deployment:

1. **Use MongoDB Atlas** (Cloud Database)
   - Sign up at https://www.mongodb.com/cloud/atlas
   - Create a free cluster
   - Get connection string
   - Update MONGO_URL in .env

2. **Backup Strategy**
   - Schedule regular backups using mongodump
   - Store backups in cloud storage (S3, Google Cloud Storage)

3. **Security**
   - Enable authentication
   - Use strong passwords
   - Restrict IP access
   - Use SSL/TLS connections

4. **Indexing**
   - Create indexes on frequently queried fields:
   ```javascript
   db.vehicles.createIndex({ "license_plate": 1 })
   db.vehicles.createIndex({ "status": 1 })
   db.vehicles.createIndex({ "entry_time": -1 })
   db.parking_spots.createIndex({ "status": 1 })
   db.events.createIndex({ "event_date": 1 })
   ```

## Additional Resources

- MongoDB Documentation: https://docs.mongodb.com/
- MongoDB Compass (GUI): https://www.mongodb.com/products/compass
- MongoDB Atlas (Cloud): https://www.mongodb.com/cloud/atlas
- Python Motor Driver: https://motor.readthedocs.io/
