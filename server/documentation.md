# VitalPlasma - Complete Codebase Documentation

## 1. Project Overview

**VitalPlasma** is a full-stack MERN (MongoDB, Express, React, Node.js) application that connects blood/plasma donors with patients and hospitals in real time. It facilitates the critical process of matching blood donors with patients in need of transfusions through a modern, responsive web platform.

### Main Features:
- **Real-time donor-patient matching** based on blood type and location
- **Real-time chat** between donors and patients using Socket.io
- **Blood request management** with urgency levels (low, medium, high, critical)
- **Donor discovery** with filtering and location-based search
- **User authentication** with JWT tokens and password hashing
- **Notification system** for matching alerts, responses, and messages
- **User profiles** for both donors and patients with medical history
- **Donor rating system** and donation tracking
- **Responsive design** with modern UI/UX

---

## 2. Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Pages: Login, Signup, Dashboard, DonorList, Requests    │  │
│  │  Components: Layout, Toast, NotificationPanel, etc.      │  │
│  │  Context: AuthContext (auth state), SocketContext (RT)   │  │
│  │  Services: API (Axios), Hooks (useToast)                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────┬──────────────────────────────────────────────┘
                   │ (HTTP + WebSocket)
                   │
┌──────────────────▼──────────────────────────────────────────────┐
│                    Backend (Express.js)                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Routes: Auth, Users, Requests, Chat, Match, Notify      │  │
│  │  Controllers: Handle business logic                       │  │
│  │  Models: User, Request, Chat, DonationResponse, Notif.   │  │
│  │  Middleware: JWT Auth, Error Handling                     │  │
│  │  Real-time: Socket.io for chat & notifications           │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────┬──────────────────────────────────────────────┘
                   │
┌──────────────────▼──────────────────────────────────────────────┐
│                  Database (MongoDB)                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Collections: Users, Requests, Chats, Notifications      │  │
│  │  Relationships via ObjectId references                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Client-Server Setup:
- **Frontend**: React 18 with React Router v6, running on port 3000
- **Backend**: Node.js with Express, running on port 5000
- **Database**: MongoDB (local or cloud connection string via `.env`)
- **Real-time Communication**: Socket.io for WebSocket connections
- **Authentication**: JWT tokens (7-day expiration)

---

## 3. Frontend Documentation

### 3.1 Pages (8 Pages)

| Page | Route | Purpose | User Role |
|------|-------|---------|-----------|
| **LoginPage** | `/login` | User authentication | Public |
| **SignupPage** | `/signup` | New user registration | Public |
| **Dashboard** | `/dashboard` | Main hub with stats & quick actions | Authenticated |
| **DonorList** | `/donors` | View available donors with filtering | Patient |
| **CreateRequest** | `/create-request` | Create new blood donation request | Patient |
| **RequestsPage** | `/requests` | View & manage requests/responses | Both roles |
| **ChatPage** | `/chat` & `/chat/:userId` | Real-time messaging | Both roles |
| **ProfilePage** | `/profile` | User profile management | Both roles |

#### Page Details:

**LoginPage.js**
- Email and password authentication
- Form validation with error handling
- Redirects to dashboard on successful login
- Link to signup page

**SignupPage.js**
- Registration form with fields: name, email, password, blood type, phone, address, city, state, role
- Password confirmation validation
- Email uniqueness check
- Default role assignment as 'donor'

**Dashboard.js**
- Displays platform statistics: total requests, completed requests, active donors, patients
- Shows success rate percentage
- Quick action buttons based on user role
- Different actions for donors vs patients

**DonorList.js**
- Search and filter donors by blood type and city
- Two view modes: List view and Map view
- Real-time donor location display with custom Leaflet markers
- Donor cards showing: name, rating, blood type, donation history

**CreateRequest.js**
- Form to create new blood donation request
- Fields: blood type, units required, urgency level, hospital details, reason, date needed
- Automatic notifications sent to matching donors in the same city
- Redirect to requests page after creation

**RequestsPage.js**
- For donors: shows all available requests
- For patients: shows their own requests
- Filtering by status, city, blood type
- Donor response management and selection
- Chat initiation with matched donors
- WhatsApp integration for direct contact

**ChatPage.js**
- Real-time messaging between users
- Socket.io integration for live updates
- Typing indicators
- Message read status
- Chat history persistence
- Delete chat functionality
- Sidebar with active chats

