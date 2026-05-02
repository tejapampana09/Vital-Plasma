const jwt = require('jsonwebtoken');
const Notification = require('../models/Notification');

const generateToken = (userId, email, role) => {
  return jwt.sign(
    { id: userId, email, role },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret-key',
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '30d' }
  );
};

const customError = (statusCode, message) => {
  const error = new Error(message);
  error.status = statusCode;
  return error;
};

const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  console.error(`[${new Date().toISOString()}] Error:`, message);
  
  res.status(status).json({
    success: false,
    status,
    message
  });
};

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Create and send notification
const createNotification = async (userId, type, title, message, relatedId = null, relatedModel = null) => {
  try {
    const notification = new Notification({
      userId,
      type,
      title,
      message,
      relatedId,
      relatedModel
    });

    await notification.save();

    // Emit to socket if user is online
    const { io, onlineUsers } = require('../server');
    const userSocketId = onlineUsers.get(userId.toString());
    if (userSocketId) {
      io.to(userSocketId).emit('receive_notification', {
        _id: notification._id,
        type,
        title,
        message,
        relatedId,
        relatedModel,
        createdAt: notification.createdAt,
        isRead: false
      });
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
  }
};

module.exports = {
  generateToken,
  generateRefreshToken,
  customError,
  errorHandler,
  asyncHandler,
  createNotification
};
