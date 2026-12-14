import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ArrowLeft, Send } from 'lucide-react';

export default function ChatDetail() {
  const { chatId } = useParams();
  const { chats, sendMessage, currentUser } = useApp();
  const [text, setText] = useState('');

  const chat = chats.find(c => c.id === chatId) || chats[0];

  if (!chat) return null;

  const chatTitle = currentUser?.role === 'parent' ? chat.teacherName : `${chat.parentName} (${chat.childName})`;

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(chat.id, text);
    setText('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 70px)' }}>
      {/* Top Header Strip */}
      <div style={{
        background: 'linear-gradient(135deg, #EE43A6 0%, #9B2ECA 60%, #6414C7 100%)',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        color: '#fff',
        boxShadow: '0 2px 10px rgba(0,0,0,.1)',
      }}>
        <Link to="/messages" style={{ color: '#fff', display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
          <ArrowLeft size={20} />
        </Link>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontWeight: 900, fontSize: '.95rem', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {chatTitle}
          </h2>
          <p style={{ fontSize: '.7rem', color: '#F9A8D4', fontWeight: 700, margin: '2px 0 0 0' }}>
            Konsultasi • Ananda {chat.childName}
          </p>
        </div>
      </div>

      {/* Chat Thread */}
      <div style={{
        flex: 1,
        padding: '16px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        background: '#F4F5FA',
      }}>
        {chat.messages.map((m) => {
          const isMe = m.senderId === currentUser?.id || (currentUser?.role === 'parent' && m.senderId.startsWith('parent')) || (currentUser?.role === 'teacher' && m.senderId.startsWith('teacher'));

          return (
            <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '80%',
                padding: '10px 14px',
                borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                background: isMe ? 'linear-gradient(135deg, #EE43A6, #7B2FBE)' : '#fff',
                color: isMe ? '#fff' : '#1E1B4B',
                fontSize: '.85rem',
                fontWeight: 600,
                lineHeight: 1.5,
                boxShadow: isMe ? '0 4px 14px rgba(123,47,190,.25)' : '0 2px 8px rgba(0,0,0,.05)',
              }}>
                {m.text}
              </div>
              <span style={{ fontSize: '.62rem', color: '#94A3B8', fontWeight: 700, marginTop: 4, padding: '0 4px' }}>
                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
      </div>

      {/* Form Send */}
      <form onSubmit={handleSend} style={{
        padding: '12px 16px 80px 16px',
        background: '#fff',
        borderTop: '1px solid #EDE9F8',
        display: 'flex',
        gap: '10px',
        alignItems: 'center',
      }}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tulis pesan..."
          className="k-input"
          style={{ borderRadius: '100px', fontSize: '.85rem', padding: '10px 18px' }}
        />
        <button
          type="submit"
          disabled={!text.trim()}
          className="btn-k btn-k-primary"
          style={{ width: 44, height: 44, borderRadius: '50%', padding: 0, flexShrink: 0 }}
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
