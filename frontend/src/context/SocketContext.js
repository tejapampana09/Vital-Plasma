import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const { user, token } = useAuth();

  useEffect(() => {
    if (user && token) {
      const newSocket = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000', {
        auth: { token },
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      newSocket.on('connect', () => {
        console.log('✅ Socket connected');
        newSocket.emit('user_online', user._id);
      });

      newSocket.on('online_users', (users) => {
        setOnlineUsers(users);
      });

      newSocket.on('receive_notification', (notification) => {
        // Add to notifications if not already present
        setNotifications(prev => {
          const exists = prev.find(n => n._id === notification._id);
          if (!exists) {
            return [notification, ...prev];
          }
          return prev;
        });
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Socket disconnected');
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user, token]);

  const sendMessage = useCallback((data) => {
    if (socket) {
      socket.emit('send_message', data);
    }
  }, [socket]);

  const sendNotification = useCallback((data) => {
    if (socket) {
      socket.emit('notification', data);
    }
  }, [socket]);

  const emitTyping = useCallback((chatId, receiverId) => {
    if (socket && user?._id) {
      socket.emit('typing', { chatId, receiverId, senderId: user._id });
    }
  }, [socket, user?._id]);

  const emitStopTyping = useCallback((chatId, receiverId) => {
    if (socket && user?._id) {
      socket.emit('stop_typing', { chatId, receiverId, senderId: user._id });
    }
  }, [socket, user?._id]);

  const isUserOnline = useCallback((userId) => {
    return onlineUsers.includes(userId);
  }, [onlineUsers]);

  const value = {
    socket,
    onlineUsers,
    notifications,
    sendMessage,
    sendNotification,
    emitTyping,
    emitStopTyping,
    isUserOnline,
    isConnected: socket?.connected || false
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};