**ProfilePage.js**
- View and edit user profile information
- Medical history management
- Donation statistics display
- Profile image upload

### 3.2 Components (4 Components)

| Component | Purpose |
|-----------|---------|
| **Layout** | Main app wrapper with navigation header & sidebar |
| **Toast** | Notification toast system for alerts |
| **NotificationPanel** | Display real-time notifications from Socket.io |
| **DonationResponse** | Display & manage donor responses to requests |

### 3.3 State Management

**AuthContext.js**
```javascript
Provides:
- user: Current authenticated user object
- token: JWT token stored in localStorage
- loading: Authentication state loading flag
- error: Error message from auth operations
- isAuthenticated: Boolean flag

Methods:
- register(userData): Create new user account
- login(email, password): Authenticate user
- logout(): Clear authentication state
- updateProfile(profileData): Update user profile
```

**SocketContext.js**
```javascript
Provides:
- socket: Socket.io connection instance
- onlineUsers: Array of currently online user IDs
- notifications: Real-time notifications
- isConnected: Connection status

Methods:
- sendMessage(data): Emit message via socket
- sendNotification(data): Emit notification
- emitTyping(chatId, receiverId): Send typing indicator
- emitStopTyping(chatId, receiverId): Stop typing indicator
- isUserOnline(userId): Check if user is online
```

### 3.4 Custom Hooks

**useToast()**
```javascript
Toast notification management
- addToast(message, type, duration): Add notification
- removeToast(id): Remove notification
- success(message): Success notification
- error(message): Error notification
- warning(message): Warning notification
- info(message): Info notification
```

### 3.5 Services (API Integration)

**api.js** - Axios configuration with interceptors
```javascript
Base URL: http://localhost:5000/api (configurable)

Exported API modules:
- authAPI: register, login, logout
- userAPI: profile, donors, search, donation tracking
- requestAPI: create, read, update, responses, donor selection
- matchAPI: find matching donors, stats, location-based queries
- chatAPI: create/get chat, messages, mark read, delete
```

---

## 4. Backend Documentation

### 4.1 Express Server Setup

**server.js** (Main Server File)
- Initializes Express with CORS support
- Creates HTTP server for Socket.io
- Connects to MongoDB
- Configures middleware (JSON parsing, URL encoding)
- Sets up 6 route modules
- Health check endpoint: `GET /api/health`
- Socket.io event handlers for real-time communication

### 4.2 Routes (6 Route Modules)

| Route | Base Path | Protected | Purpose |
|-------|-----------|-----------|---------|
| **auth.js** | `/api/auth` | No | Registration, login, logout |
| **users.js** | `/api/users` | Yes | User profiles, donor search |
| **requests.js** | `/api/requests` | Yes | Request CRUD, donor responses |
| **chat.js** | `/api/chat` | Yes | Chat management, messaging |
| **match.js** | `/api/match` | Yes | Donor matching, statistics |
| **notifications.js** | `/api/notifications` | Yes | Notification management |

### 4.3 Controllers (6 Controllers)

#### authController.js
- **register(req, res)**: Create new user with validation
- **login(req, res)**: Authenticate user and return JWT token
- **logout(req, res)**: Clear session (frontend removes token)

#### userController.js
- **getProfile(req, res)**: Retrieve authenticated user's profile
- **updateProfile(req, res)**: Update user information
- **getDonors(params)**: Get all active donors with optional filtering
- **getDonorById(id)**: Get specific donor details
- **getUserById(id)**: Get any user details
- **searchUsers(query)**: Search users by name/email/location
- **updateLastDonationDate()**: Track donor donations

#### requestController.js
- **createRequest()**: Create new blood request (notify matching donors)
- **getAllRequests()**: Get requests with filtering
- **getUserRequests()**: Get patient's requests
- **getRequestById()**: Get request details with responses
- **updateRequest()**: Update request status/notes
- **addDonorResponse()**: Add donor's response to request
- **selectDonor()**: Patient selects a donor (status → in-progress)
- **deleteRequest()**: Remove request

#### chatController.js
- **createOrGetChat()**: Create or retrieve existing chat between users
- **sendMessage()**: Add message to chat
- **getChatMessages()**: Get full chat history
- **getUserChats()**: Get user's active chats
- **markAsRead()**: Mark messages as read
- **deleteChat()**: Delete entire chat

