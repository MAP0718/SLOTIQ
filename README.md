# SlotIQ
<p>Live Demo: https://slotiq-mu.vercel.app/</p>
**A full-stack meeting room booking system — built to solve one real problem: let people see which rooms are free and book them without ever double-booking.**

SlotIQ is a complete web application where employees can browse meeting rooms, search availability for a specific date and time, book a room in real time, and manage their bookings — while admins manage the room inventory and oversee all active bookings. It was built end-to-end, from database design through backend logic to a fully responsive frontend, with a deliberate focus on getting the core booking logic genuinely correct rather than just visually working.

---

## What It Does

<p>A user can register, log in, and immediately see every meeting room along with its live status — available or busy, right now. They can search by picking a date and a start/end time slot, and instantly see which rooms are free for that exact window. Booking a room is a single click, and the system guarantees no two people can ever book the same room for overlapping times, even if they click at nearly the same instant.</p>

<p>Every user has a "My Bookings" page showing their booking history, sorted with the most recent first, where they can cancel any upcoming booking with one click. Admins get a separate panel to view every registered user, see every active booking across the whole system, and add or remove rooms from the inventory — with built-in protection that stops a room from being deleted while it still has active bookings.</p>

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) + React Router |
| State Management | React Context API |
| HTTP Client | Axios |
| Backend | Node.js + Express |
| Database | MySQL |
| Authentication | JWT + httpOnly cookies |
| Password Security | bcrypt |
| Styling | Custom CSS design system (no UI framework) |

---

## Architecture

<p>The app follows a standard three-tier structure: a React single-page frontend talks to an Express REST API over HTTP, and the API is the only thing that ever talks to the MySQL database directly. The frontend never touches the database, and it never decides who a user is either — that identity check happens exclusively on the backend, on every single request.</p>

```
┌─────────────────┐        HTTPS / REST         ┌──────────────────┐        SQL         ┌──────────────┐
│                 │  ───────────────────────►   │                  │  ───────────────►  │              │
│  React Frontend │                             │  Express Backend │                    │    MySQL     │
│    (Vite, SPA)  │  ◄───────────────────────   │   (Node.js API)  │  ◄───────────────  │   Database   │
│                 │        JSON responses       │                  │      rows/results  │              │
└─────────────────┘                             └──────────────────┘                    └──────────────┘
        │                                                  │
        │  httpOnly cookie (JWT)                           │  verifyToken / verifyAdmin
        │  automatically attached                          │  middleware on every
        │  on every request                                │  protected route
        ▼                                                  ▼
   No token read/write                              Identity derived only
   ever happens in JS                                from the verified JWT,
   (XSS-safe by design)                              never from the request body
```

### Database schema

```
┌───────────────┐        ┌─────────────────────┐        ┌───────────────┐
│     users     │        │       bookings      │        │     rooms     │
├───────────────┤        ├─────────────────────┤        ├───────────────┤
│ user_id  PK   │───┐    │ booking_id      PK  │     ┌──│ room_id   PK  │
│ user_name     │   └───►│ user_id         FK  │     │  │ room_name     │
│ email  UNIQUE │        │ room_id         FK  │ ◄───┘  │ capacity      │
│ pwd (hashed)  │        │ start_time          │        │ description   │
│ role          │        │ end_time            │        │ location      │
└───────────────┘        │ status              │        └───────────────┘
                         └─────────────────────┘
```

<p>Availability is never stored as a fixed field on a room — a room can be busy from 2 to 3pm and free again from 3 to 4pm on the same day, so a single static status column could never represent that correctly. Instead, every booking lives in its own row with its own time range, and a room's live availability is always <i>computed</i> on the fly by checking for overlapping bookings, never read from a stored flag.</p>

---

## How Booking Conflict Detection Works

<p>This is the core of the whole project. When a booking request comes in for a room and a time range, the backend checks whether any existing confirmed booking for that same room overlaps the requested range, using a single condition:</p>

```sql
start_time < requestedEnd  AND  end_time > requestedStart
```

<p>If any existing row matches this condition, a genuine time overlap exists and the new booking is rejected with a clear conflict response. If nothing matches, the booking is created. This check runs a second time, immediately before the booking is actually saved — not just when a user searches for availability — specifically to close the gap where two people could search at the same time, both see a room as free, and both try to book it moments apart. The second check is what actually guarantees no double-booking can happen.</p>

---

## Key Features

<p><b>Authentication</b> — Registration and login with bcrypt-hashed passwords and a JWT stored in an httpOnly cookie, so the token is never exposed to or readable by JavaScript running in the browser.</p>

<p><b>Live room browsing</b> — See every room's real-time status, or filter by a specific date and time slot to see exactly what's free for that window.</p>

<p><b>Reliable booking</b> — Book a room in one click, with the system actively preventing any overlapping double-booking, even under near-simultaneous requests.</p>

<p><b>My Bookings</b> — A personal, sorted history of every booking, with one-click cancellation for anything still upcoming.</p>

<p><b>Room schedule preview</b> — See a room's upcoming confirmed bookings before deciding when to book it.</p>

<p><b>Admin panel</b> — Role-gated access to view all users, view every active booking across the system, and manage the room inventory, with deletion safely blocked for any room that still has active bookings.</p>

<p><b>Fully responsive</b> — Built to work cleanly from a full desktop screen down to a single-column mobile layout.</p>

---

## Project Structure

```
slotiq/
├── backend/
│   ├── server.js          # Express app entry point
│   ├── db.js               # MySQL connection
│   ├── auth.js              # Register / login / logout / profile
│   ├── rooms.js              # Public room browsing & search
│   ├── bookings.js           # Booking creation, cancellation, history
│   ├── admin.js               # Role-gated admin operations
│   └── middleware/auth.js      # JWT verification & admin role check
│
└── frontend/
    └── src/
        ├── pages/           # Login, Register, Rooms, Bookings, Admin
        ├── components/       # Navbar, RoomCard, BookingItem, ScheduleModal
        ├── context/            # Global auth state (React Context)
        └── api/                 # Centralized Axios configuration
```

---

## Why This Project

<p>SlotIQ was built to go beyond a typical CRUD app. Every layer of it forces a real decision to be made and defended: how to design a relational schema where availability genuinely depends on time rather than a fixed flag, how to write backend logic that correctly handles boundary conditions in a time-overlap query, how to secure authentication properly with hashed passwords and signed tokens instead of trusting anything the client sends, and how to structure a growing React frontend so it stays understandable as more pages get added. It was built one working, tested piece at a time — schema first, then backend logic, then security, then the interface — rather than starting with the UI and hoping the logic underneath would hold up.</p>
