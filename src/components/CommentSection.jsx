import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Smile, Trash2 } from 'lucide-react';

// Panel respon untuk SETIAP postingan media (KBM, Buku Kenangan, Laporan Harian, Galeri).
// Orang tua bisa memberi EMOJI + KOMENTAR; keduanya langsung tersinkron ke
// dashboard guru pengirim (tabel kbtk_comments, best-effort ke Supabase).
export default function CommentSection({
  targetId, targetType, title = 'Respon & Apresiasi Orang Tua', showForm = true,
}) {
  const { comments, addComment, deleteComment, toggleReaction, reactionEmojis, currentUser } = useApp();
  const [text, setText] = useState('');

  const mine = currentUser?.userId || currentUser?.id;
  const items = comments.filter(c => c.targetId === targetId && c.targetType === targetType);
  const reactions = items.filter(c => c.isReaction);
  const commentList = items.filter(c => !c.isReaction);
  const myEmoji = reactions.find(r => r.userId === mine)?.emoji;

  const countOf = (emoji) => reactions.filter(r => r.emoji === emoji).length;
  const nameOf = (emoji) => reactions.filter(r => r.emoji === emoji).map(r => r.userName).join(', ');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addComment(targetId, targetType, text);
    setText('');
  };

  return (
    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
      <div className="flex items-center gap-2">
        <Smile size={15} color="#7B2FBE" />
        <span className="text-[11px] font-black text-slate-500 uppercase tracking-wide">{title}</span>
        {items.length > 0 && (
          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
            {items.length}
          </span>
        )}
      </div>

      {/* ── Emoji cepat ── */}
      <div className="flex items-center gap-2 flex-wrap">
        {reactionEmojis.map(emoji => {
          const count = countOf(emoji);
          const active = myEmoji === emoji;
          return (
            <button
              key={emoji}
              type="button"
              onClick={() => toggleReaction(targetId, targetType, emoji)}
              title={count > 0 ? `Direspon oleh: ${nameOf(emoji)}` : 'Beri respon emoji'}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-sm font-black transition-all ${
                active ? 'bg-purple-100 border-2 border-purple-400' : 'bg-slate-50 border-2 border-slate-200'
              }`}
            >
              <span>{emoji}</span>
              {count > 0 && <span className="text-[10px] text-slate-600">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* ── Daftar komentar ── */}
      {commentList.length > 0 && (
        <div className="space-y-2">
          {commentList.map(c => (
            <div key={c.id} className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-black text-xs flex-shrink-0">
                {(c.userName || '?').charAt(0)}
              </div>
              <div className="flex-1 bg-slate-50 rounded-2xl px-3 py-2">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-black text-slate-900">{c.userName}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    c.userRole === 'teacher' ? 'bg-purple-100 text-purple-700' : 'bg-pink-100 text-pink-700'
                  }`}>
                    {c.userRole === 'teacher' ? 'Guru' : c.userRole === 'parent' ? 'Ortu' : 'Admin'}
                  </span>
                  {(c.userId === mine || c.userId === currentUser?.id || currentUser?.role === 'superadmin') && (
                    <button
                      type="button"
                      onClick={() => deleteComment(c.id)}
                      title="Hapus komentar ini"
                      className="ml-auto text-slate-300 hover:text-rose-500 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-700 font-semibold leading-snug">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Form komentar ── */}
      {showForm && (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={currentUser?.role === 'parent' ? 'Tulis komentar untuk guru pengirim...' : 'Tulis komentar...'}
            className="flex-1 bg-slate-50 border-2 border-slate-200 rounded-full px-4 py-2 text-xs font-semibold focus:outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="w-9 h-9 bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
          >
            <Send size={14} />
          </button>
        </form>
      )}
    </div>
  );
}
