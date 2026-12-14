import React, { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { formatBytes, isImageFile, mediaQuotaHint } from '../utils/mediaUtils';

// Pemilih media (foto/video) untuk guru:
//  - Tombol "Kamera"  → langsung membuka kamera HP (capture="environment")
//  - Tombol "Galeri"  → memilih dari penyimpanan
// Gambar otomatis dikompresi saat dikirim (lihat uploadPhoto pada AppContext),
// sehingga kuota orang tua & storage sekolah lebih hemat.
export default function MediaPicker({
  files = [], onChange, max = 3, label = 'Foto Kegiatan',
  accept = 'image/*', allowCamera = true, hint,
}) {
  const cameraRef = useRef(null);
  const libRef = useRef(null);
  const [previews, setPreviews] = useState([]);

  // Preview via object URL (dibersihkan saat berubah/unmount)
  useEffect(() => {
    const urls = files.map(f => (isImageFile(f) ? URL.createObjectURL(f) : null));
    setPreviews(urls);
    return () => urls.forEach(u => u && URL.revokeObjectURL(u));
  }, [files]);

  const addFiles = (incoming) => {
    const list = Array.from(incoming || []).filter(Boolean);
    if (!list.length) return;
    onChange([...files, ...list].slice(0, max));
  };

  const removeAt = (idx) => onChange(files.filter((_, i) => i !== idx));

  const totalSize = files.reduce((sum, f) => sum + (f.size || 0), 0);
  const quotaHints = files.map(f => mediaQuotaHint(f)).filter(Boolean);

  return (
    <div>
      <label className="k-label">{label} {max > 1 ? `(maks ${max})` : ''}</label>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {allowCamera && (
          <button type="button" onClick={() => cameraRef.current?.click()} className="btn-k btn-k-primary btn-k-sm" style={{ flex: 1, minWidth: 120 }}>
            <Camera size={15} /> Ambil Foto
          </button>
        )}
        <button type="button" onClick={() => libRef.current?.click()} className="btn-k btn-k-ghost btn-k-sm" style={{ flex: 1, minWidth: 120 }}>
          <ImageIcon size={15} /> Pilih dari Galeri
        </button>
      </div>

      {/* input kamera — langsung membuka kamera belakang HP di perangkat mobile */}
      <input
        ref={cameraRef}
        type="file"
        accept={accept}
        capture="environment"
        style={{ display: 'none' }}
        onChange={e => { addFiles(e.target.files); e.target.value = ''; }}
      />
      <input
        ref={libRef}
        type="file"
        accept={accept}
        multiple={max > 1}
        style={{ display: 'none' }}
        onChange={e => { addFiles(e.target.files); e.target.value = ''; }}
      />

      {files.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
          {files.map((f, i) => (
            <div key={`${f.name}-${i}`} style={{ position: 'relative', width: 84 }}>
              {previews[i] ? (
                <img
                  src={previews[i]}
                  alt={f.name}
                  style={{ width: 84, height: 68, objectFit: 'cover', borderRadius: 12, display: 'block', border: '1px solid #E2E0ED' }}
                />
              ) : (
                <div style={{ width: 84, height: 68, borderRadius: 12, background: '#EDE9F8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.62rem', fontWeight: 900, color: '#7B2FBE' }}>
                  🎬 Video
                </div>
              )}
              <button
                type="button"
                onClick={() => removeAt(i)}
                title="Hapus"
                style={{
                  position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: '50%',
                  border: 'none', background: '#DC2626', color: '#fff', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                }}
              >
                <X size={13} />
              </button>
              <p style={{ fontSize: '.56rem', fontWeight: 800, color: '#64748B', margin: '4px 0 0 0', textAlign: 'center' }}>
                {formatBytes(f.size)}
              </p>
            </div>
          ))}
        </div>
      )}

      {quotaHints.length > 0 && (
        <div style={{ marginTop: 8 }}>
          {quotaHints.map((h, i) => (
            <p key={i} style={{ fontSize: '.62rem', fontWeight: 800, color: '#B45309', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 10, padding: '6px 9px', margin: i ? '4px 0 0' : 0, lineHeight: 1.5 }}>
              {h}
            </p>
          ))}
        </div>
      )}

      <p style={{ fontSize: '.62rem', fontWeight: 700, color: '#94A3B8', margin: '8px 0 0 0', lineHeight: 1.5 }}>
        {hint || 'Foto dikompresi otomatis (maks 720px / ±150 KB) sebelum dikirim ke cloud — hemat kuota orang tua & storage sekolah (Supabase paket Free = 1 GB).'}
        {files.length > 0 ? ` Total terpilih: ${formatBytes(totalSize)}.` : ''}
      </p>
    </div>
  );
}
