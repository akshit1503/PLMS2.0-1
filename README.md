# Parking Lot Management System (PLMS)

A comprehensive parking lot management system for college campuses with real-time vehicle tracking, VIP/Examiner event management, security duty scheduling, and analytics.

## 🚀 Features

- **Real-Time Monitoring**: Live vehicle tracking with entry/exit timestamps
- **Event Management**: Schedule VIP/Examiner visits with reserved parking
- **Security Scheduling**: Manage security guard shifts and duty assignments
- **Team Communication**: Security staff directory with contact management
- **Analytics & Reports**: Daily statistics and department-wise usage reports
- **Authentication**: College email login with OTP verification

## 🛠️ Tech Stack

**Backend:**
- FastAPI (Python)
- MongoDB
- Motor (Async MongoDB driver)
- Pydantic for data validation

**Frontend:**
- React 18
- React Router v6
- Tailwind CSS
- Shadcn UI Components
- Framer Motion for animations

## 📋 Prerequisites

Before running this application locally, ensure you have:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **Python** (v3.9 or higher) - [Download](https://www.python.org/)
- **MongoDB** (v5.0 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Yarn** package manager - Install via `npm install -g yarn`

## 🔧 Local Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd parking-lot-management
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Edit .env file with your local MongoDB connection
# MONGO_URL=mongodb://localhost:27017
# DB_NAME=parking_management
# CORS_ORIGINS=http://localhost:3000
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
yarn install

# Create .env file
cp .env.example .env

# Edit .env file
# REACT_APP_BACKEND_URL=http://localhost:8001
```

### 4. Database Setup

```bash
# Make sure MongoDB is running
# On Windows: Start MongoDB service from Services
# On macOS: brew services start mongodb-community
# On Linux: sudo systemctl start mongod

# Seed the database with sample data
cd backend
python seed_data.py
```

### 5. Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
yarn start
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001
- **API Docs**: http://localhost:8001/docs

## 🔐 Login Credentials

For demo purposes, use any email ending with `@college.edu`:
- Email: `admin@college.edu`
- The OTP will be displayed on the screen after clicking "Send OTP"

## 📁 Project Structure

```
parking-lot-management/
├── backend/
│   ├── server.py           # Main FastAPI application
│   ├── seed_data.py        # Database seeding script
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Backend environment variables
├── frontend/
│   ├── src/
│   │   ├── pages/         # React pages (Overview, Events, Schedule, etc.)
│   │   ├── components/    # Reusable UI components
│   │   └── App.jsx        # Main React component
│   ├── package.json       # Node dependencies
│   └── .env              # Frontend environment variables
└── README.md             # This file
```

## 🗄️ Database Collections

The system uses the following MongoDB collections:
- `vehicles` - Vehicle entry/exit records
- `parking_spots` - Parking spot inventory
- `events` - VIP/Examiner visit events
- `security_staff` - Security guard information
- `duty_schedules` - Security shift schedules
- `users` - User accounts
- `otp_codes` - OTP verification codes

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - Send OTP to email
- `POST /api/auth/verify-otp` - Verify OTP and login

### Vehicles
- `GET /api/vehicles` - Get all vehicles
- `POST /api/vehicles` - Register vehicle entry
- `POST /api/vehicles/exit` - Register vehicle exit
- `GET /api/vehicles/stats` - Get vehicle statistics

### Parking Spots
- `GET /api/parking-spots` - Get all parking spots
- `POST /api/parking-spots` - Create parking spot
- `GET /api/parking-spots/stats` - Get occupancy statistics

### Events
- `GET /api/events` - Get all events
- `POST /api/events` - Create new event
- `PUT /api/events/{id}` - Update event status
- `DELETE /api/events/{id}` - Delete event

### Security Staff
- `GET /api/security-staff` - Get all security staff
- `POST /api/security-staff` - Add security staff
- `PUT /api/security-staff/{id}` - Update staff status

### Duty Schedules
- `GET /api/duty-schedules` - Get duty schedules
- `POST /api/duty-schedules` - Create duty schedule

### Reports
- `GET /api/reports/daily` - Get daily report
- `GET /api/reports/department-wise` - Get department-wise report

## 🎨 UI Components

The application uses Shadcn UI components:
- Cards, Buttons, Inputs
- Dialogs, Dropdowns, Selects
- Tables, Badges, Progress bars
- All components are in `frontend/src/components/ui/`

## 🐛 Troubleshooting

### Backend Issues

**MongoDB Connection Error:**
```bash
# Check if MongoDB is running
# Windows: Check Services
# macOS: brew services list
# Linux: sudo systemctl status mongod
```

**Port Already in Use:**
```bash
# Change port in backend startup command
uvicorn server:app --host 0.0.0.0 --port 8002 --reload
# Update REACT_APP_BACKEND_URL in frontend/.env
```

### Frontend Issues

**Dependencies Installation Failed:**
```bash
# Clear cache and reinstall
rm -rf node_modules yarn.lock
yarn install
```

**API Connection Error:**
- Verify backend is running on http://localhost:8001
- Check REACT_APP_BACKEND_URL in frontend/.env
- Ensure CORS is properly configured in backend

## 📝 Environment Variables

### Backend (.env)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=parking_management
CORS_ORIGINS=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

## 🚀 Deployment

For production deployment:

1. **Backend**: Deploy to services like Heroku, Railway, or AWS
2. **Frontend**: Deploy to Vercel, Netlify, or AWS S3
3. **Database**: Use MongoDB Atlas for cloud database
4. Update environment variables with production URLs

## 📄 License

This project is for educational purposes.

## 👥 Contributors

- Your Name - Initial Development

## 🙏 Acknowledgments

- Built with Emergent Agent
- UI Components from Shadcn UI
- Icons from Lucide React
