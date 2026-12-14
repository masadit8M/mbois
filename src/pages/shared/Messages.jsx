import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Link } from 'react-router-dom';
import { MessageCircle, Search, ChevronRight } from 'lucide-react';

export default function Messages() {
  const { chats, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChats = chats.filter(c => {
    const nameMatch = c.teacherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      c.parentName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      c.childName?.toLowerCase().includes(searchTerm.toLowerCase());
    return nameMatch;
  });

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
          Komunikasi Direct
        </span>
        <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
          Chat Orang Tua & Guru
        </h1>
        <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
          Konsultasi 1-on-1 perkembangan ananda secara real-time
        </p>

        {/* Search input in header */}
        <div style={{ position: 'relative', marginTop: '16px' }}>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari percakapan nama guru/orang tua..."
            className="k-input"
            style={{
              paddingLeft: '40px',
              background: 'rgba(255,255,255,.95)',
              borderRadius: '100px',
              fontSize: '.85rem',
              border: 'none',
              boxShadow: '0 4px 16px rgba(0,0,0,.1)',
            }}
          />
          <Search size={16} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#7B2FBE', pointerEvents: 'none' }} />
        </div>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        <div className="k-card">
          <div className="k-card-body" style={{ padding: '16px' }}>
            <p style={{ fontSize: '.7rem', fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: '12px' }}>
              Daftar Pesan Aktif ({filteredChats.length})
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {filteredChats.map((chat) => {
                const title = currentUser?.role === 'parent' ? chat.teacherName : `${chat.parentName} (${chat.childName})`;

                return (
                  <Link
                    key={chat.id}
                    to={`/chat/${chat.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      background: '#F8F7FC',
                      borderRadius: '16px',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'transform .15s, background .15s',
                      border: '1px solid #EDE9F8',
                    }}
                  >
                    <div style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      background: 'linear-gradient(135deg, #EE43A6, #7B2FBE)',
                      color: '#fff',
                      fontWeight: 900,
                      fontSize: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      {title.charAt(0)}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', gap: '8px' }}>
                        <h3 style={{ fontWeight: 900, fontSize: '.9rem', color: '#1E1B4B', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {title}
                        </h3>
                        <span style={{ fontSize: '.68rem', color: '#94A3B8', fontWeight: 700, flexShrink: 0 }}>
                          {new Date(chat.lastTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={{ fontSize: '.72rem', color: '#7B2FBE', fontWeight: 800, margin: '2px 0 0 0' }}>
                        Siswa: {chat.childName}
                      </p>
                      <p style={{ fontSize: '.8rem', color: '#64748B', fontWeight: 600, margin: '4px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {chat.lastMessage}
                      </p>
                    </div>

                    <ChevronRight size={18} color="#94A3B8" style={{ flexShrink: 0 }} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
