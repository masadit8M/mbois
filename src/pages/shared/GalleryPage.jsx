import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PlusCircle, Trash2, Pencil } from 'lucide-react';
import MediaPicker from '../../components/MediaPicker';
import CommentSection from '../../components/CommentSection';
import { PLACEHOLDER_MEDIA } from '../../utils/mediaUtils';

export default function GalleryPage() {
  const { schoolGallery, currentUser, addGalleryMedia, updateGalleryMedia, deleteGalleryMedia } = useApp();
  const [filterCategory, setFilterCategory] = useState('Semua');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [openGal, setOpenGal] = useState(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('KBM');
  const [galFiles, setGalFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  // Mode koreksi (edit) judul/kategori untuk staf
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('KBM');

  useEffect(() => {
    setEditMode(false);
    setEditTitle(openGal?.title || '');
    setEditCategory(openGal?.category || 'KBM');
  }, [openGal]);

  const categories = ['Semua', 'Hasil Karya', 'KBM', 'Event', 'Fasilitas', 'Prestasi'];

  const filteredGallery = filterCategory === 'Semua'
    ? schoolGallery
    : schoolGallery.filter(g => g.category === filterCategory);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    await addGalleryMedia(title, category, galFiles[0] || '');
    setBusy(false);
    setTitle('');
    setGalFiles([]);
    setShowUploadModal(false);
  };

  const isStaff = ['teacher', 'principal', 'superadmin'].includes(currentUser?.role);

  return (
    <div>
      {/* ── Page Header: Klaskoo Gradient ── */}
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <span style={{ color: '#F9A8D4', fontSize: '.7rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '.08em' }}>
              MBOIS • Dokumentasi Digital
            </span>
            <h1 style={{ color: '#fff', fontWeight: 900, fontSize: '1.3rem', lineHeight: 1.2, marginTop: '4px' }}>
              Galeri Cloud MBOIS PAUD
            </h1>
            <p style={{ color: '#F9A8D4', fontSize: '.78rem', fontWeight: 600, marginTop: '4px' }}>
              Fasilitas, KBM, event, & prestasi siswa tersimpan di cloud
            </p>
          </div>

          {isStaff && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="btn-k btn-k-white btn-k-sm"
              style={{ flexShrink: 0 }}
            >
              <PlusCircle size={16} />
              Upload
            </button>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="section-body">
        {/* Category Pills Card */}
        <div className="k-card">
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', padding: '12px 16px' }}>
            {categories.map((cat, idx) => (
              <button
                key={idx}
                onClick={() => setFilterCategory(cat)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '100px',
                  fontSize: '.78rem',
                  fontWeight: 900,
                  border: 'none',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  background: filterCategory === cat ? 'linear-gradient(135deg, #EE43A6, #7B2FBE)' : '#F8F7FC',
                  color: filterCategory === cat ? '#fff' : '#475569',
                  boxShadow: filterCategory === cat ? '0 4px 12px rgba(123,47,190,.3)' : 'none',
                  transition: 'all .15s',
                  flexShrink: 0,
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredGallery.length === 0 ? (
          <div className="k-card p-8 text-center text-xs font-bold text-slate-400">
            Belum ada foto dokumentasi pada kategori ini.
            {isStaff && ' Klik tombol "Upload" di kanan atas untuk menambahkan dokumentasi pertama.'}
          </div>
        ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {filteredGallery.map((gal) => (
            <div key={gal.id} className="k-card">
              <div
                onClick={() => setOpenGal(gal)}
                style={{ position: 'relative', overflow: 'hidden', height: '140px', cursor: 'pointer' }}
              >
                <img
                  src={gal.mediaUrl || PLACEHOLDER_MEDIA}
                  alt={gal.title}
                  loading="lazy"
                  decoding="async"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <span style={{
                  position: 'absolute', top: 8, left: 8,
                  background: 'rgba(0,0,0,.5)', backdropFilter: 'blur(4px)',
                  color: '#fff', fontSize: '.6rem', fontWeight: 900,
                  padding: '3px 8px', borderRadius: 100, textTransform: 'uppercase',
                }}>
                  {gal.category}
                </span>
              </div>
              <div style={{ padding: '10px 12px' }}>
                <h3 style={{ fontWeight: 900, fontSize: '.85rem', color: '#1E1B4B', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {gal.title}
                </h3>
                <p style={{ fontSize: '.68rem', color: '#94A3B8', fontWeight: 700, margin: '2px 0 0 0' }}>
                  Oleh: {gal.uploaderName || 'Guru'}
                </p>
                <span style={{ display: 'inline-block', marginTop: 6, fontSize: '.62rem', fontWeight: 900, color: '#7B2FBE' }}>
                  💬 Beri respon
                </span>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* ── Upload Modal ── */}
      {showUploadModal && (
        <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: '#E2E0ED', borderRadius: 4, margin: '0 auto 20px' }} />
            <h2 style={{ fontWeight: 900, fontSize: '1.1rem', color: '#1E1B4B', marginBottom: '20px' }}>
              Upload Dokumentasi Galeri Cloud
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label className="k-label">Judul / Keterangan Foto</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Pentas Musik Anak"
                  className="k-input"
                  required
                />
              </div>

              <div>
                <label className="k-label">Kategori Galeri</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="k-select"
                >
                  <option value="KBM">Kegiatan Belajar (KBM)</option>
                  <option value="Hasil Karya">Hasil Karya Siswa</option>
                  <option value="Event">Event Sekolah</option>
                  <option value="Fasilitas">Fasilitas Sekolah</option>
                  <option value="Prestasi">Prestasi & Piala</option>
                </select>
              </div>

              <MediaPicker
                files={galFiles}
                onChange={setGalFiles}
                max={1}
                label="Foto Galeri"
                hint="Foto dari kamera/galeri guru. Dikompresi otomatis (maks 1080px) sebelum disimpan ke cloud."
              />

              <div style={{ display: 'flex', gap: '12px', paddingTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="btn-k btn-k-ghost"
                  style={{ flex: 1 }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="btn-k btn-k-primary"
                  style={{ flex: 1 }}
                  disabled={busy}
                >
                  {busy ? 'Mengunggah…' : 'Simpan ke Cloud'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Detail Media + Respon Orang Tua (emoji & komentar) ── */}
      {openGal && (
        <div className="modal-overlay" onClick={() => setOpenGal(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '88vh', overflowY: 'auto' }}>
            <div style={{ width: 40, height: 4, background: '#E2E0ED', borderRadius: 4, margin: '0 auto 16px' }} />
            <img
              src={openGal.mediaUrl || PLACEHOLDER_MEDIA}
              alt={openGal.title}
              decoding="async"
              style={{ width: '100%', borderRadius: 16, objectFit: 'cover', maxHeight: 320 }}
            />
            {editMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                <div>
                  <label className="k-label">Judul / Keterangan Foto</label>
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="k-input"
                  />
                </div>
                <div>
                  <label className="k-label">Kategori Galeri</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="k-select"
                  >
                    <option value="KBM">Kegiatan Belajar (KBM)</option>
                    <option value="Hasil Karya">Hasil Karya Siswa</option>
                    <option value="Event">Event Sekolah</option>
                    <option value="Fasilitas">Fasilitas Sekolah</option>
                    <option value="Prestasi">Prestasi & Piala</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="button" onClick={() => setEditMode(false)} className="btn-k btn-k-ghost" style={{ flex: 1 }}>
                    Batal
                  </button>
                  <button
                    type="button"
                    className="btn-k btn-k-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      updateGalleryMedia(openGal.id, { title: editTitle.trim(), category: editCategory });
                      setOpenGal({ ...openGal, title: editTitle.trim(), category: editCategory });
                      setEditMode(false);
                    }}
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h3 style={{ fontWeight: 900, fontSize: '1rem', color: '#1E1B4B', margin: '12px 0 0' }}>{openGal.title}</h3>
                <p style={{ fontSize: '.7rem', fontWeight: 800, color: '#94A3B8', margin: '4px 0 0' }}>
                  {openGal.category} • Oleh: {openGal.uploaderName || 'Guru'}
                </p>
              </>
            )}
            <CommentSection
              targetId={openGal.id}
              targetType="gallery"
              title={currentUser?.role === 'parent' ? 'Respon Saya (emoji & komentar)' : 'Respon Orang Tua'}
            />
            {isStaff && !editMode && (
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button type="button" onClick={() => setEditMode(true)} className="btn-k btn-k-ghost btn-k-sm" style={{ flex: 1 }}>
                  <Pencil size={13} /> Koreksi Judul
                </button>
                <button
                  type="button"
                  onClick={() => { deleteGalleryMedia(openGal.id); setOpenGal(null); }}
                  className="btn-k btn-k-ghost btn-k-sm"
                  style={{ flex: 1, color: '#DC2626' }}
                >
                  <Trash2 size={13} /> Hapus Media
                </button>
              </div>
            )}
            <button onClick={() => setOpenGal(null)} className="btn-k btn-k-ghost" style={{ width: '100%', marginTop: '12px' }}>
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
