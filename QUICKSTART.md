# Quick Start Guide - VitalPlasma MERN

## 🚀 Get Started in 5 Minutes

### 1️⃣ Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your MongoDB URL
npm run dev
```

### 2️⃣ Frontend Setup (New Terminal)
```bash
cd frontend
npm install
cp .env.example .env
npm start
```

### 3️⃣ Test the App
- Open http://localhost:3000
- **Sign Up** as a Donor or Patient
- Explore the dashboard and features

---

## 📊 Default Routes After Login

### Donors Can:
- Browse available blood requests
- Respond to patient requests
- Update their profile
- Chat with patients
- View statistics

### Patients Can:
- Create blood requests
- View donation responses
- Select donors
- Chat with donors
- Check request status

---

## 🔑 Key Features

✅ Real-time Messaging  
✅ User Authentication  
✅ Blood Type Matching  
✅ Location-based Search  
✅ Request Management  
✅ Dashboard Statistics  
✅ Profile Management  

---

## 📝 Common Commands

**Backend:**
```bash
npm run dev      # Start with nodemon
npm start        # Production start
```

**Frontend:**
```bash
npm start        # Development server
npm build        # Production build
npm test         # Run tests
```

---

## ⚡ Next Steps

1. **Connect to MongoDB Atlas** - Update MONGODB_URL in backend .env
2. **Add More Feature** - Extend controllers and pages
3. **Deploy** - Use Heroku/Railway for backend, Vercel/Netlify for frontend
4. **Customize UI** - Modify styles.css
5. **Add Testing** - Create test files

---

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Change PORT in .env |
| MongoDB not connecting | Check connection string |
| CORS error | Verify FRONTEND_URL in .env |
| Socket.io not working | Check socket URL configuration |

---

## 📚 Documentation Files

- [Full README.md](README.md) - Complete documentation
- [Backend Setup](backend/.env.example) - Backend configuration
- [Frontend Setup](frontend/.env.example) - Frontend configuration

---

**Everything is set up and ready to go! 🎉**
