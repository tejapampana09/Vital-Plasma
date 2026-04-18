import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { chatAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../hooks/useToast';

const ChatPage = () => {
  const { user } = useAuth();
  const { socket, sendMessage, emitTyping, emitStopTyping, isUserOnline } = useSocket();
  const { success, error: showError } = useToast();
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [participantTyping, setParticipantTyping] = useState(false);
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const typingTimeoutRef = useRef(null);

  const recipientId = params.userId || new URLSearchParams(location.search).get('donor');

  const getOtherParticipantId = (chat) => {
    return chat.participantIds?.find(p => String(p._id) !== String(user._id))?._id;
  };

  const createAndSelectChat = useCallback(async (targetId) => {
    if (!targetId || targetId === user?._id) return;

    try {
      const { data } = await chatAPI.createOrGetChat({ recipientId: targetId });
      const newChat = data.chat;
      setSelectedChat(newChat);
      setChats(prev => {
        const exists = prev.some(chat => String(chat._id) === String(newChat._id));
        if (exists) return prev.map(chat => String(chat._id) === String(newChat._id) ? newChat : chat);
        return [newChat, ...prev];
      });
      if (!params.userId) {
        navigate(`/chat/${targetId}`, { replace: true });
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to open chat');
    }
  }, [navigate, params.userId, showError, user?._id]);

  const loadChat = useCallback(async (chat) => {
    try {
      const { data } = await chatAPI.getChatMessages(chat._id);
      setSelectedChat(data.chat);
    } catch (err) {
      showError('Failed to load chat');
    }
  }, [showError]);

  const handleSelectChat = (chat) => {
    const otherId = getOtherParticipantId(chat);
    setSelectedChat(chat);
    loadChat(chat);
    if (otherId) {
      navigate(`/chat/${otherId}`);
    }
  };

  const handleDeleteChat = async () => {
    if (!selectedChat) return;
    try {
      await chatAPI.deleteChat(selectedChat._id);
      setChats(prev => prev.filter(chat => String(chat._id) !== String(selectedChat._id)));
      setSelectedChat(null);
      success('Chat history deleted');
      navigate('/chat');
    } catch (err) {
      showError('Failed to delete chat');
    }
  };

  const otherParticipantId = getOtherParticipantId(selectedChat || {});

  const fetchChats = useCallback(async () => {
    try {
      const { data } = await chatAPI.getUserChats();
      setChats(data.chats);
      setLoading(false);
    } catch (err) {
      showError('Failed to fetch chats');
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  useEffect(() => {
    if (recipientId) {
      createAndSelectChat(recipientId);
    }
  }, [recipientId, createAndSelectChat]);

  useEffect(() => {
    if (!socket) return;
    const handleIncoming = async (data) => {
      if (!data || !data.chatId) return;

      if (selectedChat?._id === data.chatId) {
        setSelectedChat(prev => ({
          ...prev,
          messages: [...(prev?.messages || []), {
            senderId: data.senderId,
            message: data.message,
            timestamp: data.timestamp,
            isRead: false
          }]
        }));
      }

      setChats(prev => {
        const exists = prev.some(chat => chat._id === data.chatId);
        if (exists) {
          return prev.map(chat => chat._id === data.chatId ? {
            ...chat,
            lastMessage: data.message,
            lastMessageTime: data.timestamp
          } : chat);
        }
        return prev;
      });
    };

    const handleTyping = (data) => {
      if (selectedChat?._id === data.chatId) {
        setParticipantTyping(true);
      }
    };

    const handleStopTyping = (data) => {
      if (selectedChat?._id === data.chatId) {
        setParticipantTyping(false);
      }
    };

    socket.on('receive_message', handleIncoming);
    socket.on('receive_typing', handleTyping);
    socket.on('receive_stop_typing', handleStopTyping);

    return () => {
      socket.off('receive_message', handleIncoming);
      socket.off('receive_typing', handleTyping);
      socket.off('receive_stop_typing', handleStopTyping);
    };
  }, [socket, selectedChat]);

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      showError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude, longitude } = position.coords;
      const locationMessage = `📍 Location: https://maps.google.com/?q=${latitude},${longitude}`;

      if (!selectedChat) return;
      try {
        await chatAPI.sendMessage({ chatId: selectedChat._id, message: locationMessage });
        sendMessage({ senderId: user._id, receiverId: otherParticipantId, message: locationMessage, chatId: selectedChat._id });
        setSelectedChat(prev => ({
          ...prev,
          messages: [...(prev?.messages || []), {
            senderId: user._id,
            message: locationMessage,
            timestamp: new Date().toISOString(),
            isRead: true
          }]
        }));
        setChats(prev => prev.map(chat => chat._id === selectedChat._id ? {
          ...chat,
          lastMessage: locationMessage,
          lastMessageTime: new Date().toISOString()
        } : chat));
      } catch (err) {
        showError('Failed to share location');
      }
    }, () => {
      showError('Unable to access location');
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !selectedChat) return;

    const text = message.trim();
    const newMessage = {
      senderId: user._id,
      message: text,
      timestamp: new Date().toISOString(),
      isRead: true
    };

    try {
      await chatAPI.sendMessage({ chatId: selectedChat._id, message: text });
      setMessage('');
      emitStopTyping(selectedChat._id, otherParticipantId);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

      setSelectedChat(prev => prev && prev._id === selectedChat._id ? ({
        ...prev,
        messages: [...(prev.messages || []), newMessage]
      }) : prev);

      setChats(prev => prev.map(chat => String(chat._id) === String(selectedChat._id) ? ({
        ...chat,
        lastMessage: text,
        lastMessageTime: new Date().toISOString()
      }) : chat));

      if (otherParticipantId) {
        sendMessage({ senderId: user._id, receiverId: otherParticipantId, message: text, chatId: selectedChat._id });
      }
    } catch (err) {
      showError('Failed to send message');
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setMessage(value);

    if (!selectedChat || !otherParticipantId) return;

    if (value.trim()) {
      emitTyping(selectedChat._id, otherParticipantId);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = window.setTimeout(() => {
        emitStopTyping(selectedChat._id, otherParticipantId);
        setParticipantTyping(false);
      }, 1200);
    } else {
      emitStopTyping(selectedChat._id, otherParticipantId);
      setParticipantTyping(false);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    }
  };

  if (loading) return <div className="page"><p>Loading chats...</p></div>;

  return (
    <div className="main-content" style={{padding: '0'}}>
      <div className="chat-layout">
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h3>💬 Messages</h3>
          </div>
          
          <div className="convo-list">
            {chats.length === 0 ? (
              <div style={{padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem'}}>
                No chats yet. Start by connecting with donors!
              </div>
            ) : (
              chats.map(chat => (
                <div
                  key={chat._id}
                  className={`convo-item card ${selectedChat?._id === chat._id ? 'active' : ''}`}
                  onClick={() => handleSelectChat(chat)}
                  style={{cursor: 'pointer'}}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                    <span className="convo-name">
                      {chat.participantIds
                        .filter(p => String(p._id) !== String(user._id))
                        .map(p => p.fullName)
                        .join(', ')}
                    </span>
                    <span style={{width: '10px', height: '10px', borderRadius: '50%', background: isUserOnline(chat.participantIds.find(p => String(p._id) !== String(user._id))?._id) ? '#00d4aa' : 'rgba(255,255,255,0.2)'}}></span>
                  </div>
                  <div className="convo-last">
                    {chat.lastMessage?.substring(0, 50) || 'No messages yet'}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={`chat-main ${selectedChat ? 'active' : ''}`}>
          {selectedChat ? (
            <>
              <div className="chat-main-header" style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap'}}>
                    <div>
                      <h3 style={{margin: 0}}>
                        💬 {selectedChat.participantIds
                          .filter(p => String(p._id) !== String(user._id))
                          .map(p => p.fullName)
                          .join(', ')}
                      </h3>
                      {participantTyping ? (
                        <p style={{margin: '4px 0 0', color: 'var(--accent-teal)', fontSize: '0.85rem'}}>Typing…</p>
                      ) : (
                        (() => {
                          const otherP = selectedChat.participantIds.find(p => String(p._id) !== String(user._id));
                          if (!otherP) return null;
                          if (isUserOnline(otherP._id)) {
                            return <p style={{margin: '4px 0 0', color: '#00d4aa', fontSize: '0.85rem'}}>🟢 Online</p>;
                          }
                          const ls = otherP.lastSeen ? new Date(otherP.lastSeen) : null;
                          if (!ls) return <p style={{margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.85rem'}}>Offline</p>;
                          
                          // basic relative time
                          const now = new Date();
                          const diffMs = now - ls;
                          const diffMins = Math.floor(diffMs / 60000);
                          const diffHours = Math.floor(diffMins / 60);
                          const diffDays = Math.floor(diffHours / 24);
                          let timeStr = '';
                          if (diffMins < 1) timeStr = 'Just now';
                          else if (diffMins < 60) timeStr = `${diffMins}m ago`;
                          else if (diffHours < 24) timeStr = `${diffHours}h ago`;
                          else if (diffDays === 1) timeStr = `Yesterday at ${ls.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
                          else timeStr = ls.toLocaleDateString();

                          return <p style={{margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.85rem'}}>Last seen: {timeStr}</p>;
                        })()
                      )}
                    </div>
                    <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center'}}>
                      {selectedChat.participantIds.find(p => String(p._id) !== String(user._id))?.phone && (
                        <a
                          className="btn btn-outline btn-sm"
                          href={`https://wa.me/91${selectedChat.participantIds.find(p => String(p._id) !== String(user._id))?.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          WhatsApp
                        </a>
                      )}
                      <button className="btn btn-outline btn-sm" onClick={handleDeleteChat}>
                        Delete Chat
                      </button>
                    </div>
                  </div>
              
              <div className="messages-area">
                {selectedChat.messages?.map((msg, idx) => (
                  <div key={idx} className={`message-bubble ${String(msg.senderId) === String(user._id) ? 'sent' : 'received'}`}>
                    <p>
                      {msg.message.includes('https://maps.google.com') ? (
                        <a href={msg.message.split(' ').slice(-1)[0]} target="_blank" rel="noopener noreferrer" style={{color: 'inherit', textDecoration: 'underline'}}>
                          {msg.message}
                        </a>
                      ) : (
                        msg.message
                      )}
                    </p>
                    <span className="message-time">{new Date(msg.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleSendMessage} className="chat-input-area">
                <input
                  type="text"
                  value={message}
                  onChange={handleInputChange}
                  className="chat-input"
                  placeholder="Type a message..."
                  disabled={loading}
                />
                <button type="button" className="btn btn-outline btn-sm" onClick={handleShareLocation} disabled={loading} style={{height: '40px'}}>
                  📍
                </button>
                <button type="submit" disabled={loading || !message.trim()} className="send-btn">
                  📤
                </button>
              </form>
            </>
          ) : (
            <div className="card" style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)'}}
            >
              <div style={{textAlign: 'center'}}>
                <div style={{fontSize: '48px', marginBottom: '12px'}}>💬</div>
                <p>Select a chat to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
