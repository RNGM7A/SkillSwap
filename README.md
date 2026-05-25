# SkillSwap

A free peer-to-peer skill exchange platform — teach what you know, learn what you don't, no payments ever.

Users list skills they can teach and skills they want to learn. The platform suggests reciprocal matches (e.g. you teach Guitar, they teach Spanish), they swap, and review each other afterward. Live one-on-one sessions happen inside the app via Whereby video.

## Stack

- **Frontend:** Vite + React 19 + TypeScript + Tailwind CSS v3, TanStack Query, react-router-dom, lucide-react
- **Backend:** Node.js + Express 5, MongoDB (Mongoose), JWT auth (bcryptjs)
- **Video:** Whereby Embedded API (`<whereby-embed>` web component)
- **Database:** MongoDB Atlas (free tier)

## Features

- Email/password auth (JWT)
- Profile with bio, skills to teach, skills to learn, rating, reviews
- Smart matching algorithm — ranks candidates by bidirectional skill overlap + reputation
- Send / accept / decline swap requests
- Real-time-ish chat (REST + 3-second polling) tied to accepted swaps
- One-click 1-on-1 video sessions (Whereby)
- Incoming-call banner — when the other person starts a video session, a pulsing notification appears at the top of your screen
- Reviews + star ratings after a completed swap

## Getting started

### Prerequisites

- Node.js 18+ and npm
- A MongoDB Atlas account (free tier works) — [sign up](https://www.mongodb.com/cloud/atlas/register)
- *(Optional, for video)* A Whereby Embedded API key — [14-day free trial](https://whereby.com/information/embedded/)

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/skillswap.git
cd skillswap

# Backend deps
cd backend && npm install

# Frontend deps
cd ../frontend && npm install
```

### 2. Configure environment

Copy the example env file and fill in your own values:

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and set:

- `JWT_SECRET` — any long random string (generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
- `MONGO_URI` — your Atlas connection string (from Atlas → Connect → Drivers)
- `WHEREBY_API_KEY` — only if you want video calls to work

### 3. Run it

Open two terminals.

**Backend** (port 3000):

```bash
cd backend
npm start
```

You should see:
```
Server running on port 3000
MongoDB Connected
```

**Frontend** (port 5173):

```bash
cd frontend
npm run dev
```

Visit **http://localhost:5173**.

### 4. Test accounts (if seeded)

If the database is seeded with the demo accounts, all of them share the same password `password123`:

- `alice@skillswap.dev` — teaches Guitar & Spanish, wants French & Python
- `bob@skillswap.dev` — teaches French & Python, wants Guitar & Spanish
- `maya@skillswap.dev`, `yusuf@skillswap.dev`, `priya@skillswap.dev`, `tomas@skillswap.dev`, `lena@skillswap.dev`, `adrian@skillswap.dev`, `hana@skillswap.dev`, `noor@skillswap.dev`

Or just register a fresh account at `/register`.

## Project structure

```
.
├── backend/
│   ├── config/db.js              # Mongo connection
│   ├── controllers/              # Route handlers
│   ├── middleware/auth.js        # JWT protect middleware
│   ├── models/                   # Mongoose schemas (User, Match, Message, Review)
│   ├── routes/                   # Express routers
│   ├── server.js                 # Entry point
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/           # Reusable UI + feature components
    │   ├── pages/                # Route pages (Landing, Dashboard, Profile, Messages, Session, …)
    │   ├── lib/                  # api client, query hooks, helpers
    │   └── types.ts
    └── vite.config.ts            # /api/* is proxied to localhost:3000
```

## API overview

| Resource    | Endpoints |
|-------------|-----------|
| Auth        | `POST /api/auth/register`, `POST /api/auth/login` |
| Users       | `GET /api/users`, `GET /api/users/:id`, `GET /api/users/me`, `PUT /api/users/me`, `PUT /api/users/me/skills`, `GET /api/users/matches/suggestions` |
| Matches     | `POST /api/matches/request`, `GET /api/matches`, `PUT /api/matches/:id/respond`, `POST /api/matches/:id/session` |
| Messages    | `GET /api/messages/conversations`, `GET /api/messages/conversations/:matchId`, `POST /api/messages/conversations/:matchId` |
| Reviews     | `POST /api/reviews`, `GET /api/reviews/:userId` |

All endpoints except `POST /api/auth/*`, `GET /api/users`, and `GET /api/users/:id` require a `Authorization: Bearer <token>` header.

## License

MIT
