const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const {
  createOrGetChat,
  sendMessage,
  getChatMessages,
  getUserChats,
  markAsRead,
  deleteChat
} = require('../controllers/chatController');

router.post('/create', auth, createOrGetChat);
router.post('/send', auth, sendMessage);
router.get('/:chatId', auth, getChatMessages);
router.get('/user/chats', auth, getUserChats);
router.put('/:chatId/read', auth, markAsRead);
router.delete('/:chatId', auth, deleteChat);

module.exports = router;
