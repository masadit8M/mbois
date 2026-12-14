import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  MOCK_USER_ACCOUNTS,
  MOCK_BRANCHES,
  MOCK_CLASSES,
  MOCK_TEACHERS,
  MOCK_PARENTS,
  MOCK_CHILDREN,
  MOCK_DAILY_SCHEDULES,
  MOCK_SNACK_MENUS,
  MOCK_SCHOOL_GALLERY,
  MOCK_COMMENTS,
  MOCK_CHATS,
  MOCK_EVALUATIONS,
  MOCK_SEMESTER_REPORTS,
  MOCK_ATTENDANCES,
  MOCK_DAILY_REPORTS,
  MOCK_DOCUMENTATION,
  MOCK_PARENT_RESPONSES,
  MOCK_BROADCASTS,
  MOCK_ANNUAL_PROGRAMS,
  MOCK_P5_THEMES,
  MOCK_P5_DIMENSI,
  MOCK_PKG_RUBRIC,
  MOCK_INVENTORY,
  MOCK_BOP_ENTRIES,
  MOCK_RPM_PLANS,
  MOCK_ASSESSMENTS
} from '../data/mockData';
import {
  DEFAULT_PROTA_ITEMS,
  DEFAULT_CP_ELEMENTS,
  DEFAULT_KKTP_CRITERIA,
  DEFAULT_INDICATORS
} from '../utils/curriculumFormat';
import { supabase } from '../supabaseClient';
import { sha256Hex, verifyPassword, toStoredPassword } from '../utils/cloudAuth';
import { prepareMediaForUpload } from '../utils/mediaUtils';
import { getDocType } from '../utils/docTypes';

// Emoji respon cepat orang tua pada setiap postingan media & asesmen guru.
export const REACTION_EMOJIS = ['❤️', '👍', '👏', '😍', '🎉'];

const AppContext = createContext();

const ENV_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const IS_CLOUD_MODE = Boolean(
  supabase && ENV_SUPABASE_URL && !ENV_SUPABASE_URL.includes('placeholder-project')
);

// ─── Multi-Branch (Cabang) ───
const DEFAULT_BRANCH_ID = 'branch-ip';
const normalizeBranch = (item) => item?.branchId || DEFAULT_BRANCH_ID;

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    if (!file || typeof file === 'string') return resolve(file || null);
    // Batasi fallback DataURL untuk berkas <= 2.5 MB agar localStorage tetap ringan
    if (file.size > 2.5 * 1024 * 1024) {
      return resolve(URL.createObjectURL(file));
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve(URL.createObjectURL(file));
    reader.readAsDataURL(file);
  });

// ─── Mapper data aplikasi ↔ baris Supabase ───
const pushRow = async (table, row) => {
  if (!supabase) return;
  try {
    const { error } = await supabase.from(table).upsert(row);
    if (error) console.warn(`Gagal sinkron ${table} (tetap tersimpan lokal):`, error.message);
  } catch (err) {
    console.warn(`Sinkron ${table} gagal (offline?):`, err);
  }
};

const BUCKET_PHOTOS = 'photos';
const BUCKET_GALLERY = 'school-gallery';

const uploadMediaToBucket = async (file, folder, bucket) => {
  if (!file) return null;
  if (typeof file === 'string') return file;
  let targetFile = file;
  try {
    const { file: prepared, error: sizeError } = await prepareMediaForUpload(file);
    if (!sizeError && prepared) targetFile = prepared;
  } catch {
    targetFile = file;
  }

  if (supabase) {
    try {
      const ext = (targetFile.name || 'media.jpg').split('.').pop() || 'jpg';
      const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, targetFile, {
        contentType: targetFile.type || undefined,
        upsert: false,
        cacheControl: '31536000',
      });
      if (!error) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        if (data?.publicUrl && !data.publicUrl.includes('placeholder-project.supabase.co')) {
          return data.publicUrl;
        }
      }
    } catch {
      // Fallback ke penyimpanan lokal (DataURL/ObjectURL)
    }
  }
  return await fileToDataUrl(targetFile);
};

const uploadPhoto = (file, folder = 'misc') => uploadMediaToBucket(file, folder, BUCKET_PHOTOS);
const uploadGalleryPhoto = (file, folder = 'gallery') => uploadMediaToBucket(file, folder, BUCKET_GALLERY);

// Hapus baris di Supabase (best-effort — data lokal tetap dihapus apa pun hasilnya)
const deleteRow = async (table, id) => {
  if (!supabase) return;
  try {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) console.warn(`Gagal hapus ${table} di cloud:`, error.message);
  } catch (err) {
    console.warn(`Hapus ${table} gagal (offline?):`, err);
  }
};

const teacherToRow = (t) => ({
  id: t.id, name: t.name, "roleTitle": t.roleTitle || null, phone: t.phone || null,
  class: null, education: t.education || null, motto: t.motto || null, bio: t.bio || null,
  photo: t.photo || null, color: t.color || null,
  "homeroomClassId": t.homeroomClassId || null, branch_id: t.branchId || null
});
const rowToTeacher = (r) => ({
  id: r.id, name: r.name, roleTitle: r.roleTitle || 'Guru Pendidik', phone: r.phone || '-',
  class: r.class || '', education: r.education || '', motto: r.motto || '', bio: r.bio || '',
  photo: r.photo, color: r.color || '#7B2FBE',
  homeroomClassId: r.homeroomClassId || null, branchId: r.branchId || r.branch_id || undefined
});

const parentToRow = (p) => ({
  id: p.id, name: p.name, phone: p.phone || null, "childIds": p.childIds || [],
  photo: p.photo || null, occupation: p.occupation || null, branch_id: p.branchId || null
});
const rowToParent = (r) => ({
  id: r.id, name: r.name, phone: r.phone || '-', "childIds": r.childIds || [],
  photo: r.photo, occupation: r.occupation || '', branchId: r.branchId || r.branch_id || undefined
});

const childToRow = (c) => ({
  id: c.id, name: c.name, nickname: c.nickname || null, age: c.age || null, class: c.class || null,
  "parentId": c.parentId || null, "teacherId": c.teacherId || null, photo: c.photo || null,
  "birthDate": c.birthDate || null, hobby: c.hobby || null, color: c.color || null,
  "heightCm": c.heightCm ?? null, "weightKg": c.weightKg ?? null, "healthNotes": c.healthNotes || null,
  nis: c.nis || null, nisn: c.nisn || null, gender: c.gender || null,
  "bornPlace": c.bornPlace || null, address: c.address || null,
  "motherName": c.motherName || null, "fatherName": c.fatherName || null, "parentPhone": c.parentPhone || null,
  "classId": c.classId || null, branch_id: c.branchId || null
});
const rowToChild = (r) => ({
  id: r.id, name: r.name, nickname: r.nickname || r.name, age: r.age || '', class: r.class || '',
  parentId: r.parentId || null, teacherId: r.teacherId || null, photo: r.photo,
  birthDate: r.birthDate || null, hobby: r.hobby || '-', color: r.color || '#7B2FBE',
  heightCm: r.heightCm ?? 105, weightKg: r.weightKg ?? 17, healthNotes: r.healthNotes || 'Sehat, aktif, imunisasi lengkap',
  nis: r.nis || '', nisn: r.nisn || '', gender: r.gender || '',
  bornPlace: r.bornPlace || '', address: r.address || '',
  motherName: r.motherName || '', fatherName: r.fatherName || '', parentPhone: r.parentPhone || '',
  classId: r.classId || null, branchId: r.branchId || r.branch_id || undefined
});

const classToRow = (c) => ({
  id: c.id, "branchId": c.branchId, level: c.level, name: c.name,
  "homeroomTeacherId": c.homeroomTeacherId || null, color: c.color || null,
  "ageRange": c.ageRange || null, schedule: c.schedule || null, capacity: c.capacity || 15
});
const rowToClass = (r) => ({
  id: r.id, branchId: r.branchId, level: r.level, name: r.name,
  homeroomTeacherId: r.homeroomTeacherId || null, color: r.color || '#7B2FBE',
  ageRange: r.ageRange || '', schedule: r.schedule || '', capacity: r.capacity || 15
});

const broadcastToRow = (b) => ({
  id: b.id, title: b.title, message: b.message, category: b.category || 'Pengumuman',
  "targetBranchId": b.targetBranchId || 'all', "createdBy": b.createdBy || null,
  "attachmentUrl": b.attachmentUrl || null, "attachmentName": b.attachmentName || null,
  created_at: b.createdAt || new Date().toISOString()
});
const rowToBroadcast = (r) => ({
  id: r.id, title: r.title, message: r.message, category: r.category || 'Pengumuman',
  targetBranchId: r.targetBranchId || 'all', createdBy: r.createdBy || '', createdAt: r.created_at,
  attachmentUrl: r.attachmentUrl || null, attachmentName: r.attachmentName || null
});

// ─── Mapper Laporan Harian / Buku Kenangan / Respon Ortu ───
// Catatan (Fase 5): tidak ada lagi gambar contoh (Unsplash). Bila belum ada media,
// nilai disimpan NULL dan UI menampilkan placeholder lokal "Belum ada foto".

const dailyReportToRow = (r) => ({
  id: r.id, "childId": r.childId, "teacherId": r.teacherId, date: r.date,
  mood: r.mood || null, "mealNotes": r.mealNotes || '', "sleepNotes": r.sleepNotes || '',
  "toiletNotes": r.toiletNotes || '', activities: r.activities || '',
  "teacherNotes": r.teacherNotes || '', "photoUrl": r.photoUrl || null,
  "seenByParentAt": r.seenByParentAt || null, "branchId": r.branchId || null
});
const rowToDailyReport = (r) => ({
  id: r.id, childId: r.childId, teacherId: r.teacherId, date: r.date,
  mood: r.mood || 'Biasa', mealNotes: r.mealNotes || '', sleepNotes: r.sleepNotes || '',
  toiletNotes: r.toiletNotes || '', activities: r.activities || '',
  teacherNotes: r.teacherNotes || '', photoUrl: r.photoUrl || null,
  seenByParentAt: r.seenByParentAt || null, branchId: r.branchId || r.branch_id || undefined
});

const documentationToRow = (d) => ({
  id: d.id, "childIds": d.childIds || [], "classId": d.classId || null,
  "teacherId": d.teacherId, category: d.category || 'KBM', date: d.date,
  caption: d.caption || '', "mediaUrl": d.mediaUrl || null,
  "branchId": d.branchId || null
});
const rowToDocumentation = (r) => ({
  id: r.id, childIds: r.childIds || [], classId: r.classId || null,
  teacherId: r.teacherId, category: r.category || 'KBM', date: r.date,
  caption: r.caption || '', mediaUrl: r.mediaUrl || null,
  branchId: r.branchId || r.branch_id || undefined
});

const parentResponseToRow = (p) => ({
  id: p.id, "targetType": p.targetType, "targetId": p.targetId, "childId": p.childId,
  "parentId": p.parentId, "parentName": p.parentName || null, text: p.text,
  "seenByTeacher": !!p.seenByTeacher, "branchId": p.branchId || null,
  created_at: p.timestamp || new Date().toISOString()
});
const rowToParentResponse = (r) => ({
  id: r.id, targetType: r.targetType, targetId: r.targetId, childId: r.childId,
  parentId: r.parentId, parentName: r.parentName || 'Orang Tua', text: r.text,
  seenByTeacher: !!r.seenByTeacher, branchId: r.branchId || r.branch_id || undefined,
  timestamp: r.created_at || new Date().toISOString()
});

// ─── Mapper fitur penuh cloud (Fase 3 — Langkah 4) ───
const runningTextToRow = (r) => ({ id: r.id, text: r.text, "isActive": r.isActive !== false, priority: r.priority ?? null });
const rowToRunningText = (r) => ({ id: r.id, text: r.text, isActive: r.isActive !== false, priority: r.priority ?? 0 });

const curriculumPlanToRow = (c) => ({ id: c.id, "targetGroup": c.targetGroup || null, semester: c.semester || null, month: c.month || null, theme: c.theme || null, "subTheme": c.subTheme || null, objectives: c.objectives || [], outcomes: c.outcomes || {}, "classId": c.classId || null, "branchId": c.branchId || null });
const rowToCurriculumPlan = (r) => ({ id: r.id, targetGroup: r.targetGroup || '', semester: r.semester || '', month: r.month || '', theme: r.theme || '', subTheme: r.subTheme || '', objectives: r.objectives || [], outcomes: r.outcomes || {}, classId: r.classId || null, branchId: r.branchId || undefined });

// Jadwal harian & menu snack (dapat dikelola Admin dari UI)
const scheduleToRow = (s) => ({ id: s.id, time: s.time || null, activity: s.activity || null, location: s.location || null, "branchId": s.branchId || null });
const rowToSchedule = (r) => ({ id: r.id, time: r.time || '', activity: r.activity || '', location: r.location || '', branchId: r.branchId || undefined });
const snackToRow = (s) => ({ id: s.id, day: s.day || null, menu: s.menu || null, note: s.note || null, "branchId": s.branchId || null });
const rowToSnack = (r) => ({ id: r.id, day: r.day || '', menu: r.menu || '', note: r.note || '', branchId: r.branchId || undefined });

const kbmToRow = (k) => ({ id: k.id, title: k.title, "teacherId": k.teacherId, "targetClass": k.targetClass || null, date: k.date, description: k.description || '', "mediaUrls": k.mediaUrls || [], likes: k.likes ?? 0, "likedByParent": !!k.likedByParent, "taggedChildren": k.taggedChildren || [], "classId": k.classId || null, "branchId": k.branchId || null });
const rowToKbm = (r) => ({ id: r.id, title: r.title, teacherId: r.teacherId, targetClass: r.targetClass || '', date: r.date, description: r.description || '', mediaUrls: r.mediaUrls || [], likes: r.likes ?? 0, likedByParent: !!r.likedByParent, taggedChildren: r.taggedChildren || [], classId: r.classId || null, branchId: r.branchId || undefined });

const eventToRow = (e) => ({ id: e.id, title: e.title, category: e.category || 'Kegiatan', "eventDate": e.eventDate || null, location: e.location || null, description: e.description || null, "bannerUrl": e.bannerUrl || null, gallery: e.gallery || [], "branchId": e.branchId || null });
const rowToEvent = (r) => ({ id: r.id, title: r.title, category: r.category || 'Kegiatan', eventDate: r.eventDate, location: r.location || '', description: r.description || '', bannerUrl: r.bannerUrl || null, gallery: r.gallery || [], branchId: r.branchId || undefined });

const achievementToRow = (a) => ({ id: a.id, title: a.title, category: a.category || 'Prestasi Siswa', "winnerName": a.winnerName || null, date: a.date, description: a.description || null, "trophyPhoto": a.trophyPhoto || null, "branchId": a.branchId || null });
const rowToAchievement = (r) => ({ id: r.id, title: r.title, category: r.category || 'Prestasi Siswa', winnerName: r.winnerName || '', date: r.date, description: r.description || '', trophyPhoto: r.trophyPhoto || null, branchId: r.branchId || undefined });

const galleryToRow = (g) => ({ id: g.id, title: g.title, category: g.category || 'Kegiatan', "mediaUrl": g.mediaUrl, "uploaderName": g.uploaderName || null, "branchId": g.branchId || null, created_at: g.createdAt || new Date().toISOString() });
const rowToGallery = (r) => ({ id: r.id, title: r.title, category: r.category || 'Kegiatan', mediaUrl: r.mediaUrl, uploaderName: r.uploaderName || '', branchId: r.branchId || undefined, createdAt: r.created_at });

const commentToRow = (c) => ({ id: c.id, "targetId": c.targetId, "targetType": c.targetType, "userId": c.userId, "userName": c.userName, "userRole": c.userRole, "userPhoto": c.userPhoto || null, text: c.text || '', "isReaction": !!c.isReaction, emoji: c.emoji || null, "seenByTeacher": !!c.seenByTeacher, "branchId": c.branchId || null, timestamp: c.timestamp || new Date().toISOString() });
const rowToComment = (r) => ({ id: r.id, targetId: r.targetId, targetType: r.targetType, userId: r.userId, userName: r.userName, userRole: r.userRole, userPhoto: r.userPhoto || null, text: r.text || '', isReaction: !!r.isReaction, emoji: r.emoji || null, seenByTeacher: !!r.seenByTeacher, branchId: r.branchId || undefined, timestamp: r.timestamp || r.created_at || new Date().toISOString() });
const chatToRow = (c) => ({ id: c.id, participants: c.participants || [], "childId": c.childId || null, "childName": c.childName || null, "teacherName": c.teacherName || null, "parentName": c.parentName || null, "lastMessage": c.lastMessage || null, "lastTime": c.lastTime || new Date().toISOString(), messages: c.messages || [], "unreadCount": c.unreadCount ?? 0, "branchId": c.branchId || null });
const rowToChat = (r) => ({ id: r.id, participants: r.participants || [], childId: r.childId || null, childName: r.childName || '', teacherName: r.teacherName || '', parentName: r.parentName || '', lastMessage: r.lastMessage || '', lastTime: r.lastTime, messages: r.messages || [], unreadCount: r.unreadCount ?? 0, branchId: r.branchId || undefined });

const evaluationToRow = (e) => ({ id: e.id, "childId": e.childId, "teacherId": e.teacherId, date: e.date, type: e.type || 'Evaluasi Mingguan PAUD', "domainScores": e.domainScores || {}, "anecdotalNotes": e.anecdotalNotes || null, "artworkNotes": e.artworkNotes || null, "recommendation": e.recommendation || null, "branchId": e.branchId || null });
const rowToEvaluation = (r) => ({ id: r.id, childId: r.childId, teacherId: r.teacherId, date: r.date, type: r.type || 'Evaluasi Mingguan PAUD', domainScores: r.domainScores || {}, anecdotalNotes: r.anecdotalNotes || '', artworkNotes: r.artworkNotes || '', recommendation: r.recommendation || '', branchId: r.branchId || undefined });

