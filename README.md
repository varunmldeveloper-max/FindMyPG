# FindMyPG

Full-stack MERN app for finding paying guest (PG) stays in Bangalore. Seekers filter by budget, food (North/South), hygiene, and 2/3/4 sharing. PG managers list rooms, photos, vacancies, and food details. Admin approves listings and manages both user types. Locations open in Google Maps.

## Stack

- **Frontend:** React 19, Vite, React Router, Tailwind CSS 4
- **Backend:** Node.js, Express 5
- **Database:** MongoDB + Mongoose
- **Auth:** JWT (seeker, manager, admin)
- **Uploads:** Multer (local `backend/uploads`)
- **Maps:** Google Maps embed + directions links

## Prerequisites

- Node.js 20+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

## Setup

```bash
cd findmypg
npm install
npm run install:all
```

Copy `backend/.env.example` to `backend/.env` if needed, then seed demo users and listings:

```bash
npm run seed
```

## Run

```bash
npm run dev
```

- Web: http://localhost:5173
- API: http://localhost:5000

## Demo accounts

| Role    | Email                 | Password    |
|---------|-----------------------|-------------|
| Admin   | admin@findmypg.com    | Admin@123   |
| Manager | manager@findmypg.com  | Manager@123 |
| Seeker  | seeker@findmypg.com   | Seeker@123  |

New PG listings stay **pending** until an admin approves them. Seeded listings are already approved except the last one.

## Features

- Register as seeker or PG manager
- Search by area, rent range, food type, sharing, gender, hygiene, vacant beds
- PG detail: photos, rooms, food notes, amenities, Google Map + directions
- Seeker: save PGs, send enquiries
- Manager: create/update listings, upload photos, adjust vacant beds, reply inbox
- Admin: stats, approve/reject PGs, remove users
