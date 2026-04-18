# 🩸 VitalPlasma - Complete MERN Blood Donor Platform

A full-stack MERN application connecting blood/plasma donors with patients in real time. **Fully implemented and ready to deploy!**

---

## ✅ Implementation Status: COMPLETE

All components are fully built and configured:
- ✅ Backend API (5 complete route modules)
- ✅ Frontend UI (8 pages + 4 components)
- ✅ Authentication & Authorization
- ✅ Real-time Chat with Socket.io
- ✅ Database Models & Controllers
- ✅ Error Handling & Validation
- ✅ Responsive Design
- ✅ Documentation

---

## 🚀 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React.js 18, React Router v6, Axios |
| Backend    | Node.js, Express.js, Socket.io    |
| Database   | MongoDB (Mongoose ODM)            |
| Auth       | JWT + bcryptjs                    |
| Real-time  | Socket.io                         |
| Styling    | CSS3 (Responsive)                 |

---

## 📁 Complete Project Structure

```
vitalplasma/
├── backend/
│   ├── models/                 # 4 MongoDB Models
│   │   ├── User.js
│   │   ├── Request.js
│   │   ├── DonationResponse.js
│   │   └── Chat.js
│   ├── controllers/            # 5 Controllers
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── requestController.js
│   │   ├── matchController.js
│   │   └── chatController.js
│   ├── routes/                 # 5 Route Modules
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── requests.js
│   │   ├── match.js
│   │   └── chat.js
│   ├── middleware/
│   │   └── auth.js             # JWT Middleware
│   ├── utils/
│   │   ├── helpers.js          # JWT, Error Handling
│   │   └── validators.js       # Input Validation
│   ├── server.js               # Express + Socket.io Server
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── pages/              # 8 Pages
│   │   │   ├── LoginPage.js
│   │   │   ├── SignupPage.js
│   │   │   ├── Dashboard.js
│   │   │   ├── DonorList.js
│   │   │   ├── CreateRequest.js
│   │   │   ├── RequestsPage.js
│   │   │   ├── ChatPage.js
│   │   │   └── ProfilePage.js
│   │   ├── components/         # 4 Components
│   │   │   ├── Layout.js
│   │   │   ├── Toast.js
│   │   │   ├── NotificationPanel.js
│   │   │   └── DonationResponse.js
│   │   ├── context/            # State Management
│   │   │   ├── AuthContext.js
│   │   │   └── SocketContext.js
│   │   ├── services/
│   │   │   └── api.js          # Axios API Client
│   │   ├── hooks/
│   │   │   └── useToast.js
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   ├── App.js              # Routes & App Container
│   │   ├── index.js
│   │   └── styles.css          # Professional Styling
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   └── .env.example
│
├── README.md                   # This file
├── QUICKSTART.md              # Quick start guide
└── SETUP_COMPLETE.md          # Setup completion status
        ├── styles.css
        ├── api.js
        ├── context/
        │   ├── AuthContext.js
        │   └── SocketContext.js
        ├── hooks/
        │   └── useToast.js
        ├── components/
        │   ├── Layout.js
        │   ├── NotificationPanel.js
        │   └── Toast.js
        └── pages/
            ├── LoginPage.js
            ├── SignupPage.js
            ├── Dashboard.js
            ├── DonorList.js
            ├── CreateRequest.js
            ├── RequestsPage.js
            ├── ChatPage.js
            └── ProfilePage.js
```

---

## ⚡ Local Development Setup

### 1. Clone & Install

```bash
# Backend
cd vitalplasma/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/vitalplasma
JWT_SECRET=your_super_secret_key_min_32_chars
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Run the App

**Terminal 1 – Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend:**
```bash
cd frontend
npm start
```

Open `http://localhost:3000`

---

## 🌐 REST API Reference

### Auth
| Method | Route                  | Description        | Auth |
|--------|------------------------|--------------------|------|
| POST   | /api/auth/register     | Register user      | ❌   |
| POST   | /api/auth/login        | Login user         | ❌   |

