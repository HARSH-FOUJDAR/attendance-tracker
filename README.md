# Employee Attendance Tracker (MERN)

## Features
- **Employee:** log in, check in, check out, monthly history, late count, total hours
- **Admin:** add / deactivate employees, daily present / late / absent view, monthly CSV export

## You need
- Node.js 22 or newer
- MongoDB: install Community Server locally, or use a free MongoDB Atlas cluster

## Setup
Terminal 1 (backend):

    cd server
    npm install
    cp .env.example .env      # Windows: copy .env.example .env
    # edit .env: MONGO_URI, JWT_SECRET, ADMIN_PASSWORD
    npm run seed              # creates the admin account
    npm run dev

Terminal 2 (frontend):

    cd client
    npm install
    npm run dev

Open http://localhost:5173, log in with ADMIN_EMAIL / ADMIN_PASSWORD, add an employee,
then log out and log in as that employee.

## Settings
- `LATE_AFTER` (in `.env`): check-ins after this time are marked late (default 09:30)
- `TIMEZONE` (in `.env`): default Asia/Kolkata. If you change it, also change `zone` in `client/src/api.js`

## API
| Method | Path | Who |
|---|---|---|
| POST | /api/auth/login | anyone |
| GET | /api/auth/me | logged in |
| POST | /api/attendance/check-in, /check-out | logged in |
| GET | /api/attendance/me?month=YYYY-MM | logged in |
| GET, POST | /api/admin/employees | admin |
| PATCH | /api/admin/employees/:id | admin |
| GET | /api/admin/daily?date=YYYY-MM-DD | admin |
| GET | /api/admin/export?month=YYYY-MM | admin |

## Not included yet
Leave requests, holidays / weekends (everyone not checked in shows as Absent), shifts crossing
midnight, password reset, editing a wrong record. For production, serve over HTTPS and set
`CLIENT_URL` if the frontend is on another origin.
