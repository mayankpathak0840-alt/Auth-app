# WebRTC Authentication Web Application (Express + MongoDB + JWT + Socket.IO)

## Project Abstract
This mini-project implements a secure user authentication system and enables one-to-one WebRTC video calling between authenticated users. The backend is built using Node.js and Express, with MongoDB for data storage. Passwords are hashed using bcrypt, and authentication is handled using JWT tokens. Socket.IO is used as a signaling server to exchange WebRTC offer/answer and ICE candidates for real-time video communication.

## Introduction
Many real-time communication applications require secure user authentication. This project demonstrates an end-to-end implementation combining:
- **User registration and login** using JWT + bcrypt
- **Protected routes** using middleware
- **WebRTC peer-to-peer video calling** using Socket.IO signaling

## Objectives
- Build a beginner-friendly full-stack application.
- Implement secure registration and login.
- Use JWT to protect routes.
- Implement one-to-one WebRTC video calling.
- Use Socket.IO for signaling.

## System Architecture Diagram (Text-based)
```
Browser (User A)                               Browser (User B)
------------------                             ------------------
  register/login pages                           register/login pages
         |                                               |
         v                                               v
   fetch('/api/auth/...')                          fetch('/api/auth/...')
         |                                               |
         v                                               v
+------------------------------+         +------------------------------+
|        Express Backend      |         |        Express Backend      |
| (JWT auth + MVC structure)   |         | (JWT auth + MVC structure)  |
+---------------+--------------+         +--------------+---------------+
                |                                       |
                v                                       v
           MongoDB (Users)                           MongoDB (Users)

For Video Calling (Signaling + WebRTC)
--------------------------------------
User A Browser                          User B Browser
--------------                          --------------
  socket.io (JWT auth)                  socket.io (JWT auth)
        |                                      |
        |  webrtc:offer / answer / ice         |
        v                                      v
+-----------------------------------------------------------+
|                 Socket.IO Signaling Server               |
+-----------------------------------------------------------+
        |                                      |
        v                                      v
   WebRTC PeerConnection (direct P2P media between browsers)
```

## Module Description
### Backend Modules
- **Models**
  - `User` model stores: name, email, passwordHash
- **Controllers**
  - `authController`: register & login
  - `homeController`: returns logged-in user's name
- **Routes**
  - `/api/auth/register`, `/api/auth/login`
  - `/api/home` (protected)
- **Middleware**
  - `authMiddleware`: verifies JWT and sets `req.user`

### Signaling / Real-time Modules
- `backend/src/socket.js`
  - JWT-authenticated Socket.IO
  - Relays WebRTC offer/answer and ICE candidates

### Frontend Modules
- `register.html`, `login.html`, `home.html`
- JS:
  - `static/js/auth.js`: registration/login logic
  - `static/js/home.js`: calls protected `/api/home`
  - `static/js/webrtc.js`: WebRTC camera/mic + peer connection + signaling

## Database Design
### Collection: `users`
Fields:
- `name` (String, required)
- `email` (String, unique, required)
- `passwordHash` (String, required)
- timestamps: createdAt, updatedAt

Passwords are never stored in plain text; they are hashed using **bcrypt**.

## Working Flow
### Registration
1. User fills registration form.
2. Frontend validates inputs.
3. Backend validates and hashes password with bcrypt.
4. User document is stored in MongoDB.

### Login
1. User logs in using email/password.
2. Backend verifies password hash.
3. Backend issues a JWT token (expires in 7 days).
4. Token is stored in browser `localStorage`.

### Video Calling
1. User A opens Home page and enters User B’s MongoDB `_id`.
2. User A starts call.
3. Socket.IO relays WebRTC offer to User B.
4. User B creates answer and sends it back.
5. ICE candidates are exchanged until a direct peer connection is established.
6. Local and remote streams are displayed.

## Testing Procedure
### 1) Registration
- Open `register.html`
- Enter valid values
- Verify MongoDB contains the new user with `passwordHash`

### 2) Login
- Open `login.html`
- Enter correct credentials
- Verify redirect to `home.html`
- Enter wrong password and verify error message

### 3) Protected Route
- Clear token and manually open `home.html`
- Verify redirect to `login.html`

### 4) WebRTC Video Calling
- Open **two** browser tabs/windows:
  - Tab 1 logged in as User A
  - Tab 2 logged in as User B
- Use each other’s `_id` in the Target User ID field.
- Click **Start Call** and verify:
  - Local video shows immediately
  - Remote video appears after signaling

## Future Scope
- Add user-friendly “User list / search” instead of entering MongoDB `_id` manually.
- Add call termination signaling (properly notify peer on End Call).
- Support multiple devices per user.
- Add STUN/TURN configuration for better NAT traversal.
- Add UI for connection states and better error reporting.

## Conclusion
This project successfully demonstrates secure authentication and real-time one-to-one WebRTC video calling with a beginner-friendly full-stack architecture using Express, MongoDB, JWT, bcrypt, and Socket.IO.

---

## Running the Project (Quick Start)
### Prerequisites
- Node.js installed
- MongoDB installed and running

### Step-by-step Instructions
1. **Installing Node.js**
   - Download Node.js LTS from: https://nodejs.org/
   - Install using the installer.
   - Verify:
     ```bash
     node -v
     npm -v
     ```

2. **Setting up MongoDB**
   - Install MongoDB Community Server.
   - Start MongoDB service.
   - Verify connection:
     - Default URI used: `mongodb://127.0.0.1:27017/webrtc_auth_db`

3. **Installing dependencies**
   - Open terminal in:
     `e:/web tech/webrtc-auth-app/backend`
   - Run:
     ```bash
     npm install
     ```

4. **Environment variables**
   - Create `.env` file in:
     `e:/web tech/webrtc-auth-app/backend`
   - Copy from `.env.example` and update values.

5. **Running the backend server**
   ```bash
   npm start
   ```
   Backend runs on: `http://localhost:5000`

6. **Running the frontend**
   - Open in browser:
     - `http://localhost:5000/register.html`
     - `http://localhost:5000/login.html`
     - `http://localhost:5000/home.html`

7. **Testing login, registration, and WebRTC calling**
   - Register two users
   - Copy MongoDB `_id` for user B
   - Login as user A and enter user B’s `_id`
   - Open user B in another tab and start/end calls as needed

