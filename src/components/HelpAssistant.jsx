import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BookOpen, ChevronLeft, ChevronRight, HelpCircle, History, Search, Volume2, X } from 'lucide-react';
import {
  kbVersion, loadHelpIndex, pushHistory, readHistory, relatedToPath,
  searchHelp, suggestionsFor, tableOfContents,
} from '../utils/helpSearch';
import './HelpAssistant.css';

/**
 * HelpAssistant — tombol "Bantuan" + panel panduan pemakaian MBOIS (Fase 1, tanpa LLM).
 *
 * Sumber jawaban: dokumen di `tutorial/*.md` yang sudah diubah menjadi
 * `src/data/help/*.json` lewat `npm run help:kb`. Tidak ada permintaan jaringan
 * ke layanan AI → gratis, aman, dan tetap jalan walau cloud mati.
 */

/* ── Render satu blok panduan (hasil parse di scripts/build-help-kb.mjs) ── */
function Block({ block }) {
  if (!block) return null;

  if (block.type === 'table') {
    const headers = block.headers || [];
    const rows = block.rows || [];
    const secondIsWajib = /wajib/i.test(headers[1] || '');
    return (
      <div className="help-table">
        {rows.map((row, i) => {
          const label = (row[0] || '').trim();
          if (!label) return null;
          const rest = row.slice(1).filter(v => v && v !== '–' && v !== '-' && v !== '—');
          const value = headers.length === 2 ? (row[1] || '') : rest.join(' · ');
          const required = secondIsWajib && /✅/.test(row[1] || '');
          return (
            <div className="help-table-row" key={i}>
              <span className="help-table-label">
                {label}
                {required && <em className="help-required">wajib</em>}
              </span>
              {value ? <span className="help-table-value">{value}</span> : null}
            </div>
          );
        })}
      </div>
    );
  }

  if (block.type === 'ol') {
    return (
      <ol className="help-steps">
        {block.items.map((text, i) => (
          <li key={i}>
            <span className="help-step-num">{i + 1}</span>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    );
  }

  if (block.type === 'ul') {
    return (
      <ul className="help-bullets">
        {block.items.map((text, i) => <li key={i}>{text}</li>)}
      </ul>
    );
  }

  if (block.type === 'quote') return <p className="help-quote">{block.text}</p>;
  if (block.type === 'h') return <p className="help-subhead">{block.text}</p>;
  return <p className="help-para">{block.text}</p>;
}

export default function HelpAssistant() {
  const { currentUser } = useApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [showToc, setShowToc] = useState(false);
  const [history, setHistory] = useState([]);
  const [speaking, setSpeaking] = useState(false);

  const inputRef = useRef(null);
  const role = currentUser?.role || 'parent';

  const suggestions = useMemo(() => suggestionsFor(pathname, role), [pathname, role]);
  const results = useMemo(
    () => (query.trim().length >= 3 ? searchHelp(items, query, { pathname }) : []),
    [items, query, pathname],
  );
  const related = useMemo(() => relatedToPath(items, pathname), [items, pathname]);
  const toc = useMemo(() => tableOfContents(items), [items]);

  /* Indeks panduan dimuat saat panel pertama kali dibuka (hemat kuota HP). */
  useEffect(() => {
    if (!open || !currentUser || items.length) return undefined;
    let alive = true;
    setLoading(true);
    loadHelpIndex(role)
      .then(list => { if (alive) setItems(list); })
      .catch(err => console.warn('Bantuan: gagal memuat indeks', err?.message || err))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [open, currentUser, role, items.length]);

  useEffect(() => {
    if (!open) return undefined;
    setHistory(readHistory());
    const timer = setTimeout(() => inputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [open]);

  /* Tutup dengan tombol Esc */
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  /* Suara berhenti saat panel ditutup */
  useEffect(() => {
    if (!open && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [open]);

  const ask = useCallback((question) => {
    setQuery(question);
    setDetail(null);
    setShowToc(false);
    setHistory(pushHistory(question));
  }, []);

  const openDetail = useCallback((item) => {
    setDetail(item);
    setShowToc(false);
  }, []);

  const goToPage = useCallback((route) => {
    if (!route) return;
    setOpen(false);
    setDetail(null);
    setQuery('');
    navigate(route);
  }, [navigate]);

  const speak = useCallback((text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 0.95;
    utter.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, []);

  const stopSpeak = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  if (!currentUser) return null;

  const detailText = detail
    ? [detail.title, ...(detail.blocks || []).map(b => {
        if (b.type === 'table') return (b.rows || []).map(r => r.join(' — ')).join('. ');
        if (b.type === 'ol' || b.type === 'ul') return (b.items || []).join('. ');
        return b.text || '';
      })].join('. ')
    : '';

  return (
    <>
      {!open && (
        <button type="button" className="help-fab" onClick={() => setOpen(true)} aria-label="Buka bantuan pemakaian MBOIS">
          <HelpCircle size={18} />
          <span>Bantuan</span>
        </button>
      )}

      {open && (
        <div className="help-overlay" onClick={() => setOpen(false)}>
          <div className="help-sheet" onClick={e => e.stopPropagation()} role="dialog" aria-label="Bantuan pemakaian MBOIS">
            <div className="help-handle" />

            <div className="help-head">
              <div className="help-head-icon"><BookOpen size={18} /></div>
              <div className="help-head-text">
                <strong>Bantuan MBOIS</strong>
                <span>Panduan cara memakai aplikasi</span>
              </div>
              <button type="button" className="help-close" onClick={() => setOpen(false)} aria-label="Tutup bantuan">
                <X size={18} />
              </button>
            </div>

            <div className="help-search">
              <Search size={16} />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Tulis pertanyaan, mis. cara isi presensi"
                aria-label="Cari di panduan MBOIS"
              />
              {query && (
                <button type="button" className="help-search-clear" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="help-body">
              {detail ? (
                <div className="help-detail">
                  <button type="button" className="help-back" onClick={() => setDetail(null)}>
                    <ChevronLeft size={16} /> Kembali
                  </button>

                  <div className="help-source">{detail.docShort}</div>
                  <h4 className="help-detail-title">{detail.title}</h4>

                  {(detail.blocks || []).map((b, i) => <Block block={b} key={i} />)}

                  <div className="help-detail-actions">
                    {detail.routes?.length > 0 && (
                      <button type="button" className="btn-k btn-k-primary btn-k-sm" onClick={() => goToPage(detail.routes[0])}>
                        Buka halaman <ChevronRight size={14} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-k btn-k-ghost btn-k-sm"
                      onClick={() => (speaking ? stopSpeak() : speak(detailText))}
                    >
                      <Volume2 size={15} /> {speaking ? 'Hentikan' : 'Bacakan'}
                    </button>
                  </div>

                  <p className="help-foot">Sumber: {detail.docTitle} → bagian {detail.sub || detail.section}</p>
                </div>
              ) : showToc ? (
                <div className="help-toc">
                  <button type="button" className="help-back" onClick={() => setShowToc(false)}>
                    <ChevronLeft size={16} /> Kembali
                  </button>
                  {toc.map(group => (
                    <div className="help-toc-group" key={group.docShort}>
                      <div className="help-source">{group.docShort}</div>
                      {group.sections.map(s => (
                        <button type="button" className="help-toc-item" key={s.id} onClick={() => openDetail(s.item)}>
                          {s.sub ? `${s.title} → ${s.sub}` : s.title}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ) : query.trim().length >= 3 ? (
                <div className="help-results">
                  {results.length === 0 ? (
                    <>
                      {related && (
                        <button type="button" className="help-related" onClick={() => openDetail(related)}>
                          <span className="help-related-label">Paling mungkin Anda cari</span>
                          <strong>{related.title}</strong>
                          <ChevronRight size={16} />
                        </button>
                      )}
                      <div className="help-empty" style={{ marginTop: related ? 10 : 0 }}>
                        <strong>Belum ada di panduan MBOIS</strong>
                        <p>
                          Coba kata lain (mis. “presensi”, “rapor”, “akun”, “galeri”), atau lihat semua judul
                          panduan di bawah. Bila masih belum ada, hubungi <strong>Admin</strong> atau{' '}
                          <strong>Kepala Sekolah</strong>.
                        </p>
                        <button type="button" className="btn-k btn-k-ghost btn-k-sm" onClick={() => setShowToc(true)}>
                          <BookOpen size={15} /> Lihat semua judul panduan
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="help-section-title">{results.length} panduan cocok</div>
                      {results.map(r => (
                        <button type="button" className="help-result" key={r.id} onClick={() => openDetail(r)}>
                          <span className="help-source">{r.docShort}</span>
                          <strong>{r.title}</strong>
                          <p>{r.snippet}</p>
                        </button>
                      ))}
                      <button type="button" className="help-toc-link" onClick={() => setShowToc(true)}>
                        <BookOpen size={15} /> Lihat semua judul panduan
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="help-home">
                  {loading && !items.length && <p className="help-loading">Menyiapkan panduan…</p>}

                  {related && (
                    <button type="button" className="help-related" onClick={() => openDetail(related)}>
                      <span className="help-related-label">Panduan untuk {suggestions.label}</span>
                      <strong>{related.title}</strong>
                      <ChevronRight size={16} />
                    </button>
                  )}

                  {suggestions.questions.length > 0 && (
                    <>
                      <div className="help-section-title">Pertanyaan yang sering ditanyakan</div>
                      <div className="help-chips">
                        {suggestions.questions.map((q, i) => (
                          <button type="button" key={i} className="help-chip" onClick={() => ask(q)}>{q}</button>
                        ))}
                      </div>
                    </>
                  )}

                  {history.length > 0 && (
                    <>
                      <div className="help-section-title"><History size={12} /> Pencarian terakhir</div>
                      <div className="help-chips">
                        {history.map((h, i) => (
                          <button type="button" key={i} className="help-chip help-chip-history" onClick={() => setQuery(h)}>{h}</button>
                        ))}
                      </div>
                    </>
                  )}

                  <button type="button" className="help-toc-link" onClick={() => setShowToc(true)} disabled={!items.length}>
                    <BookOpen size={15} /> Lihat semua judul panduan
                  </button>

                  <p className="help-foot">
                    Jawaban diambil dari dokumen <strong>Panduan MBOIS</strong> (per {kbVersion()}).
                    Bila pertanyaan Anda belum ada di sini, hubungi Admin atau Kepala Sekolah sekolah Anda.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}