#### matchController.js
- **findMatchingDonors()**: Find donors matching request blood type & location
- **getMatchStats()**: Get platform statistics
- **getNearbyDonors()**: Get donors in specific location
- **getRequestsByLocation()**: Get requests by city/blood type

#### notificationController.js
- **getUserNotifications()**: Get paginated notifications
- **markAsRead()**: Mark single notification as read
- **markAllAsRead()**: Mark all notifications as read
- **deleteNotification()**: Remove notification
- **getUnreadCount()**: Count unread notifications

### 4.4 Models (5 Data Models)

#### User Model
```javascript
Fields:
- fullName: String (required, min 2 chars)
- email: String (required, unique, valid email format)
- password: String (required, min 6 chars, bcryptjs hashed)
- bloodType: Enum (O+, O-, A+, A-, B+, B-, AB+, AB-)
- role: Enum (donor, patient, admin) - default: donor
- phone: String (10-digit validation)
- address: String (required)
- city: String (required)
- state: String (required)
- medicalHistory: String
- lastDonationDate: Date
- totalDonations: Number (default: 0)
- profileImage: String (URL/path)
- isVerified: Boolean (default: false)
- isActive: Boolean (default: true)
- rating: Number (0-5, default: 0)

Methods:
- comparePassword(password): Verify password hash
- toJSON(): Return sanitized user object
```

#### Request Model
```javascript
Fields:
- patientId: ObjectId (ref: User, required)
- bloodType: Enum (required)
- unitsRequired: Number (min: 1)
- urgencyLevel: Enum (low, medium, high, critical)
- hospitalName: String (required)
- hospitalAddress: String
- city: String (required)
- state: String
- reason: String (required - diagnosis/procedure)
- medicalReport: String (file URL)
- requiredDate: Date (required)
- status: Enum (pending, matched, in-progress, completed, cancelled)
- responses: Array of donor responses
  - donorId: ObjectId (ref: User)
  - status: Enum (interested, confirmed, rejected)
  - respondedAt: Date
- selectedDonor: ObjectId (ref: User, default: null)
- notes: String
- createdAt: Date
- updatedAt: Date
```

#### Chat Model
```javascript
Fields:
- participantIds: Array of ObjectIds (ref: User, 2 participants)
- messages: Array of message objects
  - senderId: ObjectId (ref: User)
  - message: String
  - timestamp: Date
  - isRead: Boolean
- lastMessage: String (cached for performance)
- lastMessageTime: Date
- requestId: ObjectId (ref: Request, optional)
- createdAt: Date
- updatedAt: Date

Indexes:
- participantIds: 1 (for quick chat retrieval)
```

#### DonationResponse Model
```javascript
Fields:
- donorId: ObjectId (ref: User, required)
- requestId: ObjectId (ref: Request, required)
- status: Enum (interested, confirmed, completed, rejected, cancelled)
- donationDate: Date
- units: Number (default: 1)
- location: String
- feedback: String
- donorRating: Number (1-5)
- notes: String
- respondedAt: Date
- completedAt: Date
- createdAt: Date
- updatedAt: Date
```

#### Notification Model
```javascript
Fields:
- userId: ObjectId (ref: User, required)
- type: Enum (new_request, donor_response, match_found, message, request_accepted, request_completed)
- title: String (required)
- message: String (required)
- relatedId: ObjectId (ref to Request/Chat/User via refPath)
- relatedModel: Enum (Request, Chat, User)
- isRead: Boolean (default: false)
- createdAt: Date (default: now)
```

### 4.5 Middleware

**auth.js**
```javascript
- auth middleware: Verify JWT token from Authorization header
  - Extract token from "Bearer <token>"
  - Verify with JWT_SECRET
  - Attach decoded user (id, email, role) to req.user
  - Return 401 if invalid/missing

- authorize(...roles) middleware: Check user role
  - Verify user has required role
  - Return 403 if unauthorized
```

### 4.6 Utilities

