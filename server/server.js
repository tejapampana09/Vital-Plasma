const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const requestRoutes = require('./routes/requests');
const matchRoutes = require('./routes/match');
const chatRoutes = require('./routes/chat');
const notificationRoutes = require('./routes/notifications');
const { errorHandler } = require('./utils/helpers');
const User = require('./models/User');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  },
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URL || "mongodb://tejapampana:teja@ac-q1pnrp9-shard-00-00.dagbdaf.mongodb.net:27017,ac-q1pnrp9-shard-00-01.dagbdaf.mongodb.net:27017,ac-q1pnrp9-shard-00-02.dagbdaf.mongodb.net:27017/?ssl=true&replicaSet=atlas-1085jx-shard-0&authSource=admin&appName=Clustert", { dbName: "vitalplasma" })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: '✅ VitalPlasma API Running', timestamp: new Date() });
});

// Serve frontend static files in production (single-host deployment)
const clientBuildPath = path.join(__dirname, '..', 'client', 'build');
if (process.env.NODE_ENV === 'production' && require('fs').existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

// Socket.io Connection
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('👤 User connected:', socket.id);

  socket.on('user_online', (userId) => {
    onlineUsers.set(userId, socket.id);
    console.log('🟢 User online:', userId);
    io.emit('online_users', Array.from(onlineUsers.keys()));
  });

  socket.on('send_message', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receive_message', {
        senderId: data.senderId,
        message: data.message,
        timestamp: new Date(),
        chatId: data.chatId
      });
      console.log('💬 Message sent from', data.senderId, 'to', data.receiverId, 'chat', data.chatId);
    }
  });

  socket.on('typing', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receive_typing', {
        senderId: data.senderId,
        chatId: data.chatId
      });
    }
  });

  socket.on('stop_typing', (data) => {
    const receiverSocketId = onlineUsers.get(data.receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receive_stop_typing', {
        senderId: data.senderId,
        chatId: data.chatId
      });
    }
  });

  socket.on('notification', (data) => {
    const userSocketId = onlineUsers.get(data.userId);
    if (userSocketId) {
      io.to(userSocketId).emit('receive_notification', data);
    }
  });

  socket.on('disconnect', async () => {
    for (let [userId, socketId] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        console.log('🔴 User offline:', userId);
        io.emit('online_users', Array.from(onlineUsers.keys()));
        try {
          await User.findByIdAndUpdate(userId, { lastSeen: new Date() });
        } catch (err) {
          console.error('Error updating lastSeen:', err);
        }
        break;
      }
    }
  });
});

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

module.exports = { io, onlineUsers };
