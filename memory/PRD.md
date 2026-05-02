# Parking Lot Management System (PLMS) - Mobile App

## Overview
Android APK built with Expo React Native that syncs with the same FastAPI + MongoDB backend used by the existing PLMS web app. All data created via the mobile app appears in the web app and vice versa.

## Core Features
- **Auth**: College email + OTP login (demo OTP auto-filled from backend response). JWT-style token persisted via AsyncStorage.
- **Overview dashboard**: Live stats (Vehicles Inside, Occupancy %, Available Spots, Speed Warnings), Parking Zones A/B/C/D with colored progress bars, Recent Entries, Department-wise breakdown.
- **Vehicles**: Register entry with plate/owner/type/department/gate/spot. View all vehicles with filter (all/inside/exited) and search. Register exit.
- **Events**: VIP/Examiner/Guest event scheduling with status filter (all/scheduled/in-progress/completed). Toggle status, delete.
- **Schedule**: Weekly calendar strip + morning/evening/night shift cards pulled from `/duty-schedules` by date.
- **Team**: Security staff directory with search, add member, call & email quick actions via `Linking`.
- **Reports**: Daily flow + department-wise usage with progress bars.
- **Settings**: Profile, preferences, force-sync, logout.

## Tech Stack
- **Frontend**: Expo SDK 54, expo-router (file-based routing), React Native 0.81, TypeScript, @expo/vector-icons, AsyncStorage, react-native-safe-area-context.
- **Backend**: FastAPI + Motor (MongoDB async) - copied from user's GitHub repo `akshit1503/PLMS2.0-1`.
- **Database**: MongoDB (`test_database`), seeded with realistic Indian vehicle data.

## Architecture
```
/app/backend/  - FastAPI server (server.py, seed_data.py)
/app/frontend/app/  - Expo Router routes
  _layout.tsx           Root stack + AuthProvider
  index.tsx             Auth redirect gate
  login.tsx             Email + Send OTP
  otp.tsx               6-digit OTP verify (auto-fills demo OTP)
  (tabs)/               Bottom tab navigation
    index.tsx           Overview/dashboard
    events.tsx          Events list + filters + FAB
    schedule.tsx        Weekly calendar + shift cards
    team.tsx            Staff directory + search + FAB
    more.tsx            Menu (reports, settings, logout)
  add-vehicle.tsx       Vehicle entry form
  add-event.tsx         Event form
  add-staff.tsx         Staff form
  vehicles.tsx          All vehicles list w/ exit
  reports.tsx           Analytics
  settings.tsx          Profile + sync
/app/frontend/src/      Shared modules
  theme.ts              Colors, spacing, typography
  api.ts                REST client
  auth.tsx              AuthContext (AsyncStorage)
  ui.tsx                Card, Button, StatCard, ProgressBar, Badge, Empty
```

## Data Sync
Both the web app and the Expo mobile app hit the same `/api/*` endpoints on the same MongoDB database, so any entry/exit/event/staff added on mobile appears immediately in the web app (and vice versa).

## APK Build
Users should use the **Emergent Publish** button (top-right) to build an Android APK from this project. No EAS CLI required.

## Seeded Credentials
See `/app/memory/test_credentials.md`.