**helpers.js**
```javascript
- generateToken(userId, email, role): Generate 7-day JWT
- customError(statusCode, message): Create error object
- errorHandler(err, req, res, next): Global error middleware

---

## 5. Deployment Guide (Render + Vercel) — Split-host (recommended)

This section explains how to deploy the backend on Render (recommended for Node + Socket.io) and the frontend on Vercel (recommended for CRA). It also includes a sample GitHub Actions workflow that builds both projects and can optionally trigger deployments.

### 5.1 Overview
- Backend: Deploy `server` as a Web Service (Render). Start command: `npm start` (already in `server/package.json`).
- Frontend: Deploy `client` to Vercel — set build command to `npm run build` and output directory to `build`.

### 5.2 Environment variables (required)
- `MONGODB_URL` — MongoDB connection string (Atlas or other). Example: `mongodb+srv://user:pw@cluster0.mongodb.net/vitalplasma?retryWrites=true&w=majority`
- `JWT_SECRET` — strong secret for JWT signing
- `REFRESH_TOKEN_SECRET` — strong secret for refresh tokens
- `FRONTEND_URL` — frontend base url (e.g. `https://your-app.vercel.app`) — used for CORS/socket origin
- `PORT` — optional (hosting provider usually sets this)

Frontend envs (set in Vercel):
- `REACT_APP_API_URL` — e.g. `https://your-backend.onrender.com/api`
- `REACT_APP_SOCKET_URL` — e.g. `https://your-backend.onrender.com`

### 5.3 Render backend steps (quick)
1. Create an account on Render and connect your GitHub repo.
2. Create a new **Web Service** and select the repo.
3. Set the **Root Directory** to `server`.
4. Build/Start: Render will run `npm install` and run `npm start`.
5. Add environment variables in the Render dashboard (see 5.2).
6. Deploy and test `https://<your-backend>/api/health`.

Socket.io note: `server.js` already reads `process.env.FRONTEND_URL` and uses it for CORS and Socket origins — set `FRONTEND_URL` to your Vercel URL.

### 5.4 Vercel frontend steps (quick)
1. Create a Vercel account and import the same GitHub repo.
2. When prompted, set **Root Directory** to `client`.
3. Build Command: `npm run build` — Output directory: `build`.
4. Add Environment Variables in Vercel (see 5.2 frontend envs).
5. Deploy and verify the site.

### 5.5 Optional: Serve frontend from backend (single-host)
If you prefer a single host, you can build the React app and serve `client/build` from Express. Tell me if you want this and I will add the Express static middleware and a build script.

### 5.6 GitHub Actions — CI workflow (build both)
Add the included workflow `.github/workflows/ci.yml` to build client and server on push. It installs dependencies, builds the client, and (optionally) triggers deployments via Render API or Vercel action when pushing to `main`.

Secrets you may need for automatic deployment:
- `RENDER_API_KEY`, `RENDER_SERVICE_ID` (for Render API deploy trigger)
- `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (for Vercel action)

If you want, I can enable automatic deploy steps in the workflow and set the exact secret names for you to add to GitHub Secrets.

---

End of deployment guide.

### 5.7 Enable automatic deployments (exact secret names & steps)

To enable the optional deploy steps in `.github/workflows/ci.yml`, add the following GitHub repository secrets (Repository → Settings → Secrets → Actions):

- `RENDER_API_KEY` — Render API key (read/write) used to trigger service deploys.
- `RENDER_SERVICE_ID` — The Render service ID for your backend service.
- `VERCEL_TOKEN` — Vercel personal token with `deploy` scope.
- `VERCEL_ORG_ID` — Your Vercel organization ID.
- `VERCEL_PROJECT_ID` — The Vercel project ID for the `client` project.

How to get the IDs / tokens:

- Render API key: In Render dashboard → Account → API Keys → Create Key. Copy the key and add to `RENDER_API_KEY`.
- Render service ID: Use the Render API to list services (replace `<RENDER_API_KEY>`):

```bash
curl -H "Authorization: Bearer <RENDER_API_KEY>" https://api.render.com/v1/services
```

Find your backend service in the output and copy its `id` into `RENDER_SERVICE_ID`.

- Vercel token: Generate via Vercel dashboard → Settings → Tokens → Create.
- Vercel org/project IDs: Use the Vercel CLI or API; with Vercel CLI:

```bash
npm i -g vercel
vercel login
vercel projects ls
```

Copy the `orgId` and `id` fields for your frontend project into `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`.

After adding the secrets, pushing to `main` will run the `deploy` job and trigger the optional Render/Vercel steps in the workflow.

Security notes:
- Keep secrets scoped to the repository or organization and rotate them if exposed.
- For Render, prefer a dedicated deploy-only API key with limited scope if possible.

- asyncHandler(fn): Wrap async routes with catch
- createNotification(): Create notification and emit via Socket.io
```

**validators.js**
```javascript
- validateUserInput(data): Validate email, password, blood type, phone
- Returns: { isValid, errors }
```

