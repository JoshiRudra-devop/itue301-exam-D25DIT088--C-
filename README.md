# MediSlot Clinic Appointment Booking System (ITUE301 - Set B)

## 1. Project Setup & Run Instructions

### MongoDB Setup
1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/medislot` (or update `MONGO_URI` in `backend/.env` for MongoDB Atlas).
2. Copy `backend/.env.example` to `backend/.env` and configure `PORT`, `MONGO_URI`, and `JWT_SECRET`.

### Backend (`/backend`)
```bash
cd backend
npm install
npm run seed   # Seeds 4 doctors (1 unavailable) + sample doctor & patient accounts
npm start      # Starts Express server with node server.js on http://localhost:5050
```

### Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev    # Starts Vite dev server on http://localhost:5173
npm run build  # Builds production bundle and outputs chunk sizes
```

---

## 2. Richardson Maturity Model (Task 3)
This API reaches **Level 2** of the Richardson Maturity Model because it models distinct resources (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in responses.

---

## 3. Frontend Bundle Size (Task 2)
> Run `npm run build` in `/frontend` and record the main JS bundle size before and after `React.lazy` for `DoctorPanel`:

| Build | Main JS Bundle Size | `DoctorPanel` Chunk Size |
|---|---|---|
| Before `React.lazy` | *(record from build)* | N/A |
| After `React.lazy` | `174.66 kB` (gzip: `56.79 kB`) | `0.52 kB` (gzip: `0.36 kB`) |

---

## 4. Cache Response-Time Evidence (Task 5b)
> Record 3 `MISS` and 3 `HIT` response times for `GET /api/v1/doctors` in Postman:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | 15 ms | 4 ms |
| 2 | 24 ms | 6 ms |
| 3 | 11 ms | 6 ms |
| **Average** | **16.67 ms** | **5.33 ms** |

**Interpretation:** Cache HITs are significantly faster than MISSes because `node-cache` serves the serialized doctor list directly from in-memory RAM instead of querying MongoDB over the network.

---

## 5. Scaling Analysis (Task 5d)
When running 3 backend instances behind a load balancer, three issues arise with stateful in-process components:
1. **`node-cache`:** Each instance has its own isolated memory, so cache invalidation (`PATCH /doctors/:id`) on one instance leaves stale data on the other two; replace with a shared distributed cache like **Redis**.
2. **In-process `EventEmitter`:** Events emitted on one instance are only heard by listeners on that same instance and are lost if the process crashes; replace with a persistent message broker like **RabbitMQ, BullMQ (Redis), or Kafka**.
3. **Slot-clash check:** Two concurrent requests on different instances can both pass `findOne` before either writes to MongoDB (race condition); enforce a **partial unique index** in MongoDB on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or use transactions). This aligns with **stateless service design**, where all shared state lives in external stores (MongoDB/Redis) rather than process memory.
