# Waste Wise – Smart Waste Governance System
**CAP463 Capstone Project**

A full-stack web platform that digitizes municipal waste management by connecting Citizens, Waste Workers, Green Champions, and Municipality Admins.

---

## Tech Stack
- **Frontend**: React.js + Vite
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (local)
- **Auth**: JWT + bcrypt

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (running locally on port 27017)

### 1. Start Backend
```bash
cd backend
npm install
npm run dev
# Server runs on http://localhost:5000
```

### 2. Start Frontend
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:5173
```

---

## User Roles & Accounts

| Role | Dashboard | Key Features |
|------|-----------|-------------|
| 🧑 Citizen | `/citizen` | Training, Report, Schedule, Rewards |
| 🚛 Waste Worker | `/worker` | Routes, Update Collection, Report |
| 🟢 Green Champion | `/champion` | Inspect, Area Status |
| 🏛️ Admin | `/admin` | Users, Complaints, Routes, Analytics |

> **To create an Admin account**: Register normally, then in MongoDB change `role` to `"admin"`.

---

## API Endpoints

| Group | Prefix | Auth Required |
|-------|--------|--------------|
| Auth | `/api/auth` | No |
| Citizen | `/api/citizen` | Yes (citizen) |
| Worker | `/api/worker` | Yes (worker) |
| Champion | `/api/champion` | Yes (champion) |
| Admin | `/api/admin` | Yes (admin) |
| Facilities | `/api/facilities` | GET: No, POST: admin |

---

## Project Structure
```
smart-waste-system/
├── backend/
│   ├── config/db.js
│   ├── models/          # User, Complaint, Collection, Training, Violation, Facility
│   ├── controllers/     # authController, citizenController, workerController...
│   ├── routes/          # authRoutes, citizenRoutes, workerRoutes...
│   ├── middleware/      # auth.js, upload.js
│   ├── uploads/         # Complaint/inspection photos
│   └── server.js
└── frontend/
    └── src/
        ├── context/AuthContext.jsx
        ├── services/api.js
        ├── components/  # Sidebar, PrivateRoute
        └── pages/
            ├── public/  # Home, Login, Register
            ├── citizen/ # Dashboard, Training, ReportWaste, Schedule, Rewards, Facilities
            ├── worker/  # WorkerDashboard, ReportHousehold
            ├── champion/# ChampionDashboard
            └── admin/   # AdminDashboard
```

---

## Database Collections
- **Users** – All 4 roles with reward points
- **Complaints** – Dumping reports with photo + GPS
- **Collections** – Garbage pickup routes with per-stop status
- **Trainings** – Quiz results + certificate IDs
- **Violations** – Non-segregation violations with fines
- **Facilities** – Recycling centers with GPS coordinates

---

## Future Scope
- AI waste prediction (ML model)
- IoT smart dustbin integration
- Mobile application (React Native)
- Blockchain waste tracking

---

*Developed as CAP463 Capstone Project*
