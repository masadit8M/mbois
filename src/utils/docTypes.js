/**
 * docTypes.js — Konfigurasi 4 Dokumen Master Kurikulum Kepala Sekolah
 * (1. Prota, 2. CP-ATP, 3. KKTP, 4. Indikator).
 */

export const DOC_TYPES = {
  prota: {
    key: 'prota',
    badge: 'PROTA',
    label: 'Prota',
    full: 'Program Tahunan (Prota)',
    emoji: '📅',
    color: '#7B2FBE',
    hint: 'Program kerja 1 tahun ajaran: tema bulanan, sub-tema, dan alokasi minggu belajar.',
    placeholder: 'Contoh: Program Tahunan (Prota) KB-TK TA 2026/2027',
  },
  'cp-atp': {
    key: 'cp-atp',
    badge: 'CP-ATP',
    label: 'CP-ATP',
    full: 'Capaian Pembelajaran & Alur Tujuan Pembelajaran',
    emoji: '🎯',
    color: '#0284C7',
    hint: '3 Elemen Fase Fondasi (Agama & Budi Pekerti, Jati Diri, Literasi & STEAM) beserta alur TP.',
    placeholder: 'Contoh: Dokumen CP-ATP Kurikulum Merdeka TA 2026/2027',
  },
  kktp: {
    key: 'kktp',
    badge: 'KKTP',
    label: 'KKTP',
    full: 'Kriteria Ketercapaian Tujuan Pembelajaran',
    emoji: '⭐',
    color: '#D97706',
    hint: 'Pedoman skala ketercapaian perkembangan anak (BM, MB, BSH, BSB).',
    placeholder: 'Contoh: Pedoman KKTP PAUD TA 2026/2027',
  },
  indikator: {
    key: 'indikator',
    badge: 'INDIKATOR',
    label: 'Indikator',
    full: 'Indikator Perkembangan Anak',
    emoji: '🧩',
    color: '#059669',
    hint: 'Daftar butir perilaku teramati per kelompok usia untuk RPM & Ceklis Asesmen Guru.',
    placeholder: 'Contoh: Bank Indikator KB, TK-A & TK-B TA 2026/2027',
  },
  // Kompatibilitas data lama
  'atp-cp': {
    key: 'cp-atp',
    badge: 'CP-ATP',
    label: 'CP-ATP',
    full: 'Capaian Pembelajaran & Alur Tujuan Pembelajaran',
    emoji: '🎯',
    color: '#0284C7',
    hint: 'Susunan TP per semester beserta capaian pembelajaran (CP).',
    placeholder: 'Contoh: CP-ATP KB-TK TA 2026/2027',
  },
  ksp: {
    key: 'prota',
    badge: 'KSP',
    label: 'KSP',
    full: 'Kurikulum Satuan Pendidikan',
    emoji: '📘',
    color: '#059669',
    hint: 'Dokumen kurikulum satuan pendidikan sekolah.',
    placeholder: 'Contoh: KSP KB-TK TA 2026/2027',
  },
};

export const DOC_TYPE_ORDER = ['prota', 'cp-atp', 'kktp', 'indikator'];

export const getDocType = (key) => DOC_TYPES[key] || DOC_TYPES.prota;