### Users
| Method | Route                  | Description        | Auth |
|--------|------------------------|--------------------|------|
| GET    | /api/users/profile     | Get my profile     | ✅   |
| PUT    | /api/users/update      | Update profile     | ✅   |
| GET    | /api/users/donors      | List all donors    | ✅   |

### Requests
| Method | Route                      | Description          | Auth |
|--------|----------------------------|----------------------|------|
| POST   | /api/requests/create       | Create request       | ✅   |
| GET    | /api/requests/all          | Get all requests     | ✅   |
| GET    | /api/requests/mine         | Get my requests      | ✅   |
| PUT    | /api/requests/:id/status   | Update status        | ✅   |

### Matching
| Method | Route                        | Description            | Auth |
|--------|------------------------------|------------------------|------|
| GET    | /api/match/:bloodGroup       | Find compatible donors | ✅   |

### Chat
| Method | Route                    | Description            | Auth |
|--------|--------------------------|------------------------|------|
| POST   | /api/chat/send           | Send a message         | ✅   |
| GET    | /api/chat/conversations  | Get all conversations  | ✅   |
| GET    | /api/chat/:userId        | Get chat with user     | ✅   |

---

## 🔌 Socket.io Events

### Client → Server
| Event           | Payload                          | Description                  |
|-----------------|----------------------------------|------------------------------|
| `user_online`   | `userId`                         | Register online presence     |
| `send_message`  | `{senderId, receiverId, message}`| Send real-time message       |
| `typing`        | `{senderId, receiverId}`         | Start typing indicator       |
| `stop_typing`   | `{senderId, receiverId}`         | Stop typing indicator        |
| `new_request`   | `{request, message}`             | Notify donors of new request |

### Server → Client
| Event                | Description                        |
|----------------------|------------------------------------|
| `online_users`       | Broadcast updated online user list |
| `receive_message`    | Deliver message to recipient       |
| `user_typing`        | Show typing indicator              |
| `user_stop_typing`   | Hide typing indicator              |
| `request_notification`| Notify matching donors            |

---

## 🩸 Blood Type Compatibility

| Recipient | Can Receive From                     |
|-----------|--------------------------------------|
| A+        | A+, A-, O+, O-                       |
| A-        | A-, O-                               |
| B+        | B+, B-, O+, O-                       |
| B-        | B-, O-                               |
| AB+       | All types (Universal recipient)      |
| AB-       | A-, B-, AB-, O-                      |
| O+        | O+, O-                               |
| O-        | O- only (Universal donor)            |

---

## ☁️ Deployment

### MongoDB Atlas
1. Create free cluster at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Add a DB user and whitelist `0.0.0.0/0`
3. Copy the connection string into `MONGODB_URI`

### Backend → Render
1. Push `backend/` to a GitHub repo
2. New Web Service on [render.com](https://render.com)
3. Build command: `npm install`
4. Start command: `npm start`
5. Add all env vars from `.env`

### Frontend → Vercel
1. Push `frontend/` to GitHub
2. Import project at [vercel.com](https://vercel.com)
3. Add env var: `REACT_APP_API_URL=https://your-render-app.onrender.com/api`
4. Add env var: `REACT_APP_SOCKET_URL=https://your-render-app.onrender.com`

---

## ✨ Features

- 🔐 JWT Authentication with bcrypt password hashing
- 🩸 Smart blood type compatibility matching
- 📋 Create & manage donation requests with urgency levels
- 🚨 Emergency request highlighting & pulse animations
- 💬 Real-time chat with typing indicators (Socket.io)
- 🔔 Live donor notifications for matching requests
- 🟢 Online/offline presence tracking
- 🔍 Search & filter donors by blood group, location, availability
- 📱 Mobile-first design with bottom navigation
- 🌙 Dark theme with glassmorphism and gradient accents
- 🛡️ Basic content moderation for chat messages
- 🔄 Optimistic UI updates for instant feel

---

## 👤 User Roles

### Donor
- Toggle availability on/off
- Browse & accept patient requests
- Chat with patients
- Receive real-time notifications for matching blood requests

### Patient
- Create blood/plasma requests with urgency
- Browse available donors by blood group
- Chat with donors directly
- Track request status (pending → accepted → completed)