### 4.7 Socket.io Events

**Server Events (Emits to Client):**
- `online_users`: List of online user IDs
- `receive_message`: Incoming chat message
- `receive_typing`: Typing indicator from other user
- `receive_stop_typing`: Stop typing indicator
- `receive_notification`: Real-time notification

**Client Events (Receives from Client):**
- `user_online`: User comes online (userId)
- `send_message`: Send chat message (data: senderId, message, receiverId, chatId)
- `typing`: User is typing
- `stop_typing`: User stopped typing
- `notification`: Send notification to user

---

## 5. API Endpoints - Complete Reference

### Authentication Endpoints

```
POST /api/auth/register
Request: { fullName, email, password, confirmPassword, bloodType, phone, address, city, state, role }
Response: { success, token, user, message }

POST /api/auth/login
Request: { email, password }
Response: { success, token, user, message }

POST /api/auth/logout
Response: { success, message }
```

### User Endpoints (All require JWT)

```
GET /api/users/profile
Response: { success, user }

PUT /api/users/profile
Request: { fullName, phone, address, city, state, medicalHistory, profileImage }
Response: { success, user, message }

GET /api/users/donors?bloodType=O+&city=Delhi
Response: { success, donors: [] }

GET /api/users/donors/:id
Response: { success, donor }

GET /api/users/user/:id
Response: { success, user }

GET /api/users/search?query=John&role=donor&city=Mumbai
Response: { success, users: [] }

PUT /api/users/donation-date
Response: { success, user, message }
```

### Request Endpoints (All require JWT)

```
POST /api/requests
Request: { bloodType, unitsRequired, urgencyLevel, hospitalName, hospitalAddress, city, state, reason, requiredDate }
Response: { success, request, message }
Trigger: Notifies matching donors in same city

GET /api/requests?status=pending&city=Delhi&bloodType=O+
Response: { success, requests: [] }

GET /api/requests/user/my-requests
Response: { success, requests: [] }
Filters: Only requests created by current user

GET /api/requests/:id
Response: { success, request }

PUT /api/requests/:id
Request: { status, notes }
Response: { success, request, message }

POST /api/requests/response/add
Request: { requestId, status: 'interested' }
Response: { success, request, message }
Trigger: Notifies patient of new response

POST /api/requests/select-donor
Request: { requestId, donorId }
Response: { success, request, message }
Trigger: Updates response statuses, notifies selected donor

DELETE /api/requests/:id
Response: { success, message }
```

### Chat Endpoints (All require JWT)

```
POST /api/chat/create
Request: { recipientId }
Response: { success, chat }
Note: Returns existing chat if already exists

POST /api/chat/send
Request: { chatId, message }
Response: { success, message }
Trigger: Emits via Socket.io to recipient

GET /api/chat/:chatId
Response: { success, chat }

GET /api/chat/user/chats
Response: { success, chats: [] }

PUT /api/chat/:chatId/read
Response: { success, message }

DELETE /api/chat/:chatId
Response: { success, message }
```

### Match Endpoints (All require JWT)

```
GET /api/match/donors/:requestId
Response: { success, donors: [] }
Returns: 20 matching donors by blood type & city

GET /api/match/stats
Response: { 
  success, 
  stats: { 
    totalRequests, 
    completedRequests, 
    totalDonors, 
    totalPatients, 
    successRate 
  } 
}

GET /api/match/nearby/donors?city=Delhi&bloodType=O+
Response: { success, donors: [] }
Sorted by rating (descending)

GET /api/match/requests/location?city=Delhi&bloodType=O+
Response: { success, requests: [] }
Sorted by urgency level
```

### Notification Endpoints (All require JWT)

```
GET /api/notifications?page=1&limit=20&unreadOnly=false
Response: { success, notifications: [], pagination: {} }

GET /api/notifications/unread-count
Response: { success, unreadCount }

PUT /api/notifications/:id/read
Response: { success, notification }

PUT /api/notifications/mark-all-read
Response: { success, message }

DELETE /api/notifications/:id
Response: { success, message }
```

### Health Check

```
GET /api/health
Response: { status: "✅ VitalPlasma API Running", timestamp }
```

---

## 6. Database Models & Relationships

### Entity Relationship Diagram

