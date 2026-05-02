# PLMS Mobile App (Android APK)

A Parking Lot Management System (PLMS) Android mobile app built with Expo React Native. Syncs with the same FastAPI + MongoDB backend used by the PLMS web app.

## Stack
- **Mobile:** Expo SDK 54, expo-router, React Native 0.81, TypeScript
- **Backend:** FastAPI + Motor (async MongoDB)
- **Database:** MongoDB

## Local Setup

### 1. Backend
```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # edit values
python seed_data.py    # optional: seed demo data
uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 2. Mobile App
```bash
cd frontend
yarn install
cp .env.example .env   # set EXPO_PUBLIC_BACKEND_URL to your backend
npx expo start
```

Open with Expo Go on your phone (scan the QR) or press `a` for Android emulator.

### 3. Build Android APK
Use **EAS Build** (or Emergent's Publish button):
```bash
npm install -g eas-cli
eas build -p android --profile preview
```

## Login
Demo OTP login. Use any `@college.edu` email — the OTP is returned in the login response message (and auto-filled on the mobile OTP screen).

## Project Structure
```
backend/
  server.py           FastAPI app with /api routes
  seed_data.py        Sample data seeder
  requirements.txt
frontend/
  app/                expo-router file-based routes
    _layout.tsx       Root stack + AuthProvider
    index.tsx         Auth redirect
    login.tsx         Email + Send OTP
    otp.tsx           6-digit OTP verification
    (tabs)/           Bottom tabs: Overview, Events, Schedule, Team, More
    add-vehicle.tsx
    add-event.tsx
    add-staff.tsx
    vehicles.tsx
    reports.tsx
    settings.tsx
  src/
    theme.ts          Color palette, spacing, typography
    api.ts            REST client (fetch to EXPO_PUBLIC_BACKEND_URL)
    auth.tsx          Auth context (AsyncStorage)
    ui.tsx            Card, Button, StatCard, ProgressBar, Badge, Empty
  app.json            Expo config (package com.emergent.plms)
  package.json
```

## Features
- Real-time dashboard (vehicles inside, occupancy %, available spots, speed warnings)
- Parking zones A/B/C/D with colored progress bars
- Vehicle entry & exit registration (with parking spot assignment)
- VIP / Examiner event scheduling with status filters
- Weekly duty-schedule view with Morning / Evening / Night shift cards
- Security staff directory (search, call, email)
- Analytics & department-wise reports
- Persistent session via AsyncStorage
- Dark theme matching web dashboard (`#0A0B0E` / `#2563EB`)

## License
Educational use.
