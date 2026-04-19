const Chat = require('../models/Chat');
const Message = require('../models/Chat');
const { asyncHandler, createNotification } = require('../utils/helpers');

const pendingCreations = new Map();

// Create or get chat
const createOrGetChat = asyncHandler(async (req, res) => {
  const { recipientId } = req.body;
  const userId = req.user.id;

  if (recipientId === userId) {
    return res.status(400).json({ success: false, message: 'Cannot chat with yourself' });
  }

  const participants = [userId, recipientId].sort();
  const lockKey = `${participants[0]}_${participants[1]}`;

  while (pendingCreations.has(lockKey)) {
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  pendingCreations.set(lockKey, true);

  try {
    let chat = await Chat.findOne({
      participantIds: { $all: [userId, recipientId] }
    }).populate('participantIds', 'fullName email phone profileImage');

    if (!chat) {
      chat = new Chat({
        participantIds: [userId, recipientId],
        messages: []
      });
      await chat.save();
      await chat.populate('participantIds', 'fullName email phone profileImage');
    }

    res.status(200).json({ success: true, chat });
  } finally {
    pendingCreations.delete(lockKey);
  }
});

// Send message
const sendMessage = asyncHandler(async (req, res) => {
  const { chatId, message } = req.body;
  const userId = req.user.id;

  const chat = await Chat.findById(chatId);
  if (!chat) {
    return res.status(404).json({ success: false, message: 'Chat not found' });
  }

  if (!chat.participantIds.includes(userId)) {
    return res.status(403).json({ success: false, message: 'Not authorized to send message' });
  }

  const newMessage = {
    senderId: userId,
    message,
    timestamp: new Date(),
    isRead: false
  };

  chat.messages.push(newMessage);
  chat.lastMessage = message;
  chat.lastMessageTime = new Date();

  await chat.save();

  // Notify the other participant
  const receiverId = chat.participantIds.find(id => id.toString() !== userId);
  await createNotification(
    receiverId,
    'message',
    'New Message',
    `You have a new message from ${req.user.fullName || 'someone'}`,
    chat._id,
    'Chat'
  );

  res.status(200).json({ success: true, message: newMessage });
});

// Get chat messages
const getChatMessages = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const userId = req.user.id;

  const chat = await Chat.findById(chatId)
    .populate('messages.senderId', 'fullName profileImage')
    .populate('participantIds', 'fullName email phone profileImage');

  if (!chat) {
    return res.status(404).json({ success: false, message: 'Chat not found' });
  }

  if (!chat.participantIds.some(p => p._id.toString() === userId)) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.status(200).json({ success: true, chat });
});

// Get user chats
const getUserChats = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const chats = await Chat.find({ participantIds: userId })
    .populate('participantIds', 'fullName email phone profileImage')
    .sort({ lastMessageTime: -1 });

  const uniqueChatsMap = new Map();
  const uniqueChats = [];
  
  chats.forEach(chat => {
    const otherParticipant = chat.participantIds.find(p => p._id.toString() !== userId);
    if (!otherParticipant) return;
    const otherId = otherParticipant._id.toString();
    
    if (!uniqueChatsMap.has(otherId)) {
      uniqueChatsMap.set(otherId, true);
      uniqueChats.push(chat);
    }
  });

  res.status(200).json({ success: true, chats: uniqueChats });
});

// Mark messages as read
const markAsRead = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const userId = req.user.id;

  const chat = await Chat.findByIdAndUpdate(
    chatId,
    { $set: { 'messages.$[elem].isRead': true } },
    { arrayFilters: [{ 'elem.senderId': { $ne: userId } }], new: true }
  );

  res.status(200).json({ success: true, message: 'Messages marked as read' });
});

// Delete chat
const deleteChat = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const userId = req.user.id;

  const chat = await Chat.findById(chatId);
  if (!chat || !chat.participantIds.includes(userId)) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  await Chat.findByIdAndDelete(chatId);

  res.status(200).json({ success: true, message: 'Chat deleted' });
});

module.exports = {
  createOrGetChat,
  sendMessage,
  getChatMessages,
  getUserChats,
  markAsRead,
  deleteChat
};