const semesterReportToRow = (s) => ({
  id: s.id, "childId": s.childId, "academicYear": s.academicYear || null, semester: s.semester || null,
  "evaluationsSummary": s.evaluationsSummary || {}, "teacherNotes": s.teacherNotes || null,
  "attendanceSummary": s.attendanceSummary || {}, "heightWeight": s.heightWeight || null,
  "validationStatus": s.validationStatus || null, "validatedBy": s.validatedBy || null,
  "validatedAt": s.validatedAt || null, "principalNote": s.principalNote || null,
  "branchId": s.branchId || null
});
const rowToSemesterReport = (r) => ({
  id: r.id, childId: r.childId, academicYear: r.academicYear || '', semester: r.semester || '',
  evaluationsSummary: r.evaluationsSummary || {}, teacherNotes: r.teacherNotes || '',
  attendanceSummary: r.attendanceSummary || {}, heightWeight: r.heightWeight || '',
  validationStatus: r.validationStatus || null, validatedBy: r.validatedBy || null,
  validatedAt: r.validatedAt || null, principalNote: r.principalNote || '',
  branchId: r.branchId || undefined
});

const attendanceToRow = (a) => ({ id: a.id, "childId": a.childId, date: a.date, status: a.status, notes: a.notes || null, "branchId": a.branchId || null });
const rowToAttendance = (r) => ({ id: r.id, childId: r.childId, date: r.date, status: r.status, notes: r.notes || '', branchId: r.branchId || undefined });

// Setiap baris kbtk_annual_programs adalah 1 dokumen kurikulum: Prota / ATP-CP / KSP
// (dibedakan oleh kolom "docType").
const annualProgramToRow = (p) => ({ id: p.id, "branchId": p.branchId || null, "docType": p.docType || 'prota', title: p.title, "academicYear": p.academicYear || null, description: p.description || null, "fileUrl": p.fileUrl || null, "fileName": p.fileName || null, "targetTeacherIds": p.targetTeacherIds || [], "createdBy": p.createdBy || null, created_at: p.createdAt || new Date().toISOString() });
const rowToAnnualProgram = (r) => ({ id: r.id, branchId: r.branchId || undefined, docType: r.docType || 'prota', title: r.title, academicYear: r.academicYear || '', description: r.description || '', fileUrl: r.fileUrl || null, fileName: r.fileName || null, targetTeacherIds: r.targetTeacherIds || [], createdBy: r.createdBy || '', createdAt: r.created_at });

const adaptationToRow = (p) => ({ id: p.id, "branchId": p.branchId || null, title: p.title, description: p.description || null, "targetTeacherIds": p.targetTeacherIds || [], "createdBy": p.createdBy || null, created_at: p.createdAt || new Date().toISOString() });
const rowToAdaptation = (r) => ({ id: r.id, branchId: r.branchId || undefined, title: r.title, description: r.description || '', targetTeacherIds: r.targetTeacherIds || [], createdBy: r.createdBy || '', createdAt: r.created_at });

const taskToRow = (t) => ({ id: t.id, "branchId": t.branchId || null, "teacherId": t.teacherId || null, title: t.title, description: t.description || null, category: t.category || 'Pembelajaran', "dueDate": t.dueDate || null, status: t.status || 'belum', created_at: t.createdAt || new Date().toISOString(), updated_at: t.updatedAt || new Date().toISOString() });
const rowToTask = (r) => ({ id: r.id, branchId: r.branchId || undefined, teacherId: r.teacherId || null, title: r.title, description: r.description || '', category: r.category || 'Pembelajaran', dueDate: r.dueDate || null, status: r.status || 'belum', createdAt: r.created_at, updatedAt: r.updated_at });

// ─── Mapper MBOIS Modul 1: Bank CP/TP, Tema P5, RPPH/Modul Ajar ───
const cpElementToRow = (c) => ({ id: c.id, code: c.code || null, element: c.element, cp: c.cp || null, color: c.color || null, tps: c.tps || [], created_at: c.createdAt || new Date().toISOString() });
const rowToCpElement = (r) => ({ id: r.id, code: r.code || '', element: r.element, cp: r.cp || '', color: r.color || '#7B2FBE', tps: r.tps || [], createdAt: r.created_at });

const p5ThemeToRow = (t) => ({ id: t.id, title: t.title, locus: t.locus || null, description: t.description || null, dimensi: t.dimensi || [], color: t.color || null, created_at: t.createdAt || new Date().toISOString() });
const rowToP5Theme = (r) => ({ id: r.id, title: r.title, locus: r.locus || '', description: r.description || '', dimensi: r.dimensi || [], color: r.color || '#EE43A6', createdAt: r.created_at });

const rpphToRow = (p) => ({ id: p.id, "teacherId": p.teacherId || null, "classId": p.classId || null, "branchId": p.branchId || null, type: p.type || 'harian', date: p.date || null, "weekStart": p.weekStart || null, theme: p.theme || null, "subTheme": p.subTheme || null, "cpIds": p.cpIds || [], "tpIds": p.tpIds || [], "p5ThemeIds": p.p5ThemeIds || [], "p5Dimensi": p.p5Dimensi || [], opening: p.opening || '', core: p.core || '', closing: p.closing || '', media: p.media || '', "assessmentPlan": p.assessmentPlan || '', status: p.status || 'draft', created_at: p.createdAt || new Date().toISOString(), updated_at: p.updatedAt || new Date().toISOString() });
const rowToRpph = (r) => ({ id: r.id, teacherId: r.teacherId || null, classId: r.classId || null, branchId: r.branchId || undefined, type: r.type || 'harian', date: r.date || '', weekStart: r.weekStart || '', theme: r.theme || '', subTheme: r.subTheme || '', cpIds: r.cpIds || [], tpIds: r.tpIds || [], p5ThemeIds: r.p5ThemeIds || [], p5Dimensi: r.p5Dimensi || [], opening: r.opening || '', core: r.core || '', closing: r.closing || '', media: r.media || '', assessmentPlan: r.assessmentPlan || '', status: r.status || 'draft', createdAt: r.created_at, updatedAt: r.updated_at });

// ─── Mapper MBOIS Modul 2: Asesmen Harian (4 jenis) ───
const assessmentToRow = (a) => ({
  id: a.id, "childId": a.childId, "teacherId": a.teacherId || null, "classId": a.classId || null,
  "rpmId": a.rpmId || null, "branchId": a.branchId || null, date: a.date, type: a.type || 'anekdot',
  score: a.score || null, notes: a.notes || '', items: a.items || [], "cpIds": a.cpIds || [],
  "tpIds": a.tpIds || [], "indicatorIds": a.indicatorIds || [], "mediaUrls": a.mediaUrls || [],
  "shareToParent": a.shareToParent !== false, created_at: a.createdAt || new Date().toISOString()
});
const rowToAssessment = (r) => ({
  id: r.id, childId: r.childId, teacherId: r.teacherId || null, classId: r.classId || null,
  rpmId: r.rpmId || null, branchId: r.branchId || undefined, date: r.date, type: r.type || 'anekdot',
  score: r.score || null, notes: r.notes || '', items: r.items || [], cpIds: r.cpIds || [],
  tpIds: r.tpIds || [], indicatorIds: r.indicatorIds || [], mediaUrls: r.mediaUrls || [],
  shareToParent: r.shareToParent !== false, createdAt: r.created_at
});

// ─── Mapper Workflow Ramping: Prota, KKTP, Indikator, RPM ───
const protaToRow = (p) => ({
  id: p.id, "branchId": p.branchId || null, "academicYear": p.academicYear || '2026/2027',
  semester: Number(p.semester) === 2 ? 2 : 1, month: p.month || '', "weekRange": p.weekRange || '',
  theme: p.theme || '', "subThemes": p.subThemes || [], "ageGroups": p.ageGroups || ['KB', 'TK-A', 'TK-B'],
  notes: p.notes || '', "updatedBy": p.updatedBy || null, updated_at: p.updatedAt || new Date().toISOString()
});
const rowToProta = (r) => ({
  id: r.id, branchId: r.branchId || undefined, academicYear: r.academicYear || '2026/2027',
  semester: Number(r.semester) === 2 ? 2 : 1, month: r.month || '', weekRange: r.weekRange || '',
  theme: r.theme || '', subThemes: r.subThemes || [], ageGroups: r.ageGroups || ['KB', 'TK-A', 'TK-B'],
  notes: r.notes || '', updatedBy: r.updatedBy || '', updatedAt: r.updated_at || new Date().toISOString()
});

const kktpToRow = (k) => ({
  id: k.id, code: k.code || k.id, label: k.label || '', "fullLabel": k.fullLabel || '',
  stars: k.stars ?? 1, color: k.color || '#7B2FBE', bg: k.bg || '#F3E8FF',
  description: k.description || '', "reportPhrase": k.reportPhrase || ''
});
const rowToKktp = (r) => ({
  id: r.id, code: r.code || r.id, label: r.label || '', fullLabel: r.fullLabel || '',
  stars: r.stars ?? 1, color: r.color || '#7B2FBE', bg: r.bg || '#F3E8FF',
  description: r.description || '', reportPhrase: r.reportPhrase || ''
});

const indicatorToRow = (i) => ({
  id: i.id, "branchId": i.branchId || null, "cpId": i.cpId || 'cp-nabp', "tpId": i.tpId || '',
  code: i.code || '', text: i.text || '', "tpText": i.tpText || '',
  "ageGroup": i.ageGroup || 'Semua', semester: Number(i.semester) === 2 ? 2 : 1
});
const rowToIndicator = (r) => ({
  id: r.id, branchId: r.branchId || undefined, cpId: r.cpId || 'cp-nabp', tpId: r.tpId || '',
  code: r.code || '', text: r.text || '', tpText: r.tpText || '',
  ageGroup: r.ageGroup || 'Semua', semester: Number(r.semester) === 2 ? 2 : 1
});

const rpmToRow = (r) => ({
  id: r.id, "branchId": r.branchId || null, "teacherId": r.teacherId || null, "teacherName": r.teacherName || null,
  "classId": r.classId || null, semester: Number(r.semester) || 1, "weekNumber": Number(r.weekNumber) || 1,
  "weekStart": r.weekStart || null, "protaId": r.protaId || null, theme: r.theme || '', "subTheme": r.subTheme || '',
  "cpIds": r.cpIds || [], "tpIds": r.tpIds || [], "indicatorIds": r.indicatorIds || [],
  "dailyMap": r.dailyMap || {}, activities: r.activities || '', "looseParts": r.looseParts || '',
  "teacherNotes": r.teacherNotes || '', status: r.status || 'submitted',
  "principalFeedback": r.principalFeedback || '', "approvedBy": r.approvedBy || null,
  created_at: r.createdAt || new Date().toISOString(), updated_at: r.updatedAt || new Date().toISOString()
});
const rowToRpm = (r) => ({
  id: r.id, branchId: r.branchId || undefined, teacherId: r.teacherId || null, teacherName: r.teacherName || 'Guru Kelas',
  classId: r.classId || null, semester: Number(r.semester) || 1, weekNumber: Number(r.weekNumber) || 1,
  weekStart: r.weekStart || '', protaId: r.protaId || null, theme: r.theme || '', subTheme: r.subTheme || '',
  cpIds: r.cpIds || [], tpIds: r.tpIds || [], indicatorIds: r.indicatorIds || [],
  dailyMap: r.dailyMap || { Senin: [], Selasa: [], Rabu: [], Kamis: [], Jumat: [] },
  activities: r.activities || '', looseParts: r.looseParts || '', teacherNotes: r.teacherNotes || '',
  status: r.status || 'submitted', principalFeedback: r.principalFeedback || '', approvedBy: r.approvedBy || null,
  createdAt: r.created_at, updatedAt: r.updated_at
});

// ─── Mapper MBOIS Modul 3: Rubrik PKG, Supervisi, Presensi Guru, Jurnal Mengajar ───
const rubricToRow = (i) => ({ id: i.id, category: i.category || 'Pedagogik', indicator: i.indicator });
const rowToRubric = (r) => ({ id: r.id, category: r.category || 'Pedagogik', indicator: r.indicator });

const supervisionToRow = (s) => ({ id: s.id, "teacherId": s.teacherId || null, "branchId": s.branchId || null, date: s.date, type: s.type || 'observasi', rubric: s.rubric || [], notes: s.notes || '', "supervisorName": s.supervisorName || null, status: s.status || 'draft', "classId": s.classId || null, created_at: s.createdAt || new Date().toISOString() });
const rowToSupervision = (r) => ({ id: r.id, teacherId: r.teacherId || null, branchId: r.branchId || undefined, date: r.date, type: r.type || 'observasi', rubric: r.rubric || [], notes: r.notes || '', supervisorName: r.supervisorName || '', status: r.status || 'draft', classId: r.classId || null, createdAt: r.created_at });

const teacherAttendanceToRow = (t) => ({ id: t.id, "teacherId": t.teacherId, "branchId": t.branchId || null, date: t.date, "checkIn": t.checkIn || null, "checkOut": t.checkOut || null, status: t.status || 'Hadir', note: t.note || '' });
const rowToTeacherAttendance = (r) => ({ id: r.id, teacherId: r.teacherId, branchId: r.branchId || undefined, date: r.date, checkIn: r.checkIn || null, checkOut: r.checkOut || null, status: r.status || 'Hadir', note: r.note || '' });

const journalToRow = (j) => ({ id: j.id, "teacherId": j.teacherId, "classId": j.classId || null, "branchId": j.branchId || null, date: j.date, "timeStart": j.timeStart || null, "timeEnd": j.timeEnd || null, topic: j.topic || '', activity: j.activity || '', "studentNotes": j.studentNotes || '', "presentCount": j.presentCount ?? null, created_at: j.createdAt || new Date().toISOString() });
const rowToJournal = (r) => ({ id: r.id, teacherId: r.teacherId, classId: r.classId || null, branchId: r.branchId || undefined, date: r.date, timeStart: r.timeStart || '', timeEnd: r.timeEnd || '', topic: r.topic || '', activity: r.activity || '', studentNotes: r.studentNotes || '', presentCount: r.presentCount ?? null, createdAt: r.created_at });

// ─── Mapper MBOIS Modul 4: Inventaris & Penggunaan BOP ───
const inventoryToRow = (i) => ({ id: i.id, "branchId": i.branchId || null, name: i.name, category: i.category || 'Lainnya', qty: i.qty || 0, unit: i.unit || 'unit', condition: i.condition || 'Baik', year: i.year || null, source: i.source || 'BOP', price: i.price || 0, note: i.note || '' });
const rowToInventory = (r) => ({ id: r.id, branchId: r.branchId || undefined, name: r.name, category: r.category || 'Lainnya', qty: r.qty || 0, unit: r.unit || 'unit', condition: r.condition || 'Baik', year: r.year || null, source: r.source || 'BOP', price: r.price || 0, note: r.note || '' });

const bopToRow = (b) => ({ id: b.id, "branchId": b.branchId || null, date: b.date, category: b.category || 'Lainnya', description: b.description || '', amount: b.amount || 0, month: b.month || null });
const rowToBop = (r) => ({ id: r.id, branchId: r.branchId || undefined, date: r.date, category: r.category || 'Lainnya', description: r.description || '', amount: r.amount || 0, month: r.month || '' });

