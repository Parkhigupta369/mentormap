import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaTrash } from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import { messageAPI, mentorAPI, studentAPI } from '../services/api';
import './Chat.css';

const Chat = () => {
  const { user, role } = useAuthStore();
  const { userId } = useParams(); // the other participant
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const pollingRef = useRef(null);
  const listRef = useRef(null);
  const messageCountRef = useRef(0);
  const userScrolledUp = useRef(false);

  const fetchConversation = async () => {
    try {
      const res = await messageAPI.getConversation(userId);
      const newMessages = res.data.data || [];
      
      // Check if user scrolled up (don't have new messages, so they want to read old ones)
      if (listRef.current) {
        const isAtBottom = 
          listRef.current.scrollHeight - listRef.current.scrollTop - listRef.current.clientHeight < 50;
        userScrolledUp.current = !isAtBottom;
      }
      
      setMessages(newMessages);
      messageCountRef.current = newMessages.length;
    } catch (err) {
      console.error('Error fetching conversation', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversation();
    // Poll every 2.5s
    pollingRef.current = setInterval(fetchConversation, 2500);
    return () => clearInterval(pollingRef.current);
  }, [userId]);

  // Only scroll to bottom if user is at bottom or just sent a message
  useEffect(() => {
    if (messages.length > 0 && !userScrolledUp.current) {
      // Scroll to bottom only if user is already at bottom
      if (listRef.current) {
        setTimeout(() => {
          listRef.current.scrollTop = listRef.current.scrollHeight;
        }, 0);
      }
    }
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim()) return;
    try {
      const payload = { receiver: userId, content: text.trim() };
      await messageAPI.send(payload);
      setText('');
      userScrolledUp.current = false; // User sent message, so scroll to bottom
      await fetchConversation();
    } catch (err) {
      console.error('Error sending message', err);
    }
  };

  const handleDeleteChat = async () => {
    const confirmed = window.confirm('Are you sure you want to delete this entire chat? This action cannot be undone.');
    if (!confirmed) return;

    setDeleteLoading(true);
    try {
      await messageAPI.deleteConversation(userId);
      // Clear messages instead of redirecting
      setMessages([]);
    } catch (err) {
      console.error('Error deleting chat:', err);
      alert('Failed to delete chat. Please try again.');
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <div className="chat-header">
          <div className="chat-header-content">
            <div>
              <h3>Chat</h3>
              <p>Conversation with user</p>
            </div>
            <button 
              className="btn-delete-chat" 
              onClick={handleDeleteChat}
              disabled={deleteLoading}
              title="Delete entire conversation"
            >
              <FaTrash /> {deleteLoading ? 'Deleting...' : 'Delete Chat'}
            </button>
          </div>
        </div>

        <div className="chat-list" ref={listRef}>
          {loading ? (
            <div className="loading">Loading messages...</div>
          ) : messages.length === 0 ? (
            <div className="empty">No messages yet — start the conversation!</div>
          ) : (
            messages.map((m) => {
              // Ensure proper ID comparison (handle both string and object)
              const senderId = typeof m.sender === 'object' ? m.sender._id : m.sender;
              const currentUserId = user?.id || user?._id;
              const isOutgoing = String(senderId) === String(currentUserId);
              
              return (
                <div
                  key={m._id}
                  style={{
                    display: 'flex',
                    justifyContent: isOutgoing ? 'flex-end' : 'flex-start',
                    marginBottom: '0px',
                  }}
                >
                  <div
                    className={`chat-message ${isOutgoing ? 'outgoing' : 'incoming'}`}
                  >
                    <div className="message-content">{m.content}</div>
                    <div className="message-meta">{new Date(m.createdAt).toLocaleTimeString()}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="chat-input">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Write a message... Press Enter to send"
          />
          <button className="btn btn-primary" onClick={handleSend}>Send</button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