```
User (Donors & Patients)
├─ Requests (created by patients)
│  ├─ responses[] → DonationResponses
│  └─ selectedDonor → User (Donor)
├─ DonationResponses (responses from donors)
│  └─ requestId → Request
└─ Chats (conversations between users)
   ├─ participantIds[] → User
   └─ messages[] → message objects with senderId → User

Notifications
├─ userId → User
└─ relatedId → (Request | Chat | User via refPath)
```

### Relationship Summary

| From | To | Type | Description |
|------|----|----|---|
| Request | User | Many-to-One | Patient creates request |
| Request | User | One-to-One | Selects matching donor |
| Request | DonationResponse | One-to-Many | Multiple donors can respond |
| DonationResponse | User | Many-to-One | Donor gives response |
| Chat | User | Many-to-Many | Two participants in chat |
| Chat | Request | One-to-One | Chat linked to request (optional) |
| Notification | User | Many-to-One | User receives notifications |

---

## 7. Installation & Setup

### Prerequisites
- Node.js v14+ and npm
- MongoDB (local or cloud instance)
- Git

### Environment Variables

**Backend (.env)**
```
NODE_ENV=development
PORT=5000
MONGODB_URL=mongodb://localhost:27017/vitalplasma
JWT_SECRET=your-secure-secret-key
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env)**
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### Installation Steps

**1. Backend Setup**
```bash
cd server
npm install
npm run dev  # Starts with nodemon
# OR
npm start    # Production start
```

**2. Frontend Setup**
```bash
cd client
npm install
npm start    # Starts on http://localhost:3000
```

**3. Database Setup**
- MongoDB must be running (local: `mongod` or cloud connection via `.env`)
- Collections created automatically via Mongoose schemas

### Running the Application

```bash
# Terminal 1: Start Backend
cd server
npm run dev

# Terminal 2: Start Frontend
cd client
npm start

# Application runs at:
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

---

## 8. Key Features & Functionality

### 8.1 Authentication & Authorization

**Registration Flow:**
1. User fills signup form with personal, medical, and location details
2. Server validates input (email format, phone, blood type)
3. Checks email uniqueness
4. Hashes password with bcryptjs
5. Creates user document
6. Returns JWT token (7-day expiration)
7. Frontend stores token in localStorage

**Login Flow:**
1. User enters email and password
2. Server finds user by email
3. Compares password hash
4. Returns JWT token on success
5. Frontend stores token, AuthContext updates user state

**JWT Protection:**
- All protected routes check Authorization header
- Token format: `Bearer <token>`
- Decoded token contains: id, email, role
- Invalid/expired tokens return 401

### 8.2 Real-time Chat System

**Chat Creation:**
- Users can start chat with any other user
- System prevents duplicate chats between same participants
- Uses locking mechanism to avoid race conditions
- Chat persists in database for history

**Messaging:**
- Messages stored in chat document
- Timestamp recorded for each message
- Sender details retrieved on fetch
- Read status tracked per message

**Real-time Features (Socket.io):**
- Typing indicators shown to recipient
- Message delivered immediately via WebSocket
- User online/offline status tracked
- Chat updates across multiple tabs/devices

### 8.3 Blood Request Management

**Request Creation:**
1. Patient fills request form with blood details
2. Hospital location and urgency specified
3. System automatically notifies matching donors
  - Filters: same blood type, same city, active donors
  - Limited to 10 donors per request to prevent spam
  - Creates notifications in database
  - Emits Socket.io events if donor online

**Request Matching:**
- Donors see all requests matching their profile
- Can express interest in requests
- Multiple donors can respond to same request
- Patient selects one donor (confirming transaction)

**Status Workflow:**
- `pending` → Request created, no responses yet
- `matched` → At least one donor interested
- `in-progress` → Patient selected a donor
- `completed` → Donation completed
- `cancelled` → Request cancelled

### 8.4 Donor Matching Algorithm

**Matching Criteria:**
1. **Blood Type Match**: Exact blood type match required
2. **Location Match**: Donor and patient in same city
3. **Donor Status**: Must be active and verified
4. **Exclusion**: Patient cannot see their own requests

**Ranking:**
- Results sorted by donor rating
- Shows total donations count
- Filters by location and blood type

### 8.5 Notification System

**Notification Types:**
- `new_request`: New request matching donor's profile
- `donor_response`: Donor responded to patient's request
- `match_found`: Automatic matching alert
- `message`: New chat message received
- `request_accepted`: Donor selected for request
- `request_completed`: Request marked complete

