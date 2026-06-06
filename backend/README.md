# WebRTC Authentication Backend (Express + MongoDB + JWT + Socket.IO)

## Project Overview
This backend powers:
- User registration & login (JWT + bcrypt hashing)
- Protected route access (JWT middleware)
- One-to-one WebRTC video calling via Socket.IO signaling

It follows an MVC-style organization:
- **Models**: Mongoose schemas
- **Controllers**: route handlers (business logic)
- **Routes**: URL-to-controller mapping
- **Middleware**: JWT auth + centralized error handling

## Features
- User registration (`POST /api/auth/register`)
- User login (`POST /api/auth/login`)
- JWT-protected home endpoint (`GET /api/home`)
- Socket.IO signaling for WebRTC:
  - `call:connect`
  - `webrtc:offer`
  - `webrtc:answer`
  - `webrtc:ice-candidate`
- Health check (`GET /api/health`)

## Folder Structure
```text
backend/
├─ package.json
├─ .env.example
├─ public/
│  └─ (frontend static pages + assets)
└─ src/
   ├─ server.js                # Express bootstrap
   ├─ socket.js                # Socket.IO signaling server
   ├─ models/
   │  └─ User.js              # Mongoose user schema
   ├─ controllers/
   │  ├─ authController.js    # register/login
   │  ├─ homeController.js    # protected home
   │  └─ healthController.js  # health endpoint
   ├─ routes/
   │  ├─ authRoutes.js        # /api/auth/*
   │  ├─ homeRoutes.js        # /api/home
   │  ├─ healthRoutes.js      # /api/health
   │  └─ webrtcDocsRoutes.js  # optional docs routes
   └─ middleware/
      ├─ authMiddleware.js   # JWT verification
      └─ errorMiddleware.js  # centralized errors
```

## Technologies Used
- **Node.js / Express.js**
- **MongoDB** via **Mongoose**
- **JWT** (`jsonwebtoken`)
- **bcrypt** (password hashing)
- **Socket.IO** (signaling)
- **WebRTC** (peer-to-peer media)

## Installation Steps
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables:
   - Copy `.env.example` → `.env`
3. Start the server:
   - Development:
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm run start
     ```

## API Routes
### Authentication
- `POST /api/auth/register`
  - Body: `{ name, email, password, confirmPassword }`
  - Hashes password with bcrypt and saves user in MongoDB.
- `POST /api/auth/login`
  - Body: `{ email, password }`
  - Verifies bcrypt hash and returns a signed JWT.

### Protected
- `GET /api/home`
  - Requires: `Authorization: Bearer <token>`
  - Returns current user data.

### Health
- `GET /api/health`
  - Returns `{ status: 'ok' }`.

## WebRTC Working (Signaling Flow)
WebRTC media is exchanged directly between browsers (P2P). The backend’s role is to **signal** session negotiation.

1. Client authenticates Socket.IO with JWT.
2. Caller emits:
   - `call:connect` with `{ toUserId, roomId }`
3. Signaling messages relayed through Socket.IO:
   - Caller → Callee: `webrtc:offer`
   - Callee → Caller: `webrtc:answer`
   - Both directions: `webrtc:ice-candidate`
4. Frontend uses these messages to configure `RTCPeerConnection` and attach:
   - Local media stream to `localVideo`
   - Remote media stream to `remoteVideo`

---
## Notes
- Two authenticated browser tabs/windows are required for a one-to-one call.
- For academic/demo simplicity, the signaling uses a simple in-memory `userId -> socketId` mapping.