export function AppProvider({ children }) {
  // Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('kbtk_user_v2');
    const user = saved ? JSON.parse(saved) : null; // tanpa dummy — mulai dari halaman login
    return user ? { ...user, branchId: normalizeBranch(user) } : user;
  });

  // Branch (Cabang) State
  const [branches] = useState(MOCK_BRANCHES);
  const [currentBranchId, setCurrentBranchId] = useState(currentUser?.branchId || DEFAULT_BRANCH_ID);

  const [selectedChildId, setSelectedChildId] = useState(() => {
    const saved = localStorage.getItem('kbtk_selected_child');
    return saved || '';
  });

  // ─── Persistensi Data Terpadu (v4 — Adaptasi Dokumen Otentik TK Islam Plus Arjuna) ───
  const DB_KEY = 'kbtk_db_v4';
  const savedDB = (() => {
    try { return JSON.parse(localStorage.getItem(DB_KEY)) || null; } catch { return null; }
  })();

  const defaultChildren = MOCK_CHILDREN.map((c, idx) => ({
    heightCm: 100 + (idx % 8) * 2,
    weightKg: 15 + (idx % 5),
    healthNotes: 'Sehat, aktif, imunisasi dasar lengkap',
    ...c,
  }));

  const [teachers, setTeachers] = useState(savedDB?.teachers?.length ? savedDB.teachers : (IS_CLOUD_MODE ? [] : MOCK_TEACHERS));
  const [parents, setParents] = useState(savedDB?.parents?.length ? savedDB.parents : (IS_CLOUD_MODE ? [] : MOCK_PARENTS));
  const [childrenList, setChildrenList] = useState(savedDB?.children?.length ? savedDB.children : (IS_CLOUD_MODE ? [] : defaultChildren));
  const [broadcasts, setBroadcasts] = useState(savedDB?.broadcasts || (IS_CLOUD_MODE ? [] : MOCK_BROADCASTS));
  const [runningTexts, setRunningTexts] = useState(savedDB?.runningTexts || []);
  const [curriculumPlans, setCurriculumPlans] = useState(savedDB?.curriculumPlans || []);
  const [dailySchedules, setDailySchedules] = useState(
    savedDB?.dailySchedules || MOCK_DAILY_SCHEDULES.map((s, i) => ({ id: `sched-${i + 1}`, ...s }))
  );
  const [snackMenus, setSnackMenus] = useState(
    savedDB?.snackMenus || MOCK_SNACK_MENUS.map((s, i) => ({ id: `snack-${i + 1}`, ...s }))
  );
  const [kbmActivities, setKbmActivities] = useState(savedDB?.kbmActivities || []);
  const [schoolEvents, setSchoolEvents] = useState(savedDB?.schoolEvents || []);
  const [achievements, setAchievements] = useState(savedDB?.achievements || []);
  const [schoolGallery, setSchoolGallery] = useState(savedDB?.schoolGallery || (IS_CLOUD_MODE ? [] : MOCK_SCHOOL_GALLERY));
  const [comments, setComments] = useState(savedDB?.comments || (IS_CLOUD_MODE ? [] : MOCK_COMMENTS));
  const [chats, setChats] = useState(savedDB?.chats || (IS_CLOUD_MODE ? [] : MOCK_CHATS));
  const [evaluations, setEvaluations] = useState(savedDB?.evaluations || (IS_CLOUD_MODE ? [] : MOCK_EVALUATIONS));
  const [semesterReports, setSemesterReports] = useState(savedDB?.semesterReports || (IS_CLOUD_MODE ? [] : MOCK_SEMESTER_REPORTS));
  const [attendances, setAttendances] = useState(savedDB?.attendances || (IS_CLOUD_MODE ? [] : MOCK_ATTENDANCES));
  const [classes, setClasses] = useState(savedDB?.classes || (IS_CLOUD_MODE ? [] : MOCK_CLASSES));
  const [dailyReports, setDailyReports] = useState(savedDB?.dailyReports || (IS_CLOUD_MODE ? [] : MOCK_DAILY_REPORTS));
  const [documentation, setDocumentation] = useState(savedDB?.documentation || (IS_CLOUD_MODE ? [] : MOCK_DOCUMENTATION));
  const [parentResponses, setParentResponses] = useState(savedDB?.parentResponses || (IS_CLOUD_MODE ? [] : MOCK_PARENT_RESPONSES));

  // ─── 4 Pilar Kurikulum Kepala Sekolah (Prota, CP-ATP, KKTP, Indikator) + Dokumen ───
  const [annualPrograms, setAnnualPrograms] = useState(savedDB?.annualPrograms?.length ? savedDB.annualPrograms : MOCK_ANNUAL_PROGRAMS);
  const [protaItems, setProtaItems] = useState(savedDB?.protaItems?.length ? savedDB.protaItems : DEFAULT_PROTA_ITEMS);
  const [cpElements, setCpElements] = useState(savedDB?.cpElements?.length ? savedDB.cpElements : DEFAULT_CP_ELEMENTS);
  const [kktpCriteria, setKktpCriteria] = useState(savedDB?.kktpCriteria?.length ? savedDB.kktpCriteria : DEFAULT_KKTP_CRITERIA);
  const [indicators, setIndicators] = useState(savedDB?.indicators?.length ? savedDB.indicators : DEFAULT_INDICATORS);

  // ─── RPM Mingguan Guru (Drag & Drop + Centang) & Asesmen Otentik ───
  const [rpmPlans, setRpmPlans] = useState(savedDB?.rpmPlans || (IS_CLOUD_MODE ? [] : MOCK_RPM_PLANS));
  const [rpphPlans, setRpphPlans] = useState(savedDB?.rpphPlans || []);
  const [assessments, setAssessments] = useState(savedDB?.assessments || (IS_CLOUD_MODE ? [] : MOCK_ASSESSMENTS));

  // State kompatibilitas modul lama
  const [curriculumAdaptations, setCurriculumAdaptations] = useState(savedDB?.curriculumAdaptations || []);
  const [principalTasks, setPrincipalTasks] = useState(savedDB?.principalTasks || []);
  const [p5Themes, setP5Themes] = useState(savedDB?.p5Themes || MOCK_P5_THEMES);
  const [pkgRubric, setPkgRubric] = useState(savedDB?.pkgRubric || MOCK_PKG_RUBRIC);
  const [supervisions, setSupervisions] = useState(savedDB?.supervisions || []);
  const [teacherAttendances, setTeacherAttendances] = useState(savedDB?.teacherAttendances || []);
  const [teachingJournals, setTeachingJournals] = useState(savedDB?.teachingJournals || []);
  const [inventory, setInventory] = useState(savedDB?.inventory || (IS_CLOUD_MODE ? [] : MOCK_INVENTORY));
  const [bopEntries, setBopEntries] = useState(savedDB?.bopEntries || (IS_CLOUD_MODE ? [] : MOCK_BOP_ENTRIES));

  // Toast Notification State
  const [toast, setToast] = useState(null);

  const [userAccounts, setUserAccounts] = useState(
    savedDB?.userAccounts?.length ? savedDB.userAccounts : (IS_CLOUD_MODE ? [] : MOCK_USER_ACCOUNTS)
  );

  // Simpan seluruh state ke localStorage agar interaktif penuh di localhost
  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify({
        userAccounts, teachers, parents, children: childrenList, classes, broadcasts,
        annualPrograms, protaItems, cpElements, kktpCriteria, indicators,
        rpmPlans, rpphPlans, assessments,
        curriculumAdaptations, principalTasks,
        runningTexts, curriculumPlans, kbmActivities, schoolEvents, achievements,
        schoolGallery, comments, chats, evaluations, semesterReports, attendances,
        dailyReports, documentation, parentResponses,
        p5Themes, pkgRubric, supervisions, teacherAttendances, teachingJournals,
        inventory, bopEntries, dailySchedules, snackMenus
      }));
    } catch (err) {
      console.warn('Penyimpanan localStorage penuh atau dibatasi:', err);
    }
  }, [userAccounts, teachers, parents, childrenList, classes, broadcasts,
      annualPrograms, protaItems, cpElements, kktpCriteria, indicators,
      rpmPlans, rpphPlans, assessments,
      curriculumAdaptations, principalTasks,
      runningTexts, curriculumPlans, kbmActivities, schoolEvents, achievements,
      schoolGallery, comments, chats, evaluations, semesterReports, attendances,
      dailyReports, documentation, parentResponses,
      p5Themes, pkgRubric, supervisions, teacherAttendances, teachingJournals,
      inventory, bopEntries, dailySchedules, snackMenus]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // ─── Sinkronisasi akun ke Supabase (Fase 3 — Langkah 1) ───
  // Password disimpan sebagai hash SHA-256 (plaintext tidak pernah ke cloud).
  // Jika Supabase tidak terjangkau, akun tetap tersimpan lokal (localStorage).
  const syncAccountToCloud = async (acc) => {
    if (!supabase) return;
    try {
      const hash = await toStoredPassword(acc.password);
      const { error } = await supabase.from('kbtk_user_accounts').upsert({
        id: acc.id,
        username: acc.username,
        password: hash,
        role: acc.role,
        name: acc.name || null,
        userId: acc.userId || null,
        isActive: acc.isActive !== false,
        branchId: acc.branchId || null
      });
      if (error) {
        console.warn('Gagal sinkron akun ke Supabase (tetap tersimpan lokal):', error.message);
        showToast('Akun tersimpan lokal, tapi sinkron ke cloud GAGAL (cek blok SQL/oneksi).', 'error');
      }
    } catch (err) {
      console.warn('Sinkron akun ke Supabase gagal (offline?):', err);
      showToast('Akun tersimpan lokal (offline) — akan hilang jika localStorage dibersihkan.', 'error');
    }
  };

  // ─── Sinkronisasi dua arah saat startup ───
  useEffect(() => {
    if (!IS_CLOUD_MODE) return;
    const mergeTable = async (table, localRows, toRow, fromRow, setState, sorter, cloudAuthoritative = false) => {
      try {
        const { data, error } = await supabase.from(table).select('*');
        if (error) { console.warn(`Merge ${table} gagal:`, error.message); return; }
        const cloudRows = data || [];
        if (cloudAuthoritative) {
          const mapped = cloudRows.map(fromRow);
          setState(sorter ? [...mapped].sort(sorter) : mapped);
          return;
        }
        const cloudIds = new Set(cloudRows.map(r => r.id));
        const localMap = new Map(localRows.map(r => [r.id, r]));
        const localOnly = localRows.filter(r => !cloudIds.has(r.id));
        if (localOnly.length) {
          const rows = await Promise.all(localOnly.map(toRow));
          const { error: upErr } = await supabase.from(table).upsert(rows);
          if (upErr) console.warn(`Push data lokal ${table} gagal:`, upErr.message);
        }
        if (cloudRows.length) {
          const merged = [
            ...cloudRows.map(r => ({ ...(localMap.get(r.id) || {}), ...fromRow(r) })),
            ...localOnly,
          ];
          setState(sorter ? [...merged].sort(sorter) : merged);
        }
      } catch (err) {
        console.warn(`Sinkronisasi ${table} dilewati (offline?):`, err);
      }
    };

    (async () => {
      await mergeTable('kbtk_teachers', teachers, teacherToRow, rowToTeacher, setTeachers, null, true);
      await mergeTable('kbtk_parents', parents, parentToRow, rowToParent, setParents, null, true);
      await mergeTable('kbtk_children', childrenList, childToRow, rowToChild, setChildrenList,
        (a, b) => String(a.name || '').localeCompare(String(b.name || '')), true);
      await mergeTable('kbtk_classes', classes, classToRow, rowToClass, setClasses, null, true);
      await mergeTable('kbtk_broadcasts', broadcasts, broadcastToRow, rowToBroadcast, setBroadcasts,
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt), true);
      // Akun: password lokal di-hash dulu sebelum dikirim ke cloud
      await mergeTable('kbtk_user_accounts', userAccounts,
        async (a) => ({
          id: a.id, username: a.username, password: await toStoredPassword(a.password),
          role: a.role, name: a.name || null, userId: a.userId || null,
          isActive: a.isActive !== false, branchId: a.branchId || null
        }),
        (r) => ({
          id: r.id, username: r.username, password: r.password, role: r.role,
          userId: r.userId || r.id, branchId: r.branchId || r.branch_id || undefined,
          isActive: r.isActive !== false, name: r.name || r.username
        }),
        setUserAccounts, null, true);
      // Fase 3 — Langkah 3: konten "Perjalanan Belajar Ananda" lintas perangkat.
      // Diletakkan setelah teachers/parents/children karena ketiganya adalah
      // target FK ("teacherId", "childId", "parentId") tabel-tabel di bawah.
      await mergeTable('kbtk_daily_reports', dailyReports, dailyReportToRow, rowToDailyReport,
        setDailyReports, (a, b) => String(b.date).localeCompare(String(a.date)), true);
      await mergeTable('kbtk_documentation', documentation, documentationToRow, rowToDocumentation,
        setDocumentation, (a, b) => String(b.date).localeCompare(String(a.date)), true);
      await mergeTable('kbtk_parent_responses', parentResponses, parentResponseToRow, rowToParentResponse,
        setParentResponses, (a, b) => new Date(b.timestamp) - new Date(a.timestamp), true);
      // ─── Fase 3 — Langkah 4: sinkron penuh semua fitur ───
      await mergeTable('kbtk_running_texts', runningTexts, runningTextToRow, rowToRunningText,
        setRunningTexts, (a, b) => (a.priority || 0) - (b.priority || 0), true);
      await mergeTable('kbtk_curriculum_plans', curriculumPlans, curriculumPlanToRow, rowToCurriculumPlan, setCurriculumPlans, null, true);
      await mergeTable('kbtk_daily_schedules', dailySchedules, scheduleToRow, rowToSchedule,
        setDailySchedules, (a, b) => String(a.time || '').localeCompare(String(b.time || '')));
      await mergeTable('kbtk_snack_menus', snackMenus, snackToRow, rowToSnack, setSnackMenus);
      await mergeTable('kbtk_kbm_activities', kbmActivities, kbmToRow, rowToKbm,
        setKbmActivities, (a, b) => String(b.date).localeCompare(String(a.date)), true);
      await mergeTable('kbtk_school_events', schoolEvents, eventToRow, rowToEvent,
        setSchoolEvents, (a, b) => String(b.eventDate || '').localeCompare(String(a.eventDate || '')), true);
      await mergeTable('kbtk_achievements', achievements, achievementToRow, rowToAchievement,
        setAchievements, (a, b) => String(b.date || '').localeCompare(String(a.date || '')), true);
      await mergeTable('kbtk_school_gallery', schoolGallery, galleryToRow, rowToGallery,
        setSchoolGallery, (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0), true);
      await mergeTable('kbtk_comments', comments, commentToRow, rowToComment,
        setComments, (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0), true);
      await mergeTable('kbtk_chats', chats, chatToRow, rowToChat,
        setChats, (a, b) => new Date(b.lastTime || 0) - new Date(a.lastTime || 0), true);
      await mergeTable('kbtk_evaluations', evaluations, evaluationToRow, rowToEvaluation,
        setEvaluations, (a, b) => String(b.date).localeCompare(String(a.date)), true);
      await mergeTable('kbtk_semester_reports', semesterReports, semesterReportToRow, rowToSemesterReport, setSemesterReports, null, true);
      await mergeTable('kbtk_attendances', attendances, attendanceToRow, rowToAttendance,
        setAttendances, (a, b) => String(b.date).localeCompare(String(a.date)), true);
      await mergeTable('kbtk_annual_programs', annualPrograms, annualProgramToRow, rowToAnnualProgram,
        setAnnualPrograms, (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      await mergeTable('kbtk_curriculum_adaptations', curriculumAdaptations, adaptationToRow, rowToAdaptation,
        setCurriculumAdaptations, (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0), true);
      await mergeTable('kbtk_principal_tasks', principalTasks, taskToRow, rowToTask,
        setPrincipalTasks, (a, b) => String(a.dueDate || '9999').localeCompare(String(b.dueDate || '9999')), true);
      // ─── MBOIS Modul 1: Perencanaan Pembelajaran (CP/TP, P5, RPPH) ───
      await mergeTable('kbtk_prota_items', protaItems, protaToRow, rowToProta, setProtaItems);
      await mergeTable('kbtk_kktp_criteria', kktpCriteria, kktpToRow, rowToKktp, setKktpCriteria);
      await mergeTable('kbtk_indicators', indicators, indicatorToRow, rowToIndicator, setIndicators);
      await mergeTable('kbtk_rpm_plans', rpmPlans, rpmToRow, rowToRpm,
        setRpmPlans, (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0), true);
      await mergeTable('kbtk_cp_elements', cpElements, cpElementToRow, rowToCpElement, setCpElements);
      await mergeTable('kbtk_p5_themes', p5Themes, p5ThemeToRow, rowToP5Theme, setP5Themes);
      await mergeTable('kbtk_rpph_plans', rpphPlans, rpphToRow, rowToRpph,
        setRpphPlans, (a, b) => String(b.date || b.weekStart || '').localeCompare(String(a.date || a.weekStart || '')), true);
      // ─── MBOIS Modul 2–4 ───
      await mergeTable('kbtk_assessments', assessments, assessmentToRow, rowToAssessment,
        setAssessments, (a, b) => String(b.date || '').localeCompare(String(a.date || '')), true);
      await mergeTable('kbtk_pkg_rubric', pkgRubric, rubricToRow, rowToRubric, setPkgRubric);
      await mergeTable('kbtk_supervisions', supervisions, supervisionToRow, rowToSupervision,
        setSupervisions, (a, b) => String(b.date || '').localeCompare(String(a.date || '')), true);
      await mergeTable('kbtk_teacher_attendances', teacherAttendances, teacherAttendanceToRow, rowToTeacherAttendance,
        setTeacherAttendances, (a, b) => String(b.date || '').localeCompare(String(a.date || '')), true);
      await mergeTable('kbtk_teaching_journals', teachingJournals, journalToRow, rowToJournal,
        setTeachingJournals, (a, b) => String(b.date || '').localeCompare(String(a.date || '')), true);
      await mergeTable('kbtk_inventory', inventory, inventoryToRow, rowToInventory, setInventory, null, true);
      await mergeTable('kbtk_bop_entries', bopEntries, bopToRow, rowToBop,
        setBopEntries, (a, b) => String(b.date || '').localeCompare(String(a.date || '')), true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Login & Auth Handler
  // Langkah 1 Fase 3: cek akun di Supabase dulu (password hash SHA-256),
  // fallback ke akun lokal (mock + akun yang dibuat admin di device ini).
  const login = async (username, password) => {
    let foundAcc = null;

    // 1) Akun nyata dari Supabase (bisa dipakai lintas perangkat)
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('kbtk_user_accounts')
          .select('*')
          .ilike('username', username.trim())
          .limit(1);
        if (!error && data && data.length > 0) {
          const row = data[0];
          if (await verifyPassword(password, row.password)) {
            foundAcc = {
              id: row.id,
              username: row.username,
              password,
              role: row.role,
              userId: row.userId || row.id,
              branchId: row.branchId || row.branch_id || undefined,
              isActive: row.isActive !== false,
              name: row.name || row.username
            };
          }
        }
      } catch (err) {
        console.warn('Login via Supabase gagal, fallback ke akun lokal:', err);
      }
    }

    // 2) Fallback: akun lokal hanya bila bukan mode cloud
    if (!foundAcc && !IS_CLOUD_MODE) {
      const localAcc = userAccounts.find(
        acc => acc.username.toLowerCase() === username.trim().toLowerCase()
      );
      if (localAcc && await verifyPassword(password, localAcc.password)) foundAcc = localAcc;
    }

    if (!foundAcc) {
      showToast('Username atau password salah!', 'error');
      return false;
    }
    if (foundAcc.isActive === false) {
      showToast('Akun ini sedang dinonaktifkan. Silakan hubungi admin sekolah.', 'error');
      return false;
    }

    // Cabang ditentukan OTOMATIS dari akun yang login (isolasi per cabang)
    const branchId = normalizeBranch(foundAcc);
    let userDetails = { ...foundAcc, branchId };
    setCurrentBranchId(branchId);
    if (foundAcc.role === 'teacher') {
      const t = teachers.find(item => item.id === foundAcc.userId);
      if (t) userDetails = { ...userDetails, ...t };
    } else if (foundAcc.role === 'parent') {
      const p = parents.find(item => item.id === foundAcc.userId);
      if (p) {
        userDetails = { ...userDetails, ...p };
        if (p.childIds && p.childIds.length > 0) {
          setSelectedChildId(p.childIds[0]);
          localStorage.setItem('kbtk_selected_child', p.childIds[0]);
        }
      }
    }

    setCurrentUser(userDetails);
    localStorage.setItem('kbtk_user_v2', JSON.stringify(userDetails));
    showToast(`Selamat datang kembali, ${userDetails.name || userDetails.username}!`, 'success');
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('kbtk_user_v2');
    showToast('Anda telah keluar dari aplikasi.', 'info');
  };

  // Running Text Management
  const addRunningText = (text) => {
    const newItem = { id: `rt-${Date.now()}`, text, isActive: true, priority: runningTexts.length + 1 };
    setRunningTexts(prev => [...prev, newItem]);
    pushRow('kbtk_running_texts', runningTextToRow(newItem)); // Langkah 4: sinkron ke Supabase
    showToast('Running text pengumuman baru berhasil ditambahkan.');
  };

  const toggleRunningText = (id) => {
    const target = runningTexts.find(item => item.id === id);
    if (!target) return;
    const updated = { ...target, isActive: !target.isActive };
    setRunningTexts(prev => prev.map(item => (item.id === id ? updated : item)));
    pushRow('kbtk_running_texts', runningTextToRow(updated));
  };

  const deleteRunningText = (id) => {
    setRunningTexts(prev => prev.filter(item => item.id !== id));
    deleteRow('kbtk_running_texts', id);
    showToast('Running text dihapus.');
  };

  // Curriculum Plan CRUD
  const addCurriculumPlan = (planData) => {
    const newPlan = { id: `curr-${Date.now()}`, branchId: currentUser?.branchId || currentBranchId, ...planData };
    setCurriculumPlans(prev => [newPlan, ...prev]);
    pushRow('kbtk_curriculum_plans', curriculumPlanToRow(newPlan)); // Langkah 4: sinkron ke Supabase
    showToast('Program Kerja Kurikulum baru berhasil disimpan.');
  };

  const updateCurriculumPlan = (id, patch) => {
    const target = curriculumPlans.find(p => p.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setCurriculumPlans(prev => prev.map(p => (p.id === id ? updated : p)));
    pushRow('kbtk_curriculum_plans', curriculumPlanToRow(updated));
    showToast('Program Kerja Kurikulum diperbarui.');
  };

  const deleteCurriculumPlan = (id) => {
    setCurriculumPlans(prev => prev.filter(p => p.id !== id));
    deleteRow('kbtk_curriculum_plans', id);
    showToast('Program Kerja Kurikulum dihapus.', 'info');
  };

  // ─── Jadwal Harian & Menu Snack (dikelola Admin/Wali Kelas) ───
  const addDailySchedule = (data) => {
    if (!String(data.activity || '').trim()) { showToast('Nama kegiatan wajib diisi.', 'error'); return; }
    const newItem = {
      id: `sched-${Date.now()}`,
      branchId: currentUser?.branchId || currentBranchId,
      time: data.time || '', activity: data.activity, location: data.location || ''
    };
    setDailySchedules(prev => [...prev, newItem]);
    pushRow('kbtk_daily_schedules', scheduleToRow(newItem));
    showToast('Jadwal harian ditambahkan.');
  };

  const updateDailySchedule = (id, patch) => {
    const target = dailySchedules.find(s => s.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setDailySchedules(prev => prev.map(s => (s.id === id ? updated : s)));
    pushRow('kbtk_daily_schedules', scheduleToRow(updated));
    showToast('Jadwal harian diperbarui.');
  };

  const deleteDailySchedule = (id) => {
    setDailySchedules(prev => prev.filter(s => s.id !== id));
    deleteRow('kbtk_daily_schedules', id);
    showToast('Jadwal harian dihapus.', 'info');
  };

  const addSnackMenu = (data) => {
    if (!String(data.menu || '').trim()) { showToast('Menu snack wajib diisi.', 'error'); return; }
    const newItem = {
      id: `snack-${Date.now()}`,
      branchId: currentUser?.branchId || currentBranchId,
      day: data.day || '', menu: data.menu, note: data.note || ''
    };
    setSnackMenus(prev => [...prev, newItem]);
    pushRow('kbtk_snack_menus', snackToRow(newItem));
    showToast('Menu snack ditambahkan.');
  };

  const updateSnackMenu = (id, patch) => {
    const target = snackMenus.find(s => s.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setSnackMenus(prev => prev.map(s => (s.id === id ? updated : s)));
    pushRow('kbtk_snack_menus', snackToRow(updated));
    showToast('Menu snack diperbarui.');
  };

  const deleteSnackMenu = (id) => {
    setSnackMenus(prev => prev.filter(s => s.id !== id));
    deleteRow('kbtk_snack_menus', id);
    showToast('Menu snack dihapus.', 'info');
  };

  // ═══ MBOIS Modul 1: Bank Data CP / TP ═══
  const addCpElement = (data) => {
    const item = {
      id: `cp-${Date.now()}`, code: data.code || '', element: data.element,
      cp: data.cp || '', color: data.color || '#7B2FBE', tps: data.tps || [],
      createdAt: new Date().toISOString()
    };
    setCpElements(prev => [...prev, item]);
    pushRow('kbtk_cp_elements', cpElementToRow(item));
    showToast(`Elemen CP “${item.element}” tersimpan.`);
    return item;
  };

  const updateCpElement = (id, patch) => {
    const target = cpElements.find(c => c.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setCpElements(prev => prev.map(c => (c.id === id ? updated : c)));
    pushRow('kbtk_cp_elements', cpElementToRow(updated));
    showToast('Elemen CP diperbarui.');
  };

  const deleteCpElement = (id) => {
    setCpElements(prev => prev.filter(c => c.id !== id));
    deleteRow('kbtk_cp_elements', id);
    showToast('Elemen CP dihapus.', 'info');
  };

  const addTp = (cpId, tp) => {
    if (!String(tp.text || '').trim()) return;
    const target = cpElements.find(c => c.id === cpId);
    if (!target) return;
    const item = {
      id: `tp-${Date.now()}`, text: String(tp.text).trim(),
      ageGroup: tp.ageGroup || 'TK-A', semester: Number(tp.semester) || 1
    };
    const updated = { ...target, tps: [...(target.tps || []), item] };
    setCpElements(prev => prev.map(c => (c.id === cpId ? updated : c)));
    pushRow('kbtk_cp_elements', cpElementToRow(updated));
    showToast('Tujuan Pembelajaran (TP) ditambahkan.');
  };

  const deleteTp = (cpId, tpId) => {
    const target = cpElements.find(c => c.id === cpId);
    if (!target) return;
    const updated = { ...target, tps: (target.tps || []).filter(t => t.id !== tpId) };
    setCpElements(prev => prev.map(c => (c.id === cpId ? updated : c)));
    pushRow('kbtk_cp_elements', cpElementToRow(updated));
    showToast('TP dihapus.', 'info');
  };

  // ═══ MBOIS Modul 1: Tema P5 Kearifan Lokal ═══
  const addP5Theme = (data) => {
    const item = {
      id: `p5-${Date.now()}`, title: data.title, locus: data.locus || '',
      description: data.description || '', dimensi: data.dimensi || [],
      color: data.color || '#EE43A6', createdAt: new Date().toISOString()
    };
    setP5Themes(prev => [...prev, item]);
    pushRow('kbtk_p5_themes', p5ThemeToRow(item));
    showToast(`Tema P5 “${item.title}” tersimpan.`);
    return item;
  };

  const updateP5Theme = (id, patch) => {
    const target = p5Themes.find(t => t.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setP5Themes(prev => prev.map(t => (t.id === id ? updated : t)));
    pushRow('kbtk_p5_themes', p5ThemeToRow(updated));
    showToast('Tema P5 diperbarui.');
  };

  const deleteP5Theme = (id) => {
    setP5Themes(prev => prev.filter(t => t.id !== id));
    deleteRow('kbtk_p5_themes', id);
    showToast('Tema P5 dihapus.', 'info');
  };

  // ═══ MBOIS Modul 1: RPPH / Modul Ajar ═══
  const addRpphPlan = (data) => {
    const now = new Date().toISOString();
    const item = {
      id: `rpph-${Date.now()}`,
      teacherId: currentUser?.userId || currentUser?.id,
      branchId: currentUser?.branchId || currentBranchId,
      type: 'harian',
      status: 'draft',
      cpIds: [], tpIds: [], p5ThemeIds: [], p5Dimensi: [],
      createdAt: now,
      updatedAt: now,
      ...data
    };
    setRpphPlans(prev => [item, ...prev]);
    pushRow('kbtk_rpph_plans', rpphToRow(item));
    showToast(item.status === 'final'
      ? 'RPPH ditandai FINAL & siap disupervisi Kepala Sekolah.'
      : 'RPPH / Modul Ajar tersimpan sebagai draft.');
    return item;
  };

  const updateRpphPlan = (id, patch) => {
    const target = rpphPlans.find(p => p.id === id);
    if (!target) return;
    const updated = { ...target, ...patch, updatedAt: new Date().toISOString() };
    setRpphPlans(prev => prev.map(p => (p.id === id ? updated : p)));
    pushRow('kbtk_rpph_plans', rpphToRow(updated));
    showToast(patch.status === 'final' ? 'RPPH ditandai FINAL.' : 'RPPH diperbarui.');
    return updated;
  };

  const deleteRpphPlan = (id) => {
    setRpphPlans(prev => prev.filter(p => p.id !== id));
    deleteRow('kbtk_rpph_plans', id);
    showToast('RPPH dihapus.', 'info');
  };

  // ═══ WORKFLOW BARU: 4 PILAR KURIKULUM KEPALA SEKOLAH ═══
  // 1) PROTA (Program Tahunan)
  const addProtaItem = (data) => {
    if (!String(data.theme || '').trim()) {
      showToast('Tema Prota wajib diisi.', 'error');
      return null;
    }
    const item = {
      id: `prota-it-${Date.now()}`,
      branchId: currentUser?.branchId || currentBranchId,
      academicYear: data.academicYear || '2026/2027',
      semester: Number(data.semester) === 2 ? 2 : 1,
      month: data.month || 'Bulan Berjalan',
      weekRange: data.weekRange || 'Minggu 1–4',
      theme: String(data.theme).trim(),
      subThemes: Array.isArray(data.subThemes)
        ? data.subThemes
        : String(data.subThemes || '').split(/[,|]/).map(s => s.trim()).filter(Boolean),
      ageGroups: Array.isArray(data.ageGroups) && data.ageGroups.length ? data.ageGroups : ['KB', 'TK-A', 'TK-B'],
      notes: data.notes || '',
      updatedBy: currentUser?.name || 'Kepala Sekolah',
      updatedAt: new Date().toISOString(),
    };
    setProtaItems(prev => [...prev, item]);
    pushRow('kbtk_prota_items', protaToRow(item));
    showToast(`Tema Prota "${item.theme}" berhasil ditambahkan ke dashboard Guru.`);
    return item;
  };

  const updateProtaItem = (id, patch) => {
    setProtaItems(prev => prev.map(p => {
      if (p.id !== id) return p;
      const updated = { ...p, ...patch, updatedAt: new Date().toISOString() };
      pushRow('kbtk_prota_items', protaToRow(updated));
      return updated;
    }));
    showToast('Item Prota diperbarui.');
  };

  const deleteProtaItem = (id) => {
    setProtaItems(prev => prev.filter(p => p.id !== id));
    deleteRow('kbtk_prota_items', id);
    showToast('Item Prota dihapus.', 'info');
  };

  const importProtaItems = (items = [], replace = false) => {
    if (!items.length) return 0;
    const stamped = items.map(it => ({ ...it, branchId: currentBranchId, updatedAt: new Date().toISOString() }));
    setProtaItems(prev => (replace ? stamped : [...prev, ...stamped]));
    stamped.forEach(it => pushRow('kbtk_prota_items', protaToRow(it)));
    showToast(`${stamped.length} tema Prota berhasil diimpor & aktif di dashboard Guru!`);
    return stamped.length;
  };

  // 2) CP-ATP Import massal
  const importCpAtpItems = (rows = []) => {
    if (!rows.length) return 0;
    setCpElements(prev => prev.map(cp => {
      const incoming = rows
        .filter(r => r.cpId === cp.id)
        .map(r => ({ id: r.id, code: r.code, text: r.text, ageGroup: r.ageGroup || 'Semua', semester: r.semester || 1 }));
      if (!incoming.length) return cp;
      const updated = { ...cp, tps: [...(cp.tps || []), ...incoming] };
      pushRow('kbtk_cp_elements', cpElementToRow(updated));
      return updated;
    }));
    showToast(`${rows.length} butir ATP berhasil dikonversi ke Bank Kurikulum Guru!`);
    return rows.length;
  };

  // 3) KKTP (Kriteria Ketercapaian Tujuan Pembelajaran)
  const updateKktpCriterion = (id, patch) => {
    setKktpCriteria(prev => prev.map(k => {
      if (k.id !== id) return k;
      const updated = { ...k, ...patch };
      pushRow('kbtk_kktp_criteria', kktpToRow(updated));
      return updated;
    }));
    showToast('Kriteria KKTP diperbarui & tersinkron ke instrumen Asesmen Guru.');
  };

  const importKktpItems = (items = []) => {
    if (!items.length) return 0;
    setKktpCriteria(items);
    items.forEach(it => pushRow('kbtk_kktp_criteria', kktpToRow(it)));
    showToast(`${items.length} level KKTP diperbarui dari template.`);
    return items.length;
  };

  // 4) INDIKATOR (Kartu Blok Siap Drag & Drop / Centang untuk Guru)
  const addIndicator = (data) => {
    if (!String(data.text || '').trim()) {
      showToast('Teks indikator wajib diisi.', 'error');
      return null;
    }
    const cpObj = cpElements.find(c => c.id === data.cpId) || cpElements[0];
    const item = {
      id: `ind-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      branchId: currentUser?.branchId || currentBranchId,
      cpId: cpObj?.id || 'cp-nabp',
      tpId: data.tpId || cpObj?.tps?.[0]?.id || '',
      code: data.code?.trim() || `${cpObj?.code || 'IND'}-${indicators.length + 1}`,
      text: String(data.text).trim(),
      ageGroup: data.ageGroup || 'Semua',
      semester: Number(data.semester) === 2 ? 2 : 1,
    };
    setIndicators(prev => [item, ...prev]);
    pushRow('kbtk_indicators', indicatorToRow(item));
    showToast(`Indikator baru ditambahkan — siap dicentang / di-drag Guru!`);
    return item;
  };

  const updateIndicator = (id, patch) => {
    setIndicators(prev => prev.map(i => {
      if (i.id !== id) return i;
      const updated = { ...i, ...patch };
      pushRow('kbtk_indicators', indicatorToRow(updated));
      return updated;
    }));
    showToast('Indikator diperbarui.');
  };

  const deleteIndicator = (id) => {
    setIndicators(prev => prev.filter(i => i.id !== id));
    deleteRow('kbtk_indicators', id);
    showToast('Indikator dihapus.', 'info');
  };

  const importIndicators = (items = [], replace = false) => {
    if (!items.length) return 0;
    const stamped = items.map(it => ({ ...it, branchId: currentBranchId }));
    setIndicators(prev => (replace ? stamped : [...stamped, ...prev]));
    stamped.forEach(it => pushRow('kbtk_indicators', indicatorToRow(it)));
    showToast(`${stamped.length} Kartu Indikator siap dipakai Drag & Drop oleh Guru!`);
    return stamped.length;
  };

  // Reset / Muat Standar Nasional Kurikulum Merdeka PAUD (1 Klik)
  const resetToNationalStandard = () => {
    setProtaItems(DEFAULT_PROTA_ITEMS);
    setCpElements(DEFAULT_CP_ELEMENTS);
    setKktpCriteria(DEFAULT_KKTP_CRITERIA);
    setIndicators(DEFAULT_INDICATORS);
    DEFAULT_PROTA_ITEMS.forEach(it => pushRow('kbtk_prota_items', protaToRow(it)));
    DEFAULT_CP_ELEMENTS.forEach(cp => pushRow('kbtk_cp_elements', cpElementToRow(cp)));
    DEFAULT_KKTP_CRITERIA.forEach(k => pushRow('kbtk_kktp_criteria', kktpToRow(k)));
    DEFAULT_INDICATORS.forEach(ind => pushRow('kbtk_indicators', indicatorToRow(ind)));
    showToast('Standar Nasional Kurikulum Merdeka PAUD berhasil dimuat ulang!');
  };

  // ═══ GURU: RPM (Rencana Pembelajaran Mingguan — Drag & Drop + Centang) ═══
  const addRpmPlan = (data) => {
    const now = new Date().toISOString();
    const item = {
      id: `rpm-${Date.now()}`,
      branchId: currentUser?.branchId || currentBranchId,
      teacherId: currentUser?.userId || currentUser?.id,
      teacherName: currentUser?.name || 'Guru Kelas',
      classId: data.classId || null,
      semester: Number(data.semester) || 1,
      weekNumber: Number(data.weekNumber) || 1,
      weekStart: data.weekStart || new Date().toISOString().split('T')[0],
      protaId: data.protaId || null,
      theme: data.theme || '',
      subTheme: data.subTheme || '',
      cpIds: data.cpIds || [],
      tpIds: data.tpIds || [],
      indicatorIds: data.indicatorIds || [],
      dailyMap: data.dailyMap || { Senin: [], Selasa: [], Rabu: [], Kamis: [], Jumat: [] },
      activities: data.activities || '',
      looseParts: data.looseParts || '',
      teacherNotes: data.teacherNotes || '',
      status: data.status || 'submitted', // 'draft' | 'submitted' | 'approved' | 'revision'
      principalFeedback: '',
      approvedBy: null,
      createdAt: now,
      updatedAt: now,
    };
    setRpmPlans(prev => [item, ...prev]);
    pushRow('kbtk_rpm_plans', rpmToRow(item));
    showToast(item.status === 'submitted'
      ? 'RPM berhasil disimpan & dikirim ke Kepala Sekolah!'
      : 'Draft RPM berhasil disimpan.');
    return item;
  };

  const updateRpmPlan = (id, patch) => {
    setRpmPlans(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updated = { ...r, ...patch, updatedAt: new Date().toISOString() };
      pushRow('kbtk_rpm_plans', rpmToRow(updated));
      return updated;
    }));
    showToast('RPM berhasil diperbarui.');
  };

  const deleteRpmPlan = (id) => {
    setRpmPlans(prev => prev.filter(r => r.id !== id));
    deleteRow('kbtk_rpm_plans', id);
    showToast('RPM dihapus.', 'info');
  };

  const reviewRpmPlan = (id, { status, feedback }) => {
    setRpmPlans(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updated = {
        ...r,
        status,
        principalFeedback: feedback ?? r.principalFeedback,
        approvedBy: status === 'approved' ? (currentUser?.name || 'Kepala Sekolah') : r.approvedBy,
        updatedAt: new Date().toISOString(),
      };
      pushRow('kbtk_rpm_plans', rpmToRow(updated));
      return updated;
    }));
    showToast(status === 'approved'
      ? 'RPM disetujui 👍 Notifikasi terkirim ke Guru.'
      : 'Catatan masukan dikirim ke Guru.');
  };

  // ═══ GURU: ASESMEN & HASIL ASESMEN (Ceklis KKTP, Anekdot, Hasil Karya, Foto Berseri) ═══
  const addAssessment = async (data) => {
    const uploaded = [...(data.mediaUrls || [])];
    for (const f of (data.mediaFiles || [])) {
      const url = await uploadPhoto(f, 'assessments');
      if (url) uploaded.push(url);
    }
    const item = {
      id: `as-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      childId: data.childId,
      teacherId: currentUser?.userId || currentUser?.id,
      classId: data.classId || null,
      rpmId: data.rpmId || null,
      branchId: currentUser?.branchId || currentBranchId,
      date: data.date || new Date().toISOString().split('T')[0],
      type: data.type || 'ceklis',
      score: data.score || null,
      notes: data.notes || '',
      items: data.items || [],
      cpIds: data.cpIds || [],
      tpIds: data.tpIds || [],
      indicatorIds: data.indicatorIds || [],
      mediaUrls: uploaded,
      shareToParent: data.shareToParent !== false,
      createdAt: new Date().toISOString()
    };
    setAssessments(prev => [item, ...prev]);
    pushRow('kbtk_assessments', assessmentToRow(item));

    // Opsional: jika berupa hasil karya/foto berseri & punya foto, ikut perkaya Galeri Kelas
    if (uploaded.length > 0 && data.alsoAddToGallery) {
      const childObj = childrenList.find(c => c.id === item.childId);
      const galItem = {
        id: `gal-as-${Date.now()}`,
        branchId: item.branchId,
        title: `Karya ${childObj?.nickname || 'Ananda'}: ${(item.notes || 'Eksplorasi KBM').slice(0, 50)}`,
        category: 'Hasil Karya',
        mediaUrl: uploaded[0],
        uploaderName: currentUser?.name || 'Guru Kelas',
        createdAt: new Date().toISOString(),
      };
      setSchoolGallery(prev => [galItem, ...prev]);
      pushRow('kbtk_school_gallery', galleryToRow(galItem));
    }

    showToast(item.shareToParent
      ? 'Hasil Asesmen tersimpan — otomatis tampil di Laporan & Dashboard Orang Tua!'
      : 'Hasil Asesmen tersimpan di portofolio siswa.');
    return item;
  };

  // Simpan Ceklis Cepat Massal 1-Tap untuk satu indikator ke banyak siswa sekaligus
  const saveBulkChecklist = ({ indicator, classId, rpmId, date, scoresByChildId, notesByChildId = {} }) => {
    const entries = Object.entries(scoresByChildId || {}).filter(([, sc]) => !!sc);
    if (!entries.length || !indicator) {
      showToast('Pilih minimal satu capaian KKTP siswa.', 'error');
      return 0;
    }
    const now = new Date().toISOString();
    const targetDate = date || now.split('T')[0];
    const newItems = entries.map(([cId, sc], idx) => ({
      id: `as-bulk-${Date.now()}-${idx}`,
      childId: cId,
      teacherId: currentUser?.userId || currentUser?.id,
      classId: classId || null,
      rpmId: rpmId || null,
      branchId: currentUser?.branchId || currentBranchId,
      date: targetDate,
      type: 'ceklis',
      score: sc,
      notes: notesByChildId[cId] || `Capaian indikator: ${indicator.text}`,
      items: [{ indicatorId: indicator.id, cpId: indicator.cpId, score: sc }],
      cpIds: [indicator.cpId],
      tpIds: indicator.tpId ? [indicator.tpId] : [],
      indicatorIds: [indicator.id],
      mediaUrls: [],
      shareToParent: true,
      createdAt: now,
    }));
    setAssessments(prev => [...newItems, ...prev]);
    newItems.forEach(it => pushRow('kbtk_assessments', assessmentToRow(it)));
    showToast(`Ceklis KKTP ${newItems.length} siswa tersimpan & terhubung ke Laporan!`);
    return newItems.length;
  };

  const updateAssessment = (id, patch) => {
    setAssessments(prev => prev.map(a => {
      if (a.id !== id) return a;
      const updated = { ...a, ...patch };
      pushRow('kbtk_assessments', assessmentToRow(updated));
      return updated;
    }));
    showToast('Data asesmen diperbarui.');
  };

  const deleteAssessment = (id) => {
    setAssessments(prev => prev.filter(a => a.id !== id));
    deleteRow('kbtk_assessments', id);
    showToast('Asesmen dihapus.', 'info');
  };

  // ═══ DATA SISWA & VALIDASI LAPORAN ═══
  const updateChildProfile = (childId, patch) => {
    setChildrenList(prev => prev.map(c => {
      if (c.id !== childId) return c;
      const updated = { ...c, ...patch };
      pushRow('kbtk_children', childToRow(updated));
      return updated;
    }));
    showToast('Data siswa berhasil diperbarui.');
  };

  const deleteChildProfile = (childId) => {
    setChildrenList(prev => prev.filter(c => c.id !== childId));
    deleteRow('kbtk_children', childId);
    showToast('Data siswa dihapus.', 'info');
  };

  const validateSemesterReport = (reportId, { status = 'validated', principalNote = '' }) => {
    setSemesterReports(prev => prev.map(r => {
      if (r.id !== reportId) return r;
      const updated = {
        ...r,
        validationStatus: status,
        validatedBy: currentUser?.name || 'Kepala Sekolah',
        validatedAt: new Date().toISOString(),
        principalNote: principalNote || r.principalNote || '',
      };
      pushRow('kbtk_semester_reports', semesterReportToRow(updated));
      return updated;
    }));
    showToast(status === 'validated'
      ? 'Laporan Rapor Siswa disahkan oleh Kepala Sekolah ✅'
      : 'Catatan revisi rapor dikirim ke Guru.');
  };

  // Ganti peran instan (untuk Admin di mode cloud atau demo lokal)
  const quickSwitchRole = (targetRole) => {
    const foundAcc =
      userAccounts.find(a => a.isActive !== false && a.role === targetRole && normalizeBranch(a) === currentBranchId) ||
      userAccounts.find(a => a.isActive !== false && a.role === targetRole) ||
      (!IS_CLOUD_MODE ? MOCK_USER_ACCOUNTS.find(a => a.role === targetRole) : null);
    if (!foundAcc) return false;
    const branchId = normalizeBranch(foundAcc);
    let userDetails = { ...foundAcc, branchId };
    setCurrentBranchId(branchId);
    if (foundAcc.role === 'teacher') {
      const t = teachers.find(item => item.id === foundAcc.userId);
      if (t) userDetails = { ...userDetails, ...t };
    } else if (foundAcc.role === 'parent') {
      const p = parents.find(item => item.id === foundAcc.userId);
      if (p) {
        userDetails = { ...userDetails, ...p };
        if (p.childIds?.length) {
          setSelectedChildId(p.childIds[0]);
          localStorage.setItem('kbtk_selected_child', p.childIds[0]);
        }
      }
    }
    setCurrentUser(userDetails);
    localStorage.setItem('kbtk_user_v2', JSON.stringify(userDetails));
    showToast(`Berpindah ke tampilan: ${
      targetRole === 'principal' ? 'Kepala Sekolah' :
      targetRole === 'teacher' ? 'Guru Kelas' :
      targetRole === 'parent' ? 'Orang Tua Siswa' : 'Admin Sekolah'
    }`);
    return true;
  };

  // ═══ MBOIS Modul 3: Rubrik Supervisi/PKG (dapat diedit kepsek/admin) ═══
  const addRubricItem = (data) => {
    if (!String(data.indicator || '').trim()) return;
    const item = { id: `rb-${Date.now()}`, category: data.category || 'Pedagogik', indicator: data.indicator };
    setPkgRubric(prev => [...prev, item]);
    pushRow('kbtk_pkg_rubric', rubricToRow(item));
    showToast('Indikator rubrik ditambahkan.');
    return item;
  };

  const deleteRubricItem = (id) => {
    setPkgRubric(prev => prev.filter(r => r.id !== id));
    deleteRow('kbtk_pkg_rubric', id);
    showToast('Indikator rubrik dihapus.', 'info');
  };

  // ═══ MBOIS Modul 3: Supervisi kelas & Penilaian Kinerja Guru (PKG) ═══
  const addSupervision = (data) => {
    const item = {
      id: `sup-${Date.now()}`,
      teacherId: data.teacherId,
      classId: data.classId || null,
      branchId: currentUser?.branchId || currentBranchId,
      date: data.date || new Date().toISOString().split('T')[0],
      type: data.type || 'observasi',
      rubric: data.rubric || [],
      notes: data.notes || '',
      supervisorName: currentUser?.name || 'Kepala Sekolah',
      status: data.status || 'final',
      createdAt: new Date().toISOString()
    };
    setSupervisions(prev => [item, ...prev]);
    pushRow('kbtk_supervisions', supervisionToRow(item));
    showToast('Hasil supervisi/PKG tersimpan — masuk rekap kinerja guru.');
    return item;
  };

  const updateSupervision = (id, patch) => {
    const target = supervisions.find(s => s.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setSupervisions(prev => prev.map(s => (s.id === id ? updated : s)));
    pushRow('kbtk_supervisions', supervisionToRow(updated));
    showToast('Data supervisi diperbarui.');
    return updated;
  };

  const deleteSupervision = (id) => {
    setSupervisions(prev => prev.filter(s => s.id !== id));
    deleteRow('kbtk_supervisions', id);
    showToast('Data supervisi dihapus.', 'info');
  };

  // ═══ MBOIS Modul 3: Kehadiran guru (jam kerja — pendukung tunjangan/pelaporan) ═══
  const upsertTeacherAttendance = (saved) => {
    setTeacherAttendances(prev => {
      const idx = prev.findIndex(t => t.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
    pushRow('kbtk_teacher_attendances', teacherAttendanceToRow(saved));
    return saved;
  };

  const teacherCheckIn = (teacherId, note = '') => {
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().slice(0, 5);
    const existing = teacherAttendances.find(t => t.teacherId === teacherId && t.date === today);
    const saved = existing
      ? { ...existing, checkIn: existing.checkIn || time, note: note || existing.note }
      : { id: `ta-${Date.now()}`, teacherId, branchId: currentUser?.branchId || currentBranchId, date: today, checkIn: time, checkOut: null, status: 'Hadir', note };
    upsertTeacherAttendance(saved);
    showToast(`Presensi masuk tercatat pukul ${saved.checkIn}.`);
    return saved;
  };

  const teacherCheckOut = (teacherId) => {
    const today = new Date().toISOString().split('T')[0];
    const time = new Date().toTimeString().slice(0, 5);
    const existing = teacherAttendances.find(t => t.teacherId === teacherId && t.date === today);
    if (!existing) { showToast('Belum ada presensi masuk hari ini.', 'error'); return null; }
    const saved = upsertTeacherAttendance({ ...existing, checkOut: time });
    showToast(`Presensi pulang tercatat pukul ${time}.`);
    return saved;
  };

  // Kepala sekolah/admin menandai kehadiran guru (mis. Sakit/Izin/Dinas Luar)
  const markTeacherAttendance = (teacherId, status, date, note = '') => {
    const day = date || new Date().toISOString().split('T')[0];
    const existing = teacherAttendances.find(t => t.teacherId === teacherId && t.date === day);
    const saved = existing
      ? { ...existing, status, note: note || existing.note }
      : { id: `ta-${Date.now()}`, teacherId, branchId: currentUser?.branchId || currentBranchId, date: day, checkIn: null, checkOut: null, status, note };
    upsertTeacherAttendance(saved);
    showToast(`Kehadiran guru ditandai: ${status}.`);
    return saved;
  };

  // ═══ MBOIS Modul 3: Jurnal Mengajar (materi, kehadiran, catatan per sesi) ═══
  const addTeachingJournal = (data) => {
    const item = {
      id: `jr-${Date.now()}`,
      teacherId: data.teacherId || currentUser?.userId || currentUser?.id,
      classId: data.classId || null,
      branchId: currentUser?.branchId || currentBranchId,
      date: data.date || new Date().toISOString().split('T')[0],
      timeStart: data.timeStart || '',
      timeEnd: data.timeEnd || '',
      topic: data.topic || '',
      activity: data.activity || '',
      studentNotes: data.studentNotes || '',
      presentCount: data.presentCount ?? null,
      createdAt: new Date().toISOString()
    };
    setTeachingJournals(prev => [item, ...prev]);
    pushRow('kbtk_teaching_journals', journalToRow(item));
    showToast('Jurnal mengajar tersimpan (terhitung dalam rekap jam mengajar).');
    return item;
  };

  const updateTeachingJournal = (id, patch) => {
    const target = teachingJournals.find(j => j.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setTeachingJournals(prev => prev.map(j => (j.id === id ? updated : j)));
    pushRow('kbtk_teaching_journals', journalToRow(updated));
    showToast('Jurnal mengajar diperbarui.');
    return updated;
  };

  const deleteTeachingJournal = (id) => {
    setTeachingJournals(prev => prev.filter(j => j.id !== id));
    deleteRow('kbtk_teaching_journals', id);
    showToast('Jurnal mengajar dihapus.', 'info');
  };

  // ═══ MBOIS Modul 4: Inventaris sekolah ═══
  const addInventoryItem = (data) => {
    const item = {
      id: `inv-${Date.now()}`,
      branchId: data.branchId || currentUser?.branchId || currentBranchId,
      name: data.name, category: data.category || 'Lainnya',
      qty: Number(data.qty) || 0, unit: data.unit || 'unit',
      condition: data.condition || 'Baik', year: Number(data.year) || new Date().getFullYear(),
      source: data.source || 'BOP', price: Number(data.price) || 0, note: data.note || ''
    };
    setInventory(prev => [item, ...prev]);
    pushRow('kbtk_inventory', inventoryToRow(item));
    showToast(`Inventaris “${item.name}” tersimpan.`);
    return item;
  };

  const updateInventoryItem = (id, patch) => {
    const target = inventory.find(i => i.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setInventory(prev => prev.map(i => (i.id === id ? updated : i)));
    pushRow('kbtk_inventory', inventoryToRow(updated));
    showToast('Inventaris diperbarui.');
    return updated;
  };

  const deleteInventoryItem = (id) => {
    setInventory(prev => prev.filter(i => i.id !== id));
    deleteRow('kbtk_inventory', id);
    showToast('Inventaris dihapus.', 'info');
  };

  // ═══ MBOIS Modul 4: Penggunaan dana BOP (rekap & LPJ) ═══
  const addBopEntry = (data) => {
    const month = data.month || new Date(data.date || Date.now())
      .toLocaleDateString('id-ID', { month: 'long' });
    const item = {
      id: `bop-${Date.now()}`,
      branchId: data.branchId || currentUser?.branchId || currentBranchId,
      date: data.date || new Date().toISOString().split('T')[0],
      category: data.category || 'Lainnya',
      description: data.description || '',
      amount: Number(data.amount) || 0,
      month
    };
    setBopEntries(prev => [item, ...prev]);
    pushRow('kbtk_bop_entries', bopToRow(item));
    showToast('Penggunaan BOP tersimpan (siap diekspor untuk LPJ).');
    return item;
  };

  const deleteBopEntry = (id) => {
    setBopEntries(prev => prev.filter(b => b.id !== id));
    deleteRow('kbtk_bop_entries', id);
    showToast('Catatan BOP dihapus.', 'info');
  };

  // KBM Activity CRUD (Fase 5: foto/video langsung dari kamera guru)
  const addKbmActivity = async (data) => {
    // Unggah semua berkas media ke Storage (foto dikompresi otomatis).
    const uploaded = [];
    for (const f of (data.mediaFiles || [])) {
      const url = await uploadPhoto(f, 'kbm');
      if (url) uploaded.push(url);
    }
    // Dukung juga URL manual (mis. lampiran dari perangkat lain) — tanpa gambar contoh.
    const manual = Array.isArray(data.mediaUrls) ? data.mediaUrls.filter(u => typeof u === 'string' && u.trim()) : [];
    const newKbm = {
      id: `kbm-${Date.now()}`,
      teacherId: currentUser?.userId || currentUser?.id,
      date: new Date().toISOString().split('T')[0],
      likes: 0,
      likedByParent: false,
      taggedChildren: data.taggedChildren || [],
      targetClass: classes.find(c => c.id === data.classId)?.name || null,
      ...data,
      mediaUrls: [...uploaded, ...manual],
      branchId: currentUser?.branchId || currentBranchId
    };
    delete newKbm.mediaFiles; // jangan disimpan ke localStorage/Supabase
    setKbmActivities(prev => [newKbm, ...prev]);
    pushRow('kbtk_kbm_activities', kbmToRow(newKbm)); // sinkron ke Supabase
    showToast(uploaded.length
      ? `KBM terpublikasi dengan ${uploaded.length} media — tampil di dashboard orang tua.`
      : 'KBM terpublikasi tanpa media (unggahan gagal/belum ada foto).');
    return newKbm;
  };

  const toggleLikeKbm = (kbmId) => {
    const target = kbmActivities.find(item => item.id === kbmId);
    if (!target) return;
    const updated = {
      ...target,
      likes: target.likedByParent ? target.likes - 1 : target.likes + 1,
      likedByParent: !target.likedByParent
    };
    setKbmActivities(prev => prev.map(item => (item.id === kbmId ? updated : item)));
    pushRow('kbtk_kbm_activities', kbmToRow(updated));
  };

  const updateKbmActivity = (id, patch) => {
    const target = kbmActivities.find(item => item.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setKbmActivities(prev => prev.map(item => (item.id === id ? updated : item)));
    pushRow('kbtk_kbm_activities', kbmToRow(updated));
    showToast('Postingan KBM diperbarui.');
  };

  // Hapus postingan KBM sekaligus komentar/emoji yang menempel padanya
  const deleteKbmActivity = (id) => {
    setKbmActivities(prev => prev.filter(item => item.id !== id));
    deleteRow('kbtk_kbm_activities', id);
    comments.filter(c => c.targetId === id).forEach(c => {
      setComments(prev => prev.filter(x => x.id !== c.id));
      deleteRow('kbtk_comments', c.id);
    });
    showToast('Postingan KBM dihapus.', 'info');
  };

  // School Events CRUD
  const addSchoolEvent = (eventData) => {
    const newEvent = { id: `event-${Date.now()}`, branchId: currentUser?.branchId || currentBranchId, ...eventData };
    setSchoolEvents(prev => [newEvent, ...prev]);
    pushRow('kbtk_school_events', eventToRow(newEvent)); // Langkah 4: sinkron ke Supabase
    showToast('Kegiatan Sekolah baru berhasil diunggah!');
  };

  const updateSchoolEvent = (id, patch) => {
    const target = schoolEvents.find(e => e.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setSchoolEvents(prev => prev.map(e => (e.id === id ? updated : e)));
    pushRow('kbtk_school_events', eventToRow(updated));
    showToast('Kegiatan Sekolah diperbarui.');
  };

  const deleteSchoolEvent = (id) => {
    setSchoolEvents(prev => prev.filter(e => e.id !== id));
    deleteRow('kbtk_school_events', id);
    comments.filter(c => c.targetId === id).forEach(c => {
      setComments(prev => prev.filter(x => x.id !== c.id));
      deleteRow('kbtk_comments', c.id);
    });
    showToast('Kegiatan Sekolah dihapus.', 'info');
  };

  // Achievements CRUD
  const addAchievement = (achData) => {
    const newAch = { id: `ach-${Date.now()}`, branchId: currentUser?.branchId || currentBranchId, ...achData };
    setAchievements(prev => [newAch, ...prev]);
    pushRow('kbtk_achievements', achievementToRow(newAch)); // Langkah 4: sinkron ke Supabase
    showToast('Prestasi Sekolah berhasil ditambahkan!');
  };

  const updateAchievement = (id, patch) => {
    const target = achievements.find(a => a.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setAchievements(prev => prev.map(a => (a.id === id ? updated : a)));
    pushRow('kbtk_achievements', achievementToRow(updated));
    showToast('Prestasi diperbarui.');
  };

  const deleteAchievement = (id) => {
    setAchievements(prev => prev.filter(a => a.id !== id));
    deleteRow('kbtk_achievements', id);
    comments.filter(c => c.targetId === id).forEach(c => {
      setComments(prev => prev.filter(x => x.id !== c.id));
      deleteRow('kbtk_comments', c.id);
    });
    showToast('Prestasi dihapus.', 'info');
  };

  // School Gallery Upload (Fase 5: foto dari kamera/galeri — dikompresi otomatis)
  const addGalleryMedia = async (title, category, mediaFileOrUrl) => {
    // Bisa berupa File (kamera/galeri guru) ATAU URL string yang sudah ada.
    let finalUrl = typeof mediaFileOrUrl === 'string' ? mediaFileOrUrl.trim() : null;
    if (typeof mediaFileOrUrl === 'string' && !finalUrl) finalUrl = null;
    if (!finalUrl && mediaFileOrUrl) {
      finalUrl = await uploadGalleryPhoto(mediaFileOrUrl, 'gallery');
    }

    const newItem = {
      id: `gal-${Date.now()}`,
      branchId: currentUser?.branchId || currentBranchId,
      title,
      category,
      mediaUrl: finalUrl || null,
      uploaderName: currentUser?.name || 'Guru'
    };

    setSchoolGallery(prev => [newItem, ...prev]);
    pushRow('kbtk_school_gallery', galleryToRow(newItem)); // sinkron ke Supabase
    showToast(finalUrl
      ? 'Media galeri terunggah ke cloud — tampil di dashboard orang tua.'
      : 'Media galeri tersimpan tanpa berkas (unggahan ke cloud gagal — cek koneksi).');
    return newItem;
  };

  const updateGalleryMedia = (id, patch) => {
    const target = schoolGallery.find(g => g.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setSchoolGallery(prev => prev.map(g => (g.id === id ? updated : g)));
    pushRow('kbtk_school_gallery', galleryToRow(updated));
    showToast('Item galeri diperbarui.');
  };

  const deleteGalleryMedia = (id) => {
    setSchoolGallery(prev => prev.filter(g => g.id !== id));
    deleteRow('kbtk_school_gallery', id);
    comments.filter(c => c.targetId === id).forEach(c => {
      setComments(prev => prev.filter(x => x.id !== c.id));
      deleteRow('kbtk_comments', c.id);
    });
    showToast('Item galeri dihapus.', 'info');
  };

  // ─── Comments & Reactions (Fase 5: emoji + komentar ortu → dashboard guru) ───
  const isParentUser = currentUser?.role === 'parent';
  const myAccountId = currentUser?.userId || currentUser?.id;

  const addComment = (targetId, targetType, text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const newComment = {
      id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetId,
      targetType,
      branchId: currentUser?.branchId || currentBranchId,
      userId: myAccountId || 'parent-1',
      userName: currentUser?.name || 'Orang Tua',
      userRole: currentUser?.role || 'parent',
      userPhoto: currentUser?.photo || null,
      text: clean,
      isReaction: false,
      emoji: null,
      seenByTeacher: !isParentUser,   // respon ortu perlu dibaca guru pengirim
      timestamp: new Date().toISOString()
    };
    setComments(prev => [...prev, newComment]);
    pushRow('kbtk_comments', commentToRow(newComment));
    showToast(isParentUser
      ? 'Komentar terkirim ke dashboard guru pengirim.'
      : 'Komentar berhasil dikirim.');
  };

  // Satu reaksi per pengguna per postingan. Klik emoji yang sama = batalkan reaksi.
  const toggleReaction = (targetId, targetType, emoji) => {
    const existing = comments.find(c =>
      c.isReaction && c.targetId === targetId && c.targetType === targetType
      && (c.userId === myAccountId || (!!currentUser?.id && c.userId === currentUser.id)));
    if (existing && existing.emoji === emoji) {
      setComments(prev => prev.filter(c => c.id !== existing.id));
      deleteRow('kbtk_comments', existing.id);
      return;
    }
    if (existing) {
      const updated = { ...existing, emoji, text: emoji, seenByTeacher: false, timestamp: new Date().toISOString() };
      setComments(prev => prev.map(c => (c.id === existing.id ? updated : c)));
      pushRow('kbtk_comments', commentToRow(updated));
      if (isParentUser) showToast(`Respon ${emoji} terkirim ke dashboard guru pengirim.`);
      return;
    }
    const reaction = {
      id: `comm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      targetId,
      targetType,
      branchId: currentUser?.branchId || currentBranchId,
      userId: myAccountId || 'parent-1',
      userName: currentUser?.name || 'Orang Tua',
      userRole: currentUser?.role || 'parent',
      userPhoto: currentUser?.photo || null,
      text: emoji,          // kolom text NOT NULL di DB → diisi emoji
      isReaction: true,
      emoji,
      seenByTeacher: false,
      timestamp: new Date().toISOString()
    };
    setComments(prev => [...prev, reaction]);
    pushRow('kbtk_comments', commentToRow(reaction));
    if (isParentUser) showToast(`Respon ${emoji} terkirim ke dashboard guru pengirim.`);
  };

  // Hapus komentar / reaksi (guru & ortu boleh menghapus miliknya sendiri, admin bisa semua)
  const deleteComment = (commentId) => {
    const target = comments.find(c => c.id === commentId);
    if (!target) return;
    const isMine = target.userId === myAccountId || target.userId === currentUser?.id;
    const canDelete = isMine || currentUser?.role === 'superadmin';
    if (!canDelete) { showToast('Hanya pengirim (atau Admin) yang dapat menghapus komentar ini.', 'error'); return; }
    setComments(prev => prev.filter(c => c.id !== commentId));
    deleteRow('kbtk_comments', commentId);
    showToast(target.isReaction ? 'Respon dihapus.' : 'Komentar dihapus.', 'info');
  };

  // Guru pengirim menandai semua respon/komentar ortu pada satu postingan sudah dibaca
  const markResponsesSeenByTeacher = (targetId, targetType) => {
    const pending = comments.filter(c =>
      c.targetId === targetId && c.targetType === targetType && c.userRole === 'parent' && !c.seenByTeacher);
    if (!pending.length) return 0;
    const ids = new Set(pending.map(c => c.id));
    setComments(prev => prev.map(c => (ids.has(c.id) ? { ...c, seenByTeacher: true } : c)));
    pending.forEach(c => pushRow('kbtk_comments', commentToRow({ ...c, seenByTeacher: true })));
    showToast(`${pending.length} respon orang tua ditandai sudah dibaca.`);
    return pending.length;
  };

  // Chat Messaging System
  const sendMessage = (chatId, text) => {
    if (!text.trim()) return;
    const target = chats.find(c => c.id === chatId);
    if (!target) return;
    const newMsg = {
      id: `m-${Date.now()}`,
      senderId: currentUser?.userId || currentUser?.id,
      text,
      timestamp: new Date().toISOString()
    };
    const updated = {
      ...target,
      lastMessage: text,
      lastTime: new Date().toISOString(),
      unreadCount: 0,
      messages: [...(target.messages || []), newMsg]
    };
    setChats(prev => prev.map(c => (c.id === chatId ? updated : c)));
    pushRow('kbtk_chats', chatToRow(updated)); // Langkah 4: sinkron ke Supabase
  };

  // Evaluation & Report Updates
  const addOrUpdateEvaluation = (evalData) => {
    const existing = evaluations.find(e => e.childId === evalData.childId && e.date === evalData.date);
    const saved = existing
      ? { ...existing, ...evalData, branchId: existing.branchId || currentUser?.branchId || currentBranchId }
      : { id: `eval-${Date.now()}`, ...evalData, branchId: currentUser?.branchId || currentBranchId };
    setEvaluations(prev => {
      const idx = prev.findIndex(e => e.childId === saved.childId && e.date === saved.date);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [saved, ...prev];
    });
    pushRow('kbtk_evaluations', evaluationToRow(saved)); // Langkah 4: sinkron ke Supabase
    showToast('Evaluasi perkembangan siswa berhasil disimpan!');
  };

  const addOrUpdateSemesterReport = (reportData) => {
    const existing = semesterReports.find(r => r.childId === reportData.childId && r.semester === reportData.semester);
    const saved = existing
      ? { ...existing, ...reportData, branchId: existing.branchId || currentUser?.branchId || currentBranchId }
      : { id: `rep-${Date.now()}`, ...reportData, branchId: currentUser?.branchId || currentBranchId };
    setSemesterReports(prev => {
      const idx = prev.findIndex(r => r.childId === saved.childId && r.semester === saved.semester);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [saved, ...prev];
    });
    pushRow('kbtk_semester_reports', semesterReportToRow(saved)); // Langkah 4: sinkron ke Supabase
    showToast('Rapor Perkembangan Semester berhasil diperbarui!');
  };

  // Hapus evaluasi berkala (dan rapor semester yang bersangkutan)
  const deleteEvaluation = (id) => {
    setEvaluations(prev => prev.filter(e => e.id !== id));
    deleteRow('kbtk_evaluations', id);
    showToast('Evaluasi dihapus.', 'info');
  };

  const deleteSemesterReport = (id) => {
    setSemesterReports(prev => prev.filter(r => r.id !== id));
    deleteRow('kbtk_semester_reports', id);
    showToast('Rapor semester dihapus.', 'info');
  };

  // Attendance Marking
  const markAttendance = (childId, status, notes = '') => {
    const today = new Date().toISOString().split('T')[0];
    const existing = attendances.find(a => a.childId === childId && a.date === today);
    const saved = existing
      ? { ...existing, status, notes, branchId: existing.branchId || currentUser?.branchId || currentBranchId }
      : { id: `att-${Date.now()}`, childId, date: today, status, notes, branchId: currentUser?.branchId || currentBranchId };
    setAttendances(prev => {
      const idx = prev.findIndex(a => a.childId === saved.childId && a.date === saved.date);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [saved, ...prev];
    });
    pushRow('kbtk_attendances', attendanceToRow(saved)); // Langkah 4: sinkron ke Supabase
    showToast(`Presensi ananda berhasil diperbarui: ${status}`);
  };

  // Presensi massal (dipakai Kepala Sekolah untuk supervisi harian)
  const markAttendanceBulk = (entries) => {
    if (!entries?.length) return;
    const today = new Date().toISOString().split('T')[0];
    setAttendances(prev => {
      const next = [...prev];
      entries.forEach(({ childId, status, notes }) => {
        const idx = next.findIndex(a => a.childId === childId && a.date === today);
        const row = { childId, date: today, status, notes, branchId: currentUser?.branchId || currentBranchId };
        if (idx >= 0) next[idx] = { ...next[idx], ...row };
        else next.push({ id: `att-${childId}-${Date.now()}`, ...row });
      });
      return next;
    });
    entries.forEach(({ childId, status, notes }) => {
      const existing = attendances.find(a => a.childId === childId && a.date === today);
      const saved = existing
        ? { ...existing, status, notes }
        : { id: `att-${childId}-${Date.now()}`, childId, date: today, status, notes, branchId: currentUser?.branchId || currentBranchId };
      pushRow('kbtk_attendances', attendanceToRow(saved));
    });
    showToast(`${entries.length} presensi disimpan (inputan Kepala Sekolah).`);
  };

  // ─── Laporan Harian, Dokumentasi & Respon Orang Tua (Perjalanan Belajar Ananda) ───
  const addDailyReport = async (data) => {
    const today = new Date().toISOString().split('T')[0];
    // Foto dari kamera/galeri guru → diunggah (dikompresi otomatis) ke Storage.
    let photoUrl = data.photoUrl || null;
    if (!photoUrl && data.photoFile) {
      photoUrl = await uploadPhoto(data.photoFile, 'daily-reports');
    }
    const reportData = {
      date: today,
      teacherId: currentUser?.userId || currentUser?.id,
      ...data,
      photoUrl,
      branchId: currentUser?.branchId || currentBranchId
    };
    delete reportData.photoFile; // jangan disimpan ke localStorage/Supabase
    // Satu laporan per anak per tanggal: jika sudah ada, update baris yang sama
    // (id tetap → upsert ke kbtk_daily_reports, UNIQUE("childId", date) terjaga).
    const existing = dailyReports.find(r => r.childId === reportData.childId && r.date === reportData.date);
    const saved = existing ? { ...existing, ...reportData } : { id: `dr-${Date.now()}`, ...reportData };
    setDailyReports(prev => {
      const idx = prev.findIndex(r => r.childId === saved.childId && r.date === saved.date);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = saved;
        return updated;
      }
      return [saved, ...prev];
    });
    pushRow('kbtk_daily_reports', dailyReportToRow(saved)); // sinkron ke Supabase
    showToast(photoUrl
      ? 'Laporan harian + foto terkirim ke dashboard orang tua.'
      : (data.photoFile
        ? 'Laporan harian tersimpan, namun foto gagal diunggah ke cloud (cek koneksi).'
        : 'Laporan harian berhasil disimpan & terkirim ke orang tua.'));
    return saved;
  };

  // Koreksi laporan harian yang sudah tersimpan (tanpa menunggu tanggal sama)
  const updateDailyReport = (id, patch) => {
    const target = dailyReports.find(r => r.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setDailyReports(prev => prev.map(r => (r.id === id ? updated : r)));
    pushRow('kbtk_daily_reports', dailyReportToRow(updated));
    showToast('Laporan harian diperbarui.');
  };

  // Hapus laporan harian + respon/komentar orang tua yang menempel padanya
  const deleteDailyReport = (id) => {
    setDailyReports(prev => prev.filter(r => r.id !== id));
    deleteRow('kbtk_daily_reports', id);
    comments.filter(c => c.targetId === id).forEach(c => {
      setComments(prev => prev.filter(x => x.id !== c.id));
      deleteRow('kbtk_comments', c.id);
    });
    parentResponses.filter(r => r.targetId === id).forEach(r => {
      setParentResponses(prev => prev.filter(x => x.id !== r.id));
      deleteRow('kbtk_parent_responses', r.id);
    });
    showToast('Laporan harian dihapus.', 'info');
  };

  const addDocumentation = async (data) => {
    // Foto WAJIB dari kamera/galeri guru (dikompresi otomatis sebelum dikirim).
    let mediaUrl = data.mediaUrl || null;
    const firstFile = data.mediaFile || (Array.isArray(data.mediaFiles) ? data.mediaFiles[0] : null);
    if (!mediaUrl && firstFile) {
      mediaUrl = await uploadPhoto(firstFile, 'documentation');
    }
    const newItem = {
      id: `doc-${Date.now()}`,
      teacherId: currentUser?.userId || currentUser?.id,
      childIds: data.childIds || [],
      classId: data.classId || null,
      category: data.category || 'KBM',
      date: new Date().toISOString().split('T')[0],
      caption: data.caption || '',
      mediaUrl: mediaUrl || null,
      branchId: currentUser?.branchId || currentBranchId
    };
    setDocumentation(prev => [newItem, ...prev]);
    pushRow('kbtk_documentation', documentationToRow(newItem)); // sinkron ke Supabase
    showToast(mediaUrl
      ? `Buku Kenangan terkirim untuk ${newItem.childIds.length} ananda — tampil di dashboard orang tua.`
      : 'Buku Kenangan tersimpan tanpa foto (unggahan ke cloud gagal — cek koneksi).');
    return newItem;
  };

  const updateDocumentation = (id, patch) => {
    const target = documentation.find(d => d.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setDocumentation(prev => prev.map(d => (d.id === id ? updated : d)));
    pushRow('kbtk_documentation', documentationToRow(updated));
    showToast('Buku Kenangan diperbarui.');
  };

  const deleteDocumentation = (id) => {
    setDocumentation(prev => prev.filter(d => d.id !== id));
    deleteRow('kbtk_documentation', id);
    comments.filter(c => c.targetId === id).forEach(c => {
      setComments(prev => prev.filter(x => x.id !== c.id));
      deleteRow('kbtk_comments', c.id);
    });
    showToast('Buku Kenangan dihapus.', 'info');
  };

  const addParentResponse = (targetType, targetId, childId, text) => {
    if (!text.trim()) return;
    const newResp = {
      id: `pr-${Date.now()}`,
      targetType,
      targetId,
      childId,
      parentId: currentUser?.userId || currentUser?.id,
      parentName: currentUser?.name || 'Orang Tua',
      text,
      timestamp: new Date().toISOString(),
      seenByTeacher: false,
      branchId: currentUser?.branchId || currentBranchId
    };
    setParentResponses(prev => [newResp, ...prev]);
    pushRow('kbtk_parent_responses', parentResponseToRow(newResp)); // Fase 3 Langkah 3: sinkron ke Supabase
    showToast('Respon & motivasi Anda terkirim ke wali kelas. Terima kasih!');
  };

  const markResponsesSeen = (targetId) => {
    setParentResponses(prev => prev.map(r => r.targetId === targetId ? { ...r, seenByTeacher: true } : r));
    // Fase 3 Langkah 3: tanda "sudah dibaca" juga tersinkron lintas perangkat
    if (supabase) {
      supabase.from('kbtk_parent_responses').update({ "seenByTeacher": true }).eq('targetId', targetId)
        .then(({ error }) => { if (error) console.warn('Gagal tandai respon dibaca di cloud:', error.message); })
        .catch(() => {});
    }
  };

  // ─── Isolasi Data Per Cabang ───
  // Semua list di bawah HANYA memuat data milik cabang yang sedang aktif.
  // Dashboard tiap cabang tampil sama, tetapi isinya terisolasi otomatis.
  // ──── Manajemen User: Tambah Akun Guru / Orang Tua / Anak (Admin) ────
  // Semua akun baru selalu mengikuti cabang: guru dari kelas yang diampu,
  // orang tua & anak dari cabang aktif admin (atau cabang kelas yang dipilih).
  const USER_COLORS = ['#6366f1', '#10b981', '#f97316', '#0ea5e9', '#8b5cf6', '#f43f5e', '#14b8a6', '#d97706'];
  const pickColor = () => USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
  const TEACHER_PHOTO = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&auto=format&fit=crop&q=80';
  const PARENT_PHOTO = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80';
  const CHILD_PHOTO = 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=300&auto=format&fit=crop&q=80';

  const calcAge = (birthDate) => {
    if (!birthDate) return '-';
    const b = new Date(birthDate);
    const now = new Date();
    let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
    if (now.getDate() < b.getDate()) months -= 1;
    const y = Math.max(0, Math.floor(months / 12));
    const m = Math.max(0, months % 12);
    return `${y} Tahun ${m} Bulan`;
  };

  const usernameTaken = (username) =>
    userAccounts.some(a => a.username.toLowerCase() === String(username).toLowerCase());

  // Tambah akun guru (opsional sekaligus wali kelas) → cabang dari kelas yang dipilih
  const addTeacherAccount = ({ name, roleTitle, phone, homeroomClassId, username, password }) => {
    if (!name?.trim() || !username?.trim() || !password?.trim()) {
      showToast('Nama, username, dan password wajib diisi.', 'error');
      return false;
    }
    if (usernameTaken(username)) {
      showToast(`Username "${username}" sudah dipakai. Gunakan yang lain.`, 'error');
      return false;
    }
    const cls = classes.find(c => c.id === homeroomClassId) || null;
    const branchId = cls?.branchId || currentBranchId;
    const teacherId = `teacher-${Date.now()}`;
    const newTeacher = {
      id: teacherId,
      branchId,
      name: name.trim(),
      roleTitle: roleTitle?.trim() || 'Guru Pendidik',
      phone: phone?.trim() || '-',
      homeroomClassId: cls?.id || null,
      color: pickColor(),
      photo: TEACHER_PHOTO,
      education: '',
      motto: '',
      bio: ''
    };
    setTeachers(prev => [...prev, newTeacher]);
    pushRow('kbtk_teachers', teacherToRow(newTeacher)); // Fase 3: sinkron ke Supabase
    // Jadikan wali kelas (workflow: anak di kelas ini otomatis jadi tanggung jawab guru baru)
    if (cls) {
      const newCls = { ...cls, homeroomTeacherId: teacherId };
      setClasses(prev => prev.map(c => (c.id === cls.id ? newCls : c)));
      pushRow('kbtk_classes', classToRow(newCls));
    }
    const newAcc = {
      id: `acc-${teacherId}`,
      username: username.trim(),
      password,
      role: 'teacher',
      userId: teacherId,
      branchId,
      isActive: true,
      name: name.trim()
    };
    setUserAccounts(prev => [...prev, newAcc]);
    syncAccountToCloud(newAcc); // Fase 3: akun juga tersimpan di Supabase
    showToast(`Akun guru "${username.trim()}" berhasil dibuat untuk cabang ${branchId === 'branch-alam' ? 'Alam Arjuna' : 'Islam Plus Arjuna'}.`);
    return true;
  };

  // Tambah akun Kepala Sekolah (principal) → cabang aktif admin.
  // Kepsek TIDAK dibuatkan baris di kbtk_teachers (bukan guru pengampu),
  // pola sama dengan akun kepsek mock (userId 'principal-...').
  const addPrincipalAccount = ({ name, username, password }) => {
    if (!name?.trim() || !username?.trim() || !password?.trim()) {
      showToast('Nama, username, dan password wajib diisi.', 'error');
      return false;
    }
    if (usernameTaken(username)) {
      showToast(`Username "${username}" sudah dipakai. Gunakan yang lain.`, 'error');
      return false;
    }
    const branchId = currentBranchId;
    const principalId = `principal-${Date.now()}`;
    const newAcc = {
      id: `acc-${principalId}`,
      username: username.trim(),
      password,
      role: 'principal',
      userId: principalId,
      branchId,
      isActive: true,
      name: name.trim()
    };
    setUserAccounts(prev => [...prev, newAcc]);
    syncAccountToCloud(newAcc); // Fase 3: akun juga tersimpan di Supabase
    showToast(`Akun Kepala Sekolah "${username.trim()}" berhasil dibuat untuk cabang ${branchId === 'branch-alam' ? 'Alam Arjuna' : 'Islam Plus Arjuna'}.`);
    return true;
  };

  // Tambah akun orang tua → cabang aktif admin; bisa langsung menautkan anak-anaknya
  const addParentAccount = ({ name, phone, occupation, username, password, childIds = [] }) => {
    if (!name?.trim() || !username?.trim() || !password?.trim()) {
      showToast('Nama, username, dan password wajib diisi.', 'error');
      return null;
    }
    if (usernameTaken(username)) {
      showToast(`Username "${username}" sudah dipakai. Gunakan yang lain.`, 'error');
      return null;
    }
    const branchId = currentBranchId;
    const parentId = `parent-${Date.now()}`;
    const newParent = {
      id: parentId,
      branchId,
      name: name.trim(),
      phone: phone?.trim() || '-',
      childIds,
      color: pickColor(),
      photo: PARENT_PHOTO,
      occupation: occupation?.trim() || ''
    };
    setParents(prev => [...prev, newParent]);
    pushRow('kbtk_parents', parentToRow(newParent)); // Fase 3: sinkron ke Supabase
    // Tautkan anak-anak terpilih ke orang tua ini (laporan anak → dashboard orang tua ini)
    if (childIds.length > 0) {
      setChildrenList(prev => prev.map(c => (childIds.includes(c.id) ? { ...c, parentId } : c)));
      // Sinkronkan perubahan tautan anak ke Supabase
      childrenList.filter(c => childIds.includes(c.id)).forEach(c =>
        pushRow('kbtk_children', childToRow({ ...c, parentId }))
      );
    }
    const newAcc = {
      id: `acc-${parentId}`,
      username: username.trim(),
      password,
      role: 'parent',
      userId: parentId,
      branchId,
      isActive: true,
      name: name.trim()
    };
    setUserAccounts(prev => [...prev, newAcc]);
    syncAccountToCloud(newAcc); // Fase 3: akun juga tersimpan di Supabase
    showToast(`Akun orang tua "${username.trim()}" berhasil dibuat${childIds.length > 0 ? ` & tertaut ke ${childIds.length} ananda` : ''}.`);
    return parentId;
  };

  // Tambah identitas anak → cabang otomatis dari kelas; otomatis tertaut ke orang tua
  const addChildAccount = ({
    name, nickname, birthDate, classId, parentId, hobby,
    nis, nisn, gender, bornPlace, address, motherName, fatherName, parentPhone
  }) => {
    if (!name?.trim() || !classId || !parentId) {
      showToast('Nama, kelas, dan orang tua wajib dipilih.', 'error');
      return false;
    }
    const cls = classes.find(c => c.id === classId) || null;
    if (!cls) {
      showToast('Kelas tidak ditemukan.', 'error');
      return false;
    }
    const childId = `child-${Date.now()}`;
    const newChild = {
      id: childId,
      branchId: cls.branchId,
      name: name.trim(),
      nickname: nickname?.trim() || name.trim().split(' ')[0],
      age: calcAge(birthDate),
      classId: cls.id,
      parentId,
      teacherId: cls.homeroomTeacherId || null,
      color: pickColor(),
      photo: CHILD_PHOTO,
      birthDate: birthDate || null,
      hobby: hobby?.trim() || '-',
      nis: nis?.trim() || '',
      nisn: nisn?.trim() || '',
      gender: gender || '',
      bornPlace: bornPlace?.trim() || '',
      address: address?.trim() || '',
      motherName: motherName?.trim() || '',
      fatherName: fatherName?.trim() || '',
      parentPhone: parentPhone?.trim() || '',
    };
    setChildrenList(prev => [...prev, newChild]);
    pushRow('kbtk_children', childToRow(newChild)); // Fase 3: sinkron ke Supabase
    // Daftarkan anak di daftar anak milik orang tua (agar laporan masuk ke dashboard-nya)
    const targetParent = parents.find(p => p.id === parentId);
    setParents(prev => prev.map(p => (
      p.id === parentId ? { ...p, childIds: [...(p.childIds || []), childId] } : p
    )));
    if (targetParent) {
      pushRow('kbtk_parents', parentToRow({
        ...targetParent, childIds: [...(targetParent.childIds || []), childId]
      }));
    }
    showToast(`Ananda "${nickname?.trim() || name.trim()}" berhasil didaftarkan di ${cls.name} & tertaut ke orang tuanya.`);
    return true;
  };

  // ──── Edit & Hapus Akun (Admin) ────
  // Edit nama/username/reset password. Password baru di-hash dulu; jika kosong,
  // nilai tersimpan dipakai apa adanya (hash dari cloud tidak di-hash ulang).
  // Khusus: guru → homeroomClassId (pindah kelas tanggung jawaban);
  //         ortu → childIds (tautan anak ditambah/dilepas).
  const updateUserAccount = async (accountId, { name, username, password, homeroomClassId, childIds }) => {
    const target = userAccounts.find(a => a.id === accountId);
    if (!target) { showToast('Akun tidak ditemukan.', 'error'); return false; }
    const newUsername = String(username || '').trim();
    if (!newUsername) { showToast('Username wajib diisi.', 'error'); return false; }
    if (userAccounts.some(a => a.id !== accountId && a.username.toLowerCase() === newUsername.toLowerCase())) {
      showToast(`Username "${newUsername}" sudah dipakai akun lain.`, 'error');
      return false;
    }
    const newName = name?.trim() || target.name;
    const updated = { ...target, name: newName, username: newUsername };
    setUserAccounts(prev => prev.map(a => (a.id === accountId ? updated : a)));

    // Nama tampilan + penugasan ikut berubah di profil guru/ortu yang tertaut
    let extraNotice = '';
    if (target.userId) {
      if (target.role === 'teacher') {
        const t = teachers.find(x => x.id === target.userId);
        if (t) {
          const nameChanged = newName !== target.name;
          const classChanged = homeroomClassId !== undefined &&
            (t.homeroomClassId || null) !== (homeroomClassId || null);
          if (nameChanged || classChanged) {
            const newT = {
              ...t,
              name: newName,
              homeroomClassId: classChanged ? (homeroomClassId || null) : t.homeroomClassId
            };
            setTeachers(prev => prev.map(x => (x.id === t.id ? newT : x)));
            pushRow('kbtk_teachers', teacherToRow(newT));
          }
          if (classChanged) {
            const oldClassId = t.homeroomClassId || null;
            const newClassId = homeroomClassId || null;
            // Lepas dari kelas lama (jika masih tercatat sebagai walinya)
            if (oldClassId) {
              classes.filter(c => c.id === oldClassId && c.homeroomTeacherId === t.id).forEach(c => {
                const newCls = { ...c, homeroomTeacherId: null };
                setClasses(prev => prev.map(x => (x.id === newCls.id ? newCls : x)));
                pushRow('kbtk_classes', classToRow(newCls));
                // Anak kelas lama tidak lagi tanggung jawaban guru ini
                childrenList.filter(ch => ch.classId === oldClassId && ch.teacherId === t.id).forEach(ch => {
                  const newCh = { ...ch, teacherId: null };
                  setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                  pushRow('kbtk_children', childToRow(newCh));
                });
              });
            }
            // Jadikan wali kelas baru (menggantikan wali sebelumnya jika ada)
            if (newClassId) {
              const replacedTeacherId = classes.find(c => c.id === newClassId)?.homeroomTeacherId || null;
              classes.filter(c => c.id === newClassId).forEach(c => {
                const newCls = { ...c, homeroomTeacherId: t.id };
                setClasses(prev => prev.map(x => (x.id === newCls.id ? newCls : x)));
                pushRow('kbtk_classes', classToRow(newCls));
              });
              // Anak kelas baru otomatis jadi tanggung jawaban guru ini
              childrenList.filter(ch => ch.classId === newClassId && ch.teacherId !== t.id).forEach(ch => {
                const newCh = { ...ch, teacherId: t.id };
                setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                pushRow('kbtk_children', childToRow(newCh));
              });
              extraNotice = replacedTeacherId
                ? ' Wali kelas diganti (wali sebelumnya dilepas).'
                : ' Kelas tanggung jawab guru diperbarui.';
            } else {
              extraNotice = ' Guru dilepas dari wali kelas.';
            }
          }
        }
      } else if (target.role === 'parent') {
        const p = parents.find(x => x.id === target.userId);
        if (p) {
          const nameChanged = newName !== target.name;
          const childIdsChanged = childIds !== undefined &&
            JSON.stringify([...(childIds || [])].sort()) !== JSON.stringify([...(p.childIds || [])].sort());
          if (nameChanged || childIdsChanged) {
            const newP = {
              ...p,
              name: newName,
              childIds: childIds !== undefined ? (childIds || []) : p.childIds
            };
            setParents(prev => prev.map(x => (x.id === p.id ? newP : x)));
            pushRow('kbtk_parents', parentToRow(newP));
          }
          if (childIdsChanged) {
            const removed = (p.childIds || []).filter(id => !(childIds || []).includes(id));
            const added = (childIds || []).filter(id => !(p.childIds || []).includes(id));
            // Lepas tautan anak yang dihapus dari daftar
            removed.forEach(id => {
              const ch = childrenList.find(c => c.id === id);
              if (ch) {
                const newCh = { ...ch, parentId: null };
                setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                pushRow('kbtk_children', childToRow(newCh));
              }
            });
            // Tautkan anak yang baru ditambahkan
            added.forEach(id => {
              const ch = childrenList.find(c => c.id === id);
              if (ch) {
                const newCh = { ...ch, parentId: p.id };
                setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                pushRow('kbtk_children', childToRow(newCh));
              }
            });
            if (added.length || removed.length) {
              extraNotice = ` Tautan anak: ${added.length} ditautkan, ${removed.length} dilepas.`;
            }
          }
        }
      }
    }

    // Sinkron ke cloud: hash SHA-256 (password baru ATAU plaintext lokal lama)
    if (supabase) {
      try {
        const storedPassword = password
          ? await sha256Hex(password)
          : await toStoredPassword(target.password);
        const { error } = await supabase.from('kbtk_user_accounts').upsert({
          id: updated.id, username: updated.username, password: storedPassword,
          role: updated.role, name: updated.name || null, userId: updated.userId || null,
          isActive: updated.isActive !== false, branchId: updated.branchId || null
        });
        if (error) console.warn('Gagal update akun di Supabase (tetap tersimpan lokal):', error.message);
      } catch (err) {
        console.warn('Update akun gagal (offline?):', err);
      }
    }
    showToast(`Akun berhasil diperbarui.${extraNotice}`);
    return true;
  };

  // Hapus akun + data profil terkait (guru → lepas wali kelas; ortu → lepas tautan anak)
  const deleteUserAccount = (accountId) => {
    const target = userAccounts.find(a => a.id === accountId);
    if (!target) { showToast('Akun tidak ditemukan.', 'error'); return false; }
    if (currentUser && target.id === currentUser.id) {
      showToast('Tidak bisa menghapus akun yang sedang login.', 'error');
      return false;
    }
    setUserAccounts(prev => prev.filter(a => a.id !== accountId));
    deleteRow('kbtk_user_accounts', accountId);

    if (target.role === 'teacher' && target.userId) {
      const t = teachers.find(x => x.id === target.userId);
      if (t) {
        setTeachers(prev => prev.filter(x => x.id !== target.userId));
        deleteRow('kbtk_teachers', target.userId);
        // Lepas posisi wali kelas yang ia ampu
        classes.filter(c => c.homeroomTeacherId === target.userId).forEach(c => {
          const newCls = { ...c, homeroomTeacherId: null };
          setClasses(prev => prev.map(x => (x.id === newCls.id ? newCls : x)));
          pushRow('kbtk_classes', classToRow(newCls));
        });
      }
    } else if (target.role === 'parent' && target.userId) {
      const p = parents.find(x => x.id === target.userId);
      if (p) {
        setParents(prev => prev.filter(x => x.id !== target.userId));
        deleteRow('kbtk_parents', target.userId);
        // Lepas tautan anak-anaknya (identitas anak tetap ada, tanpa orang tua)
        childrenList.filter(c => c.parentId === target.userId).forEach(c => {
          const newC = { ...c, parentId: null };
          setChildrenList(prev => prev.map(x => (x.id === newC.id ? newC : x)));
          pushRow('kbtk_children', childToRow(newC));
        });
      }
    }
    showToast(`Akun "${target.username}" berhasil dihapus.`, 'info');
    return true;
  };

  // ──── Broadcast Pengumuman & Kegiatan (Admin) ────
  // targetBranchId: 'all' = semua cabang, atau id cabang tertentu.
  const addBroadcast = ({ title, message, category, targetBranchId }) => {
    if (!title?.trim() || !message?.trim()) {
      showToast('Judul dan isi broadcast wajib diisi.', 'error');
      return false;
    }
    const newBc = {
      id: `bc-${Date.now()}`,
      title: title.trim(),
      message: message.trim(),
      category: category || 'Pengumuman',
      targetBranchId: targetBranchId || 'all',
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name || 'Administrator Sekolah'
    };
    setBroadcasts(prev => [newBc, ...prev]);
    pushRow('kbtk_broadcasts', broadcastToRow(newBc)); // Fase 3: sinkron ke Supabase
    showToast(
      (targetBranchId || 'all') === 'all'
        ? 'Broadcast berhasil dikirim ke SEMUA cabang.'
        : `Broadcast berhasil dikirim ke cabang ${branches.find(b => b.id === targetBranchId)?.shortName || targetBranchId}.`
    );
    return true;
  };

  const deleteBroadcast = (id) => {
    setBroadcasts(prev => prev.filter(b => b.id !== id));
    // Fase 3: hapus juga di Supabase (jika terjangkau)
    if (supabase) {
      supabase.from('kbtk_broadcasts').delete().eq('id', id)
        .then(({ error }) => { if (error) console.warn('Gagal hapus broadcast di cloud:', error.message); })
        .catch(() => {});
    }
    showToast('Broadcast dihapus.', 'info');
  };

  const inBranch = (item) => normalizeBranch(item) === currentBranchId;

  // ─── Enrichment: field tampilan dihitung dari ID kelas resmi ───
  const classById = (id) => classes.find(k => k.id === id) || null;

  const enrichTeacher = (t) => {
    const cls = classById(t.homeroomClassId);
    return { ...t, class: cls ? cls.name : 'Semua Kelas' };
  };
  const enrichChild = (c) => {
    const cls = classById(c.classId);
    return { ...c, class: cls ? cls.name : '—', className: cls?.name || '—', classLevel: cls?.level || '' };
  };
  const enrichKbm = (k) => ({
    ...k,
    targetClass: k.classId ? (classById(k.classId)?.name || '—') : 'Semua Kelas'
  });
  const enrichCurriculum = (p) => ({
    ...p,
    targetGroup: classById(p.classId)?.name || 'Semua Kelas'
  });

  // Kelas cabang aktif + kelas yang menjadi tanggung jawab guru (wali kelas)
  const classList = classes.filter(inBranch);
  const myTeacherId = currentUser?.userId || currentUser?.id;
  const myClasses = currentUser?.role === 'teacher'
    ? classList.filter(c => c.homeroomTeacherId === myTeacherId)
    : [];
  const myClassIds = new Set(myClasses.map(c => c.id));
  const teacherClassChildIds = new Set(
    childrenList.filter(c => myClassIds.size > 0 && myClassIds.has(c.classId)).map(c => c.id)
  );

  // Anak-anak milik orang tua yang sedang login
  const myChildIds = currentUser?.role === 'parent' ? (currentUser.childIds || []) : [];
  const myChildIdSet = new Set(myChildIds);
  const myChildClassIds = new Set(
    childrenList.filter(c => myChildIdSet.has(c.id)).map(c => c.classId)
  );

  const scopedTeachers = teachers.filter(inBranch).map(enrichTeacher);
  const scopedParents = parents.filter(inBranch);
  const scopedChildren = childrenList.filter(inBranch).map(enrichChild);
  const scopedCurriculumPlans = curriculumPlans.filter(inBranch).map(enrichCurriculum);
  const scopedSchoolEvents = schoolEvents.filter(inBranch);
  const scopedAchievements = achievements.filter(inBranch);
  const scopedSchoolGallery = schoolGallery.filter(inBranch);
  const scopedComments = comments.filter(inBranch);
  const scopedRpphPlans = rpphPlans.filter(inBranch);
  const scopedProtaItems = protaItems.filter(p => !p.branchId || p.branchId === currentBranchId);
  const scopedIndicators = indicators.filter(i => !i.branchId || i.branchId === currentBranchId);
  const scopedRpmPlans = rpmPlans.filter(r => !r.branchId || r.branchId === currentBranchId);
  // ─── MBOIS Modul 2–4 (semua ter-scope per cabang) ───
  const scopedAssessments = assessments.filter(inBranch);
  const scopedSupervisions = supervisions.filter(inBranch);
  const scopedTeacherAttendances = teacherAttendances.filter(inBranch);
  const scopedTeachingJournals = teachingJournals.filter(inBranch);
  const scopedInventory = inventory.filter(inBranch);
  const scopedBopEntries = bopEntries.filter(inBranch);
  const scopedChats = chats.filter(inBranch);

  // KBM: orang tua hanya melihat KBM kelas anaknya + KBM "Semua Kelas" cabangnya
  const scopedKbmActivities = kbmActivities
    .filter(inBranch)
    .map(enrichKbm)
    .filter(k => {
      if (currentUser?.role === 'parent' && myChildClassIds.size > 0) {
        return !k.classId || myChildClassIds.has(k.classId);
      }
      return true;
    });

  // Laporan harian: ortu = anaknya sendiri; wali kelas = anak kelasnya; admin = semua
  const scopedDailyReports = dailyReports.filter(r => {
    if (!inBranch(r)) return false;
    if (myChildIdSet.size > 0) return myChildIdSet.has(r.childId);
    if (myClassIds.size > 0) return teacherClassChildIds.has(r.childId);
    return true;
  });

  // Buku Kenangan: ortu = dokumentasi yang men-tag anaknya; wali kelas = kelasnya
  const scopedDocumentation = documentation.filter(d => {
    if (!inBranch(d)) return false;
    if (myChildIdSet.size > 0) return (d.childIds || []).some(id => myChildIdSet.has(id));
    if (myClassIds.size > 0) return myClassIds.has(d.classId);
    return true;
  });

  // Respon ortu: ortu = respon anaknya; wali kelas = respon anak kelasnya
  const scopedParentResponses = parentResponses.filter(r => {
    if (!inBranch(r)) return false;
    if (myChildIdSet.size > 0) return myChildIdSet.has(r.childId);
    if (myClassIds.size > 0) return teacherClassChildIds.has(r.childId);
    return true;
  });

  const branchChildIds = new Set(scopedChildren.map(c => c.id));
  const scopedEvaluations = evaluations.filter(e => branchChildIds.has(e.childId));
  const scopedSemesterReports = semesterReports.filter(r => branchChildIds.has(r.childId));
  const scopedAttendances = attendances.filter(a => branchChildIds.has(a.childId));

  // Broadcast: tampil jika 'all' atau milik cabang aktif
  const scopedBroadcasts = broadcasts.filter(b =>
    !b.targetBranchId || b.targetBranchId === 'all' || b.targetBranchId === currentBranchId
  );
  // Daftar akun untuk admin console (per cabang aktif)
  const scopedUserAccounts = userAccounts.filter(a => normalizeBranch(a) === currentBranchId);

  // ─── Sharing & monitoring Kepala Sekolah — ter-scope per cabang aktif ───
  const scopedAnnualPrograms = annualPrograms
    .filter(p => !p.branchId || p.branchId === currentBranchId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const scopedCurriculumAdaptations = curriculumAdaptations
    .filter(p => !p.branchId || p.branchId === currentBranchId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const scopedPrincipalTasks = principalTasks
    .filter(t => !t.branchId || t.branchId === currentBranchId)
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));

  // ─── Aksi Kepala Sekolah ───
  // Konvensi target: targetTeacherIds null/[] = semua guru cabang; array id = guru tertentu.
  // `docType` = 'prota' | 'atp-cp' | 'ksp' (lihat src/utils/docTypes.js).
  const addAnnualProgram = ({ docType, title, academicYear, description, fileUrl, fileName, targetTeacherIds }) => {
    const type = getDocType(docType);
    if (!title?.trim()) { showToast(`Judul ${type.label} wajib diisi.`, 'error'); return false; }
    const newItem = {
      id: `${type.key}-${Date.now()}`,
      branchId: currentBranchId,
      docType: type.key,
      title: title.trim(),
      academicYear: (academicYear || '').trim() || null,
      description: (description || '').trim() || null,
      fileUrl: fileUrl || null,
      fileName: fileName || null,
      targetTeacherIds: targetTeacherIds?.length ? [...targetTeacherIds] : null,
      createdBy: currentUser?.name || currentUser?.username || 'Kepala Sekolah',
      createdAt: new Date().toISOString()
    };
    setAnnualPrograms(prev => [newItem, ...prev]);
    pushRow('kbtk_annual_programs', annualProgramToRow(newItem)); // Langkah 4: sinkron ke Supabase
    showToast(`${type.label} berhasil dibagikan ke ${newItem.targetTeacherIds ? `${newItem.targetTeacherIds.length} guru terpilih` : 'semua guru cabang'}${newItem.fileUrl ? ' (dengan lampiran)' : ''}.`);
    return true;
  };

  const addCurriculumAdaptation = ({ title, description, targetTeacherIds }) => {
    if (!title?.trim()) { showToast('Judul rencana adaptasi wajib diisi.', 'error'); return false; }
    const newItem = {
      id: `adapt-${Date.now()}`,
      branchId: currentBranchId,
      title: title.trim(),
      description: (description || '').trim() || null,
      targetTeacherIds: targetTeacherIds?.length ? [...targetTeacherIds] : null,
      createdBy: currentUser?.name || currentUser?.username || 'Kepala Sekolah',
      createdAt: new Date().toISOString()
    };
    setCurriculumAdaptations(prev => [newItem, ...prev]);
    pushRow('kbtk_curriculum_adaptations', adaptationToRow(newItem)); // Langkah 4: sinkron ke Supabase
    showToast(`Rencana adaptasi kurikulum dibagikan ke ${newItem.targetTeacherIds ? `${newItem.targetTeacherIds.length} guru terpilih` : 'semua guru cabang'}.`);
    return true;
  };

  // Hapus Prota / Adaptasi Kurikulum yang sudah dibagikan ke guru
  const deleteAnnualProgram = (id) => {
    setAnnualPrograms(prev => prev.filter(p => p.id !== id));
    deleteRow('kbtk_annual_programs', id);
    showToast('Prota dihapus.', 'info');
  };

  const deleteCurriculumAdaptation = (id) => {
    setCurriculumAdaptations(prev => prev.filter(a => a.id !== id));
    deleteRow('kbtk_curriculum_adaptations', id);
    showToast('Rencana adaptasi kurikulum dihapus.', 'info');
  };

  // teacherId null = tugas untuk SEMUA guru cabang (checklist kolektif)
  const addPrincipalTask = ({ teacherId, title, description, category, dueDate }) => {
    if (!title?.trim()) { showToast('Judul tugas wajib diisi.', 'error'); return false; }
    const newItem = {
      id: `task-${Date.now()}`,
      branchId: currentBranchId,
      teacherId: teacherId || null,
      title: title.trim(),
      description: (description || '').trim() || null,
      category: category || 'Pembelajaran',
      dueDate: dueDate || null,
      status: 'belum',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setPrincipalTasks(prev => [newItem, ...prev]);
    pushRow('kbtk_principal_tasks', taskToRow(newItem)); // Langkah 4: sinkron ke Supabase
    showToast(`Tugas ditambahkan ke pipeline ${newItem.teacherId ? 'guru terpilih' : 'semua guru cabang'}.`);
    return true;
  };

  const updatePrincipalTaskStatus = (taskId, status) => {
    const target = principalTasks.find(t => t.id === taskId);
    setPrincipalTasks(prev => prev.map(t =>
      t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
    ));
    if (target) {
      const updated = { ...target, status, updatedAt: new Date().toISOString() };
      pushRow('kbtk_principal_tasks', taskToRow(updated)); // Langkah 4: sinkron ke Supabase
    }
  };

  const deletePrincipalTask = (taskId) => {
    setPrincipalTasks(prev => prev.filter(t => t.id !== taskId));
    deleteRow('kbtk_principal_tasks', taskId); // Langkah 4: sinkron ke Supabase
    showToast('Tugas dihapus dari pipeline.', 'info');
  };

  const currentBranch = branches.find(b => b.id === currentBranchId) || branches[0];

  const selectedChild = scopedChildren.find(c => c.id === selectedChildId) || scopedChildren[0];

  const value = {
    currentUser,
    isAuthenticated: !!currentUser,
    login,
    logout,
    // Multi-branch
    branches,
    currentBranch,
    currentBranchId,
    setCurrentBranchId, // hanya dipakai superadmin untuk berpindah antar cabang
    selectedChildId,
    setSelectedChildId,
    selectedChild,
    // Data ter-scope per cabang
    teachers: scopedTeachers,
    parents: scopedParents,
    childrenList: scopedChildren,
    runningTexts,
    addRunningText,
    toggleRunningText,
    deleteRunningText,
    curriculumPlans: scopedCurriculumPlans,
    addCurriculumPlan,
    updateCurriculumPlan,
    deleteCurriculumPlan,
    // Jadwal harian & menu snack (dapat dikelola dari UI admin/guru)
    dailySchedules: dailySchedules.filter(s => !s.branchId || s.branchId === currentBranchId),
    addDailySchedule,
    updateDailySchedule,
    deleteDailySchedule,
    snackMenus: snackMenus.filter(s => !s.branchId || s.branchId === currentBranchId),
    addSnackMenu,
    updateSnackMenu,
    deleteSnackMenu,
    kbmActivities: scopedKbmActivities,
    addKbmActivity,
    updateKbmActivity,
    deleteKbmActivity,
    toggleLikeKbm,
    schoolEvents: scopedSchoolEvents,
    addSchoolEvent,
    updateSchoolEvent,
    deleteSchoolEvent,
    achievements: scopedAchievements,
    addAchievement,
    updateAchievement,
    deleteAchievement,
    schoolGallery: scopedSchoolGallery,
    addGalleryMedia,
    updateGalleryMedia,
    deleteGalleryMedia,
    comments: scopedComments,
    addComment,
    deleteComment,
    toggleReaction,
    markResponsesSeenByTeacher,
    reactionEmojis: REACTION_EMOJIS,
    chats: scopedChats,
    sendMessage,
    // Manajemen user & broadcast (admin)
    userAccounts: scopedUserAccounts,
    addTeacherAccount,
    addPrincipalAccount,
    addParentAccount,
    addChildAccount,
    updateUserAccount,
    deleteUserAccount,
    broadcasts: scopedBroadcasts,
    addBroadcast,
    deleteBroadcast,
    // ─── 4 Pilar Kurikulum Kepala Sekolah (Prota, CP-ATP, KKTP, Indikator) ───
    annualPrograms: scopedAnnualPrograms,
    addAnnualProgram,
    deleteAnnualProgram,
    protaItems: scopedProtaItems,
    addProtaItem,
    updateProtaItem,
    deleteProtaItem,
    importProtaItems,
    cpElements,
    addCpElement,
    updateCpElement,
    deleteCpElement,
    addTp,
    deleteTp,
    importCpAtpItems,
    kktpCriteria,
    updateKktpCriterion,
    importKktpItems,
    indicators: scopedIndicators,
    addIndicator,
    updateIndicator,
    deleteIndicator,
    importIndicators,
    resetToNationalStandard,
    // ─── RPM Mingguan Guru (Drag & Drop + Centang) & Review Kepsek ───
    rpmPlans: scopedRpmPlans,
    addRpmPlan,
    updateRpmPlan,
    deleteRpmPlan,
    reviewRpmPlan,
    curriculumAdaptations: scopedCurriculumAdaptations,
    addCurriculumAdaptation,
    deleteCurriculumAdaptation,
    principalTasks: scopedPrincipalTasks,
    addPrincipalTask,
    updatePrincipalTaskStatus,
    deletePrincipalTask,
    p5Themes,
    addP5Theme,
    updateP5Theme,
    deleteP5Theme,
    p5Dimensi: MOCK_P5_DIMENSI,
    rpphPlans: scopedRpphPlans,
    addRpphPlan,
    updateRpphPlan,
    deleteRpphPlan,
    // ─── Asesmen & Hasil Asesmen ───
    assessments: scopedAssessments,
    addAssessment,
    updateAssessment,
    deleteAssessment,
    saveBulkChecklist,
    // ─── Data Siswa & Validasi Laporan ───
    updateChildProfile,
    deleteChildProfile,
    validateSemesterReport,
    quickSwitchRole,
    // ─── MBOIS Modul 3: Supervisi/PKG, presensi guru, jurnal mengajar ───
    pkgRubric,
    addRubricItem,
    deleteRubricItem,
    supervisions: scopedSupervisions,
    addSupervision,
    updateSupervision,
    deleteSupervision,
    teacherAttendances: scopedTeacherAttendances,
    teacherCheckIn,
    teacherCheckOut,
    markTeacherAttendance,
    teachingJournals: scopedTeachingJournals,
    addTeachingJournal,
    updateTeachingJournal,
    deleteTeachingJournal,
    // ─── MBOIS Modul 4: Inventaris & BOP (ekspor administrasi) ───
    inventory: scopedInventory,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    bopEntries: scopedBopEntries,
    addBopEntry,
    deleteBopEntry,
    evaluations: scopedEvaluations,
    addOrUpdateEvaluation,
    deleteEvaluation,
    semesterReports: scopedSemesterReports,
    addOrUpdateSemesterReport,
    deleteSemesterReport,
    attendances: scopedAttendances,
    markAttendance,
    // Kelas resmi & fitur "Perjalanan Belajar Ananda"
    classList,
    myClasses,
    dailyReports: scopedDailyReports,
    addDailyReport,
    updateDailyReport,
    deleteDailyReport,
    documentation: scopedDocumentation,
    addDocumentation,
    updateDocumentation,
    deleteDocumentation,
    parentResponses: scopedParentResponses,
    addParentResponse,
    markResponsesSeen,
    markAttendanceBulk,
    uploadPhoto,
    isCloudMode: IS_CLOUD_MODE,
    toast,
    showToast
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