**Features:**
- Paginated notification list
- Mark individual or all as read
- Delete notifications
- Real-time delivery via Socket.io
- Persistent storage in database

### 8.6 User Profiles

**Profile Information:**
- Full name, email, phone, address
- City and state for location-based matching
- Blood type (immutable after signup)
- Medical history notes
- Profile image URL
- Verification status
- User rating (0-5 stars)

**Donor-Specific:**
- Last donation date tracking
- Total donations counter
- Rating based on patient feedback
- Active/inactive status toggle

**Profile Management:**
- Update any information
- View personal statistics
- Track donation history
- Edit medical notes

### 8.7 Search & Filtering

**Donor Search (Patient View):**
- Filter by blood type
- Search by city/location
- Sort by rating
- View map or list
- Real-time search results

**Request Browsing (Donor View):**
- View all available requests
- Filter by status, city, blood type
- Sort by urgency and date
- Search by hospital name
- View request details

**User Search:**
- Full-text search by name/email
- Filter by role and city
- Pagination support
- Limited to 20 results

---

## 9. Technology Stack & Dependencies

### Frontend Dependencies
```json
{
  "react": "^18.2.0",
  "react-router-dom": "^6.15.0",
  "axios": "^1.5.0",
  "socket.io-client": "^4.7.1",
  "react-leaflet": "^4.2.1",
  "leaflet": "^1.9.4"
}
```

### Backend Dependencies
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.3.1",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3",
  "socket.io": "^4.7.1",
  "cors": "^2.8.5",
  "dotenv": "^16.0.3"
}
```

### Development Tools
- **Frontend**: React Scripts, ESLint
- **Backend**: Nodemon (hot-reload)
- **Version Control**: Git

---

## 10. Error Handling & Validation

### Input Validation

**User Registration:**
- Email: Valid format and uniqueness check
- Password: Minimum 6 characters
- Blood type: Must match enum values
- Phone: Exactly 10 digits
- Full name: Minimum 2 characters

**Request Creation:**
- Blood type validation
- Positive integer for units
- Valid urgency level
- Hospital name required
- Reason required
- Future date for required date

**Chat & Messages:**
- Cannot chat with self
- Message not empty
- Chat participants valid

### Error Responses

```javascript
// Format
{
  success: false,
  message: "Error description",
  status: 400  // HTTP status code
}

// Common Error Codes:
400 - Bad Request (validation failed)
401 - Unauthorized (auth failed, invalid token)
403 - Forbidden (insufficient permissions)
404 - Not Found (resource doesn't exist)
500 - Server Error
```

### Error Handling Mechanisms

- **Try-Catch Blocks**: Async handler wraps all controller functions
- **Middleware**: Global error handler catches unhandled errors
- **Validation**: Input validation before database operations
- **Token Verification**: JWT validation on protected routes

---

## 11. Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: 7-day expiration
- **CORS**: Configured for frontend origin only
- **Authorization**: Role-based access control (donor, patient, admin)
- **Data Validation**: Input validation on all endpoints
- **SQL Injection Prevention**: MongoDB with Mongoose schemas
- **XSS Prevention**: React handles escaping
- **Environment Variables**: Secrets stored in `.env` (not in code)

---

## 12. Performance Optimizations

- **Database Indexing**: Chat participantIds indexed for fast queries
- **Chat Deduplication**: Prevents duplicate chats between users
- **Pagination**: Notifications and search results paginated
- **Lazy Loading**: React Router lazy loads pages
- **Socket.io Reconnection**: Auto-reconnect with exponential backoff
- **Donor Limits**: Limited to 10 donors per notification
- **User Deduplication**: Unique chats per participant pair

---

## 13. Future Enhancement Opportunities

- **GPS Integration**: Real map coordinates instead of deterministic generation
- **Payment Integration**: Transaction handling for donations
- **Appointment Scheduling**: Calendar integration for donations
- **Blood Bank Integration**: Sync with hospital blood banks
- **SMS Notifications**: Send alerts via SMS
- **Mobile App**: React Native version
- **Admin Dashboard**: Analytics and system management
- **Video Consultation**: Telemedicine for donor-patient meetings
- **Ratings & Reviews**: Extended feedback system
- **Advanced Matching**: ML-based donor-patient matching

---

This comprehensive documentation provides a complete overview of the VitalPlasma application, covering all architectural, technical, and functional aspects necessary for understanding, maintaining, and extending the codebase.