# MediSlot — Clinic Appointment Booking System

**Course:** ITUE301 — Advanced Web Development Frameworks (Set B)  
**Student:** Rudra Joshi Hiteshbhai (`D25DIT088`) — Batch C  

MediSlot is a full-stack clinic appointment booking system built with the MERN stack (MongoDB, Express.js, React with Vite, and Node.js). Patients can register, log in, browse available doctors, book in-person or video consultations with automatic fee calculation, filter and cancel appointments, while doctors can manage availability and update appointment statuses sequentially.

---

## 1. Technologies Used

- **Frontend:** React 18, Vite 5, React Router DOM 6, Fetch API, CSS3
- **Backend:** Node.js, Express.js 4, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`
- **Database:** MongoDB with Mongoose 8 ODM
- **Caching & Async Events:** `node-cache` (in-memory caching with 60s TTL), Node.js `EventEmitter`

---

## 2. Project Folder Structure

```text
itue301-exam-D25DIT088-C/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointments.js
│   │   ├── auth.js
│   │   └── doctors.js
│   ├── scripts/
│   │   └── seed.js
│   ├── utils/
│   │   └── cache.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## 3. Setup & Execution Instructions

### MongoDB Setup
1. Start a local MongoDB service (e.g., `mongod` on `mongodb://127.0.0.1:27017/medislot`) or create a MongoDB Atlas cluster and copy its connection string.
2. Ensure the database name in `MONGO_URI` is `medislot`.

### Environment Variable Configuration
Copy the example files and fill in your local values (never commit `.env` files):

- **`backend/.env`** (from `backend/.env.example`):
  ```env
  PORT=5050
  MONGO_URI=mongodb://127.0.0.1:27017/medislot
  JWT_SECRET=your_super_secret_jwt_key_change_me
  ```
- **`frontend/.env`** (from `frontend/.env.example`):
  ```env
  VITE_API_URL=http://localhost:5050/api/v1
  ```

### Backend Installation & Execution (`/backend`)
```bash
cd backend
npm install
npm run seed   # Seeds 4 doctors (including 1 unavailable) + sample patient & doctor accounts
npm start      # Starts Express server on http://localhost:5050 (or npm run dev with nodemon)
```

### Frontend Installation & Execution (`/frontend`)
```bash
cd frontend
npm install
npm run dev    # Starts Vite development server on http://localhost:5173
npm run build  # Builds production bundle into frontend/dist/ and prints chunk sizes
```

---

## 4. REST API Endpoints

Base URL: `/api/v1`

| # | Method | Endpoint | Access | Description |
|---|---|---|---|---|
| 1 | `POST` | `/api/v1/auth/register` | Public | Register a new patient account (hashes password with `bcrypt`, returns JWT) |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticate user and return signed JWT token |
| 3 | `GET` | `/api/v1/doctors` | Public | Fetch all doctors (cached for 60s; sets `X-Cache: MISS` or `HIT`) |
| 4 | `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle doctor `isAvailable` status and invalidate `doctors:all` cache |
| 5 | `POST` | `/api/v1/appointments` | Patient | Validate & book appointment, prevent slot clash, compute fee, emit reminder event |
| 6 | `GET` | `/api/v1/appointments/my` | Patient | Fetch logged-in patient's appointments sorted by date descending |
| 7 | `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel an appointment if owned by the requester and status is `booked` |
| 8 | `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status forward-only (`booked -> checked-in -> in-consultation -> completed`) |

---

## 5. Richardson Maturity Model (Task 3)

This API achieves **Level 2** of the Richardson Maturity Model because it separates distinct domain resources (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and applies proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia control links.

---

## 6. Frontend Bundle Size Comparison (Task 2)

Measured from `npm run build` (`vite build`) in `frontend/`:

| Build Configuration | Main JS Bundle (`index-*.js`) | `DoctorPanel` Chunk | Total Modules |
|---|---|---|---|
| **Before `React.lazy`** (eager import) | `173.88 kB` (gzip: `56.36 kB`) | N/A (bundled in main) | 42 modules |
| **After `React.lazy`** (code-split) | `174.66 kB` (gzip: `56.79 kB`) | `0.52 kB` (gzip: `0.35 kB`) | 43 modules |

*Observation:* Introducing `React.lazy` extracts `DoctorPanel` into its own separate production chunk (`dist/assets/DoctorPanel-KTWmIUdl.js`, `0.52 kB`) so patients never download doctor-panel code unless they visit `/doctor`. The tiny increase (`0.78 kB`) in the main entry chunk comes from Vite's dynamic-import preload helper added once code-splitting is enabled.

---

## 7. Cache Response-Time Evidence & Interpretation (Task 5b)

Measured in Postman for `GET /api/v1/doctors` (`stdTTL: 60` seconds in `node-cache`):

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 15 ms | 4 ms |
| 2 | 24 ms | 6 ms |
| 3 | 11 ms | 6 ms |
| **Average** | **16.67 ms** | **5.33 ms** |

**Interpretation:** Cache `HIT` responses are roughly **3.1x faster** (`5.33 ms` average vs `16.67 ms` average) because `node-cache` returns the already-fetched doctor list directly from in-process RAM, avoiding a MongoDB query round-trip and Mongoose document hydration.

---

## 8. Scaling & Stateless Architecture Analysis (Task 5d)

If 3 MediSlot backend instances run behind a load balancer, three in-process mechanisms break and must be externalized to keep services **stateless**:

1. **Distributed Caching (`node-cache` → Redis):** In-memory `node-cache` is isolated per Node process. When `PATCH /api/v1/doctors/:id` invalidates the cache on Instance 1, Instances 2 and 3 continue serving stale doctor availability for up to 60 seconds. Replacing `node-cache` with a shared **Redis** cache ensures every instance reads and invalidates the same cache key.
2. **Distributed Event Processing (`EventEmitter` → Message Queue):** Node's `EventEmitter` only notifies listeners in the same process and loses pending `setTimeout` reminders if an instance crashes or restarts. Moving background reminders to a persistent message broker such as **BullMQ (Redis), RabbitMQ, or Kafka** guarantees reliable, decoupled, at-least-once delivery across instances.
3. **Concurrent Booking Race Conditions (App-level check → Database Constraint):** Two simultaneous `POST /api/v1/appointments` requests hitting different backend instances can both pass `Appointment.findOne(...)` before either inserts, resulting in double booking. Enforcing a **MongoDB partial unique compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or MongoDB multi-document transactions) guarantees atomicity at the database layer.
4. **Stateless Service Design:** Because authentication already uses signed **JWT** tokens (no server-side session store), moving cache to Redis, jobs to a queue, and slot uniqueness to MongoDB makes every Express instance completely stateless and horizontally scalable.
