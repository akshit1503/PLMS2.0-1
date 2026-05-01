# Local Development Setup Guide

## Quick Start Commands

### Step 1: Install Prerequisites

**Install Node.js (v16+):**
- Windows/Mac: Download from https://nodejs.org/
- Linux: `sudo apt install nodejs npm` or `brew install node`

**Install Python (v3.9+):**
- Windows/Mac: Download from https://python.org/
- Linux: `sudo apt install python3 python3-pip`

**Install MongoDB:**
- Windows: Download from https://www.mongodb.com/try/download/community
- Mac: `brew install mongodb-community`
- Linux: `sudo apt install mongodb`

**Install Yarn:**
```bash
npm install -g yarn
```

### Step 2: Clone and Setup

```bash
# Clone your repository
git clone <your-github-repo-url>
cd parking-lot-management

# Backend Setup
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Create environment file
cp .env.example .env

# Edit .env file (use any text editor)
# Set MONGO_URL=mongodb://localhost:27017
# Set DB_NAME=parking_management
# Set CORS_ORIGINS=http://localhost:3000

# Go back to root
cd ..

# Frontend Setup
cd frontend
yarn install

# Create environment file
cp .env.example .env

# Edit .env file
# Set REACT_APP_BACKEND_URL=http://localhost:8001

cd ..
```

### Step 3: Start MongoDB

**Windows:**
- Open Services (Win + R, type `services.msc`)
- Find "MongoDB Server" and click Start

**Mac:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod  # Auto-start on boot
```

**Verify MongoDB is running:**
```bash
# Should connect without errors
mongosh
# Type 'exit' to quit
```

### Step 4: Seed Database

```bash
cd backend
python seed_data.py
```

You should see:
```
🚀 Starting database seeding...
✓ Created 120 parking spots
✓ Created 6 security staff members
✓ Created 35 sample vehicles
✓ Created 3 sample events
✓ Created 42 duty schedules
✅ Database seeding completed successfully!
```

### Step 5: Run the Application

**Open 2 Terminal Windows:**

**Terminal 1 - Backend:**
```bash
cd backend

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Start backend server
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

You should see:
```
INFO:     Uvicorn running on http://0.0.0.0:8001
INFO:     Application startup complete.
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

Browser will automatically open at http://localhost:3000

### Step 6: Login and Test

1. **Login Page:**
   - Email: `admin@college.edu` (or any email ending with @college.edu)
   - Click "Send OTP"
   - Copy the OTP shown on screen (e.g., "123456")
   - Paste OTP and click "Verify & Login"

2. **Test Features:**
   - **Overview**: See 20 vehicles inside, parking stats
   - **Events**: View 3 pre-loaded VIP/Examiner events
   - **Schedule**: See weekly security duty schedules
   - **Team**: View 6 security guards
   - **Reports**: Check daily statistics

## Common Issues and Solutions

### Issue 1: MongoDB Connection Failed

**Error:** `pymongo.errors.ServerSelectionTimeoutError`

**Solution:**
```bash
# Check if MongoDB is running
# Windows: Check Services
# Mac: brew services list
# Linux: sudo systemctl status mongod

# If not running, start it
# Windows: Start from Services
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod
```

### Issue 2: Port 8001 Already in Use

**Error:** `Address already in use`

**Solution:**
```bash
# Option 1: Kill the process using port 8001
# Windows:
netstat -ano | findstr :8001
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:8001 | xargs kill -9

# Option 2: Use different port
uvicorn server:app --host 0.0.0.0 --port 8002 --reload
# Then update frontend/.env: REACT_APP_BACKEND_URL=http://localhost:8002
```

### Issue 3: Frontend Won't Start

**Error:** `yarn: command not found`

**Solution:**
```bash
npm install -g yarn
```

**Error:** `Module not found`

**Solution:**
```bash
cd frontend
rm -rf node_modules yarn.lock
yarn install
```

### Issue 4: CORS Error in Browser

**Error:** `Access to fetch at 'http://localhost:8001' has been blocked by CORS`

**Solution:**
- Check backend/.env has `CORS_ORIGINS=http://localhost:3000`
- Restart backend server after changing .env

### Issue 5: Python Virtual Environment Issues

**Error:** `venv\Scripts\activate : cannot be loaded`

**Solution (Windows PowerShell):**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**Alternative (Use Command Prompt instead):**
```cmd
venv\Scripts\activate.bat
```

## Verifying Installation

### Check Backend API:
```bash
# In browser or curl
curl http://localhost:8001/api/
# Should return: {"message":"Parking Lot Management System API"}

# Check API documentation
# Open: http://localhost:8001/docs
```

### Check Frontend:
- Open http://localhost:3000
- Should see login page with car icon and "Parking Lot Management" title

### Check Database:
```bash
mongosh
use parking_management
db.vehicles.countDocuments()  # Should return 35
db.parking_spots.countDocuments()  # Should return 120
exit
```

## Development Workflow

### Making Changes:

**Backend Changes:**
- Edit files in `backend/`
- Server auto-reloads (--reload flag)
- Check terminal for errors

**Frontend Changes:**
- Edit files in `frontend/src/`
- Browser auto-refreshes
- Check browser console for errors

### Adding New Features:

1. **Backend API:**
   - Add route in `backend/server.py`
   - Test at http://localhost:8001/docs

2. **Frontend Page:**
   - Create component in `frontend/src/pages/`
   - Add route in `frontend/src/App.jsx`
   - Add navigation in `frontend/src/components/Sidebar.jsx`

## Stopping the Application

**Stop Backend:**
- Press `Ctrl + C` in backend terminal

**Stop Frontend:**
- Press `Ctrl + C` in frontend terminal

**Stop MongoDB:**
```bash
# Mac:
brew services stop mongodb-community

# Linux:
sudo systemctl stop mongod

# Windows: Stop from Services
```

## Next Steps

1. **Customize Data:**
   - Edit `backend/seed_data.py` to add your own sample data
   - Run `python seed_data.py` again

2. **Add Features:**
   - Refer to API documentation at http://localhost:8001/docs
   - Check existing components in `frontend/src/components/`

3. **Deploy:**
   - See README.md for deployment instructions

## Need Help?

- Check API docs: http://localhost:8001/docs
- Check browser console: F12 → Console tab
- Check backend logs: Terminal running uvicorn
- Check MongoDB: `mongosh` → `use parking_management` → `db.vehicles.find()`

## File Structure Reference

```
parking-lot-management/
├── backend/
│   ├── server.py              # Main API file
│   ├── seed_data.py           # Database seeding
│   ├── requirements.txt       # Python packages
│   ├── .env                   # Environment config (create from .env.example)
│   └── .env.example          # Template for .env
├── frontend/
│   ├── src/
│   │   ├── pages/            # All pages (Overview, Events, etc.)
│   │   ├── components/       # Reusable components
│   │   ├── App.jsx           # Main app component
│   │   └── index.js          # Entry point
│   ├── package.json          # Node packages
│   ├── .env                  # Environment config (create from .env.example)
│   └── .env.example         # Template for .env
└── README.md                 # Main documentation
```
