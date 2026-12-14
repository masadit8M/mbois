import React, { createContext, useContext, useState, useEffect } from 'react';
import { SCHOOL_BRANCHES, DEFAULT_BRANCH_ID } from '../data/schoolConfig';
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

export const REACTION_EMOJIS = ['❤️', '👍', '👏', '😍', '🎉'];

const AppContext = createContext();

const ENV_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const IS_CLOUD_MODE = Boolean(
  supabase && ENV_SUPABASE_URL && !ENV_SUPABASE_URL.includes('placeholder-project')
);

const normalizeBranch = (item) => item?.branchId || item?.branch_id || DEFAULT_BRANCH_ID;

const makeAvatarUrl = (name, bgHex = '7B2FBE') =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'Arjuna')}&background=${bgHex}&color=ffffff&size=256&bold=true`;

const fileToDataUrl = (file) => new Promise((resolve) => {
  if (!file) { resolve(null); return; }
  if (typeof file === 'string') { resolve(file); return; }
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => resolve(null);
  reader.readAsDataURL(file);
});

const pushRow = async (table, row) => {
  if (!supabase) return;
  try {
    const { error } = await supabase.from(table).upsert(row);
    if (error) console.warn(`Gagal sinkron ${table} ke cloud:`, error.message);
  } catch (err) {
    console.warn(`Sinkron ${table} gagal:`, err);
  }
};

const deleteRow = async (table, id) => {
  if (!supabase) return;
  try {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) console.warn(`Gagal hapus ${table} di cloud:`, error.message);
  } catch (err) {
    console.warn(`Hapus ${table} gagal:`, err);
  }
};

const BUCKET_PHOTOS = 'photos';

const uploadMediaToBucket = async (file, folder, bucket = BUCKET_PHOTOS) => {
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
      // Fallback ke DataURL jika storage tidak dapat dijangkau
    }
  }
  return await fileToDataUrl(targetFile);
};

const uploadPhoto = (file, folder = 'misc') => uploadMediaToBucket(file, folder, BUCKET_PHOTOS);
const uploadGalleryPhoto = (file, folder = 'gallery') => uploadMediaToBucket(file, folder, BUCKET_PHOTOS);

// ─── Row Mappers (100% sinkron dengan skema PostgreSQL kbtk-db) ───
const teacherToRow = (t) => ({
  id: t.id, name: t.name, roleTitle: t.roleTitle || null, phone: t.phone || null,
  class: t.class || null, education: t.education || null, motto: t.motto || null, bio: t.bio || null,
  photo: t.photo || null, color: t.color || null,
  homeroomClassId: t.homeroomClassId || null, branch_id: t.branchId || null,
});
const rowToTeacher = (r) => ({
  id: r.id, name: r.name, roleTitle: r.roleTitle || 'Guru Pendidik', phone: r.phone || '-',
  class: r.class || '', education: r.education || '', motto: r.motto || '', bio: r.bio || '',
  photo: r.photo || makeAvatarUrl(r.name, r.branch_id === 'branch-alam' ? 'd97706' : '059669'),
  color: r.color || '#7B2FBE',
  homeroomClassId: r.homeroomClassId || null, branchId: r.branchId || r.branch_id || undefined,
});

const parentToRow = (p) => ({
  id: p.id, name: p.name, phone: p.phone || null, childIds: p.childIds || [],
  photo: p.photo || null, occupation: p.occupation || null, branch_id: p.branchId || null,
});
const rowToParent = (r) => ({
  id: r.id, name: r.name, phone: r.phone || '-', childIds: r.childIds || [],
  photo: r.photo || makeAvatarUrl(r.name, 'EC4899'), occupation: r.occupation || '',
  branchId: r.branchId || r.branch_id || undefined,
});

const childToRow = (c) => ({
  id: c.id, name: c.name, nickname: c.nickname || null, age: c.age || null, class: c.class || null,
  parentId: c.parentId || null, teacherId: c.teacherId || null, photo: c.photo || null,
  birthDate: c.birthDate || null, hobby: c.hobby || null, color: c.color || null,
  heightCm: c.heightCm ?? null, weightKg: c.weightKg ?? null, healthNotes: c.healthNotes || null,
  nis: c.nis || null, nisn: c.nisn || null, gender: c.gender || null,
  bornPlace: c.bornPlace || null, address: c.address || null,
  motherName: c.motherName || null, fatherName: c.fatherName || null, parentPhone: c.parentPhone || null,
  classId: c.classId || null, branch_id: c.branchId || null,
});
const rowToChild = (r) => ({
  id: r.id, name: r.name, nickname: r.nickname || r.name, age: r.age || '', class: r.class || '',
  parentId: r.parentId || null, teacherId: r.teacherId || null,
  photo: r.photo || makeAvatarUrl(r.nickname || r.name, '7B2FBE'),
  birthDate: r.birthDate || null, hobby: r.hobby || '', color: r.color || '#7B2FBE',
  heightCm: r.heightCm ?? null, weightKg: r.weightKg ?? null, healthNotes: r.healthNotes || '',
  nis: r.nis || '', nisn: r.nisn || '', gender: r.gender || '',
  bornPlace: r.bornPlace || '', address: r.address || '',
  motherName: r.motherName || '', fatherName: r.fatherName || '', parentPhone: r.parentPhone || '',
  classId: r.classId || null, branchId: r.branchId || r.branch_id || undefined,
});

const classToRow = (c) => ({
  id: c.id, branchId: c.branchId, level: c.level, name: c.name,
  homeroomTeacherId: c.homeroomTeacherId || null, color: c.color || null,
  ageRange: c.ageRange || null, schedule: c.schedule || null, capacity: c.capacity || 15,
});
const rowToClass = (r) => ({
  id: r.id, branchId: r.branchId, level: r.level, name: r.name,
  homeroomTeacherId: r.homeroomTeacherId || null, color: r.color || '#7B2FBE',
  ageRange: r.ageRange || '', schedule: r.schedule || '', capacity: r.capacity || 15,
});

const accountToRow = async (a) => ({
  id: a.id, username: a.username, password: await toStoredPassword(a.password),
  role: a.role, name: a.name || null, userId: a.userId || null,
  isActive: a.isActive !== false, branchId: a.branchId || null, branch_id: a.branchId || null,
});
const rowToAccount = (r) => ({
  id: r.id, username: r.username, password: r.password, role: r.role,
  userId: r.userId || r.id, branchId: r.branchId || r.branch_id || undefined,
  isActive: r.isActive !== false, name: r.name || r.username,
});

const broadcastToRow = (b) => ({
  id: b.id, title: b.title, message: b.message, category: b.category || 'Pengumuman',
  targetBranchId: b.targetBranchId || 'all', createdBy: b.createdBy || null,
  attachmentUrl: b.attachmentUrl || null, attachmentName: b.attachmentName || null,
  created_at: b.createdAt || new Date().toISOString(),
});
const rowToBroadcast = (r) => ({
  id: r.id, title: r.title, message: r.message, category: r.category || 'Pengumuman',
  targetBranchId: r.targetBranchId || 'all', createdBy: r.createdBy || '', createdAt: r.created_at,
  attachmentUrl: r.attachmentUrl || null, attachmentName: r.attachmentName || null,
});

const runningTextToRow = (r) => ({
  id: r.id, text: r.text, isActive: r.isActive !== false, priority: r.priority ?? 0,
});
const rowToRunningText = (r) => ({
  id: r.id, text: r.text, isActive: r.isActive !== false, priority: r.priority ?? 0,
});

const galleryToRow = (g) => ({
  id: g.id, title: g.title, category: g.category || 'KBM', mediaUrl: g.mediaUrl,
  uploaderName: g.uploaderName || null, branchId: g.branchId || null, branch_id: g.branchId || null,
  created_at: g.createdAt || new Date().toISOString(),
});
const rowToGallery = (r) => ({
  id: r.id, title: r.title, category: r.category || 'KBM', mediaUrl: r.mediaUrl,
  uploaderName: r.uploaderName || '', branchId: r.branchId || r.branch_id || undefined,
  createdAt: r.created_at,
});

const commentToRow = (c) => ({
  id: c.id, targetId: c.targetId, targetType: c.targetType, userId: c.userId,
  userName: c.userName, userRole: c.userRole, userPhoto: c.userPhoto || null,
  text: c.text || '', isReaction: !!c.isReaction, emoji: c.emoji || null,
  seenByTeacher: !!c.seenByTeacher, branchId: c.branchId || null, branch_id: c.branchId || null,
  timestamp: c.timestamp || new Date().toISOString(),
});
const rowToComment = (r) => ({
  id: r.id, targetId: r.targetId, targetType: r.targetType, userId: r.userId,
  userName: r.userName, userRole: r.userRole, userPhoto: r.userPhoto || null,
  text: r.text || '', isReaction: !!r.isReaction, emoji: r.emoji || null,
  seenByTeacher: !!r.seenByTeacher, branchId: r.branchId || r.branch_id || undefined,
  timestamp: r.timestamp || r.created_at || new Date().toISOString(),
});

const parentResponseToRow = (p) => ({
  id: p.id, targetType: p.targetType, targetId: p.targetId, childId: p.childId,
  parentId: p.parentId, parentName: p.parentName || null, text: p.text,
  seenByTeacher: !!p.seenByTeacher, branchId: p.branchId || null,
  created_at: p.timestamp || new Date().toISOString(),
});
const rowToParentResponse = (r) => ({
  id: r.id, targetType: r.targetType, targetId: r.targetId, childId: r.childId,
  parentId: r.parentId, parentName: r.parentName || 'Orang Tua', text: r.text,
  seenByTeacher: !!r.seenByTeacher, branchId: r.branchId || r.branch_id || undefined,
  timestamp: r.created_at || new Date().toISOString(),
});

const attendanceToRow = (a) => ({
  id: a.id, childId: a.childId, date: a.date, status: a.status,
  notes: a.notes || null, branchId: a.branchId || null,
});
const rowToAttendance = (r) => ({
  id: r.id, childId: r.childId, date: r.date, status: r.status,
  notes: r.notes || '', branchId: r.branchId || undefined,
});

const annualProgramToRow = (p) => ({
  id: p.id, branchId: p.branchId || null, docType: p.docType || 'prota', title: p.title,
  academicYear: p.academicYear || null, description: p.description || null,
  fileUrl: p.fileUrl || null, fileName: p.fileName || null,
  targetTeacherIds: p.targetTeacherIds || [], createdBy: p.createdBy || null,
  created_at: p.createdAt || new Date().toISOString(),
});
const rowToAnnualProgram = (r) => ({
  id: r.id, branchId: r.branchId || undefined, docType: r.docType || 'prota', title: r.title,
  academicYear: r.academicYear || '', description: r.description || '',
  fileUrl: r.fileUrl || null, fileName: r.fileName || null,
  targetTeacherIds: r.targetTeacherIds || [], createdBy: r.createdBy || '',
  createdAt: r.created_at,
});

const protaToRow = (p) => ({
  id: p.id, branchId: p.branchId || null, academicYear: p.academicYear || '2026/2027',
  semester: Number(p.semester) === 2 ? 2 : 1, month: p.month || '', weekRange: p.weekRange || '',
  theme: p.theme || '', subThemes: p.subThemes || [], ageGroups: p.ageGroups || ['KB', 'TK-A', 'TK-B'],
  notes: p.notes || '', updatedBy: p.updatedBy || null, updated_at: p.updatedAt || new Date().toISOString(),
});
const rowToProta = (r) => ({
  id: r.id, branchId: r.branchId || undefined, academicYear: r.academicYear || '2026/2027',
  semester: Number(r.semester) === 2 ? 2 : 1, month: r.month || '', weekRange: r.weekRange || '',
  theme: r.theme || '', subThemes: r.subThemes || [], ageGroups: r.ageGroups || ['KB', 'TK-A', 'TK-B'],
  notes: r.notes || '', updatedBy: r.updatedBy || '', updatedAt: r.updated_at || new Date().toISOString(),
});

const cpElementToRow = (c) => ({
  id: c.id, code: c.code || null, element: c.element, cp: c.cp || null,
  color: c.color || null, tps: c.tps || [], created_at: c.createdAt || new Date().toISOString(),
});
const rowToCpElement = (r) => ({
  id: r.id, code: r.code || '', element: r.element, cp: r.cp || '',
  color: r.color || '#7B2FBE', tps: r.tps || [], createdAt: r.created_at,
});

const kktpToRow = (k) => ({
  id: k.id, code: k.code || k.id, label: k.label || '', fullLabel: k.fullLabel || '',
  stars: k.stars ?? 1, color: k.color || '#7B2FBE', bg: k.bg || '#F3E8FF',
  description: k.description || '', reportPhrase: k.reportPhrase || '',
});
const rowToKktp = (r) => ({
  id: r.id, code: r.code || r.id, label: r.label || '', fullLabel: r.fullLabel || '',
  stars: r.stars ?? 1, color: r.color || '#7B2FBE', bg: r.bg || '#F3E8FF',
  description: r.description || '', reportPhrase: r.reportPhrase || '',
});

const indicatorToRow = (i) => ({
  id: i.id, branchId: i.branchId || null, cpId: i.cpId || 'cp-nabp', tpId: i.tpId || '',
  code: i.code || '', text: i.text || '', tpText: i.tpText || '',
  ageGroup: i.ageGroup || 'Semua', semester: Number(i.semester) === 2 ? 2 : 1,
});
const rowToIndicator = (r) => ({
  id: r.id, branchId: r.branchId || undefined, cpId: r.cpId || 'cp-nabp', tpId: r.tpId || '',
  code: r.code || '', text: r.text || '', tpText: r.tpText || '',
  ageGroup: r.ageGroup || 'Semua', semester: Number(r.semester) === 2 ? 2 : 1,
});

const rpmToRow = (r) => ({
  id: r.id, branchId: r.branchId || null, teacherId: r.teacherId || null, teacherName: r.teacherName || null,
  classId: r.classId || null, semester: Number(r.semester) || 1, weekNumber: Number(r.weekNumber) || 1,
  weekStart: r.weekStart || null, protaId: r.protaId || null, theme: r.theme || '', subTheme: r.subTheme || '',
  cpIds: r.cpIds || [], tpIds: r.tpIds || [], indicatorIds: r.indicatorIds || [],
  dailyMap: r.dailyMap || {}, activities: r.activities || '', looseParts: r.looseParts || '',
  teacherNotes: r.teacherNotes || '', status: r.status || 'submitted',
  principalFeedback: r.principalFeedback || '', approvedBy: r.approvedBy || null,
  created_at: r.createdAt || new Date().toISOString(), updated_at: r.updatedAt || new Date().toISOString(),
});
const rowToRpm = (r) => ({
  id: r.id, branchId: r.branchId || undefined, teacherId: r.teacherId || null, teacherName: r.teacherName || 'Guru Kelas',
  classId: r.classId || null, semester: Number(r.semester) || 1, weekNumber: Number(r.weekNumber) || 1,
  weekStart: r.weekStart || '', protaId: r.protaId || null, theme: r.theme || '', subTheme: r.subTheme || '',
  cpIds: r.cpIds || [], tpIds: r.tpIds || [], indicatorIds: r.indicatorIds || [],
  dailyMap: r.dailyMap || { Senin: [], Selasa: [], Rabu: [], Kamis: [], Jumat: [] },
  activities: r.activities || '', looseParts: r.looseParts || '', teacherNotes: r.teacherNotes || '',
  status: r.status || 'submitted', principalFeedback: r.principalFeedback || '', approvedBy: r.approvedBy || null,
  createdAt: r.created_at, updatedAt: r.updated_at,
});

const assessmentToRow = (a) => ({
  id: a.id, childId: a.childId, teacherId: a.teacherId || null, classId: a.classId || null,
  rpmId: a.rpmId || null, branchId: a.branchId || null, date: a.date, type: a.type || 'ceklis',
  score: a.score || null, notes: a.notes || '', items: a.items || [], cpIds: a.cpIds || [],
  tpIds: a.tpIds || [], indicatorIds: a.indicatorIds || [], mediaUrls: a.mediaUrls || [],
  shareToParent: a.shareToParent !== false, created_at: a.createdAt || new Date().toISOString(),
});
const rowToAssessment = (r) => ({
  id: r.id, childId: r.childId, teacherId: r.teacherId || null, classId: r.classId || null,
  rpmId: r.rpmId || null, branchId: r.branchId || undefined, date: r.date, type: r.type || 'ceklis',
  score: r.score || null, notes: r.notes || '', items: r.items || [], cpIds: r.cpIds || [],
  tpIds: r.tpIds || [], indicatorIds: r.indicatorIds || [], mediaUrls: r.mediaUrls || [],
  shareToParent: r.shareToParent !== false, createdAt: r.created_at,
});

const semesterReportToRow = (s) => ({
  id: s.id, childId: s.childId, academicYear: s.academicYear || null, semester: s.semester || null,
  evaluationsSummary: s.evaluationsSummary || {}, teacherNotes: s.teacherNotes || null,
  attendanceSummary: s.attendanceSummary || {}, heightWeight: s.heightWeight || null,
  validationStatus: s.validationStatus || null, validatedBy: s.validatedBy || null,
  validatedAt: s.validatedAt || null, principalNote: s.principalNote || null,
  branchId: s.branchId || null, branch_id: s.branchId || null,
});
const rowToSemesterReport = (r) => ({
  id: r.id, childId: r.childId, academicYear: r.academicYear || '', semester: r.semester || '',
  evaluationsSummary: r.evaluationsSummary || {}, teacherNotes: r.teacherNotes || '',
  attendanceSummary: r.attendanceSummary || {}, heightWeight: r.heightWeight || '',
  validationStatus: r.validationStatus || null, validatedBy: r.validatedBy || null,
  validatedAt: r.validatedAt || null, principalNote: r.principalNote || '',
  branchId: r.branchId || r.branch_id || undefined,
});

const PALETTE = ['#7B2FBE', '#EC4899', '#059669', '#D97706', '#2563EB', '#E11D48', '#0D9488'];
const pickColor = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];

const calcAge = (birthDate) => {
  if (!birthDate) return '';
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return '';
  const now = new Date();
  let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
  if (now.getDate() < b.getDate()) months -= 1;
  const y = Math.max(0, Math.floor(months / 12));
  const m = Math.max(0, months % 12);
  return `${y} Tahun ${m} Bulan`;
};

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('kbtk_user_v2');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [branches] = useState(SCHOOL_BRANCHES);
  const [currentBranchId, setCurrentBranchId] = useState(currentUser?.branchId || DEFAULT_BRANCH_ID);
  const [selectedChildId, setSelectedChildId] = useState(() => localStorage.getItem('kbtk_selected_child') || '');

  const DB_KEY = 'kbtk_db_v5';
  const savedDB = (() => {
    try { return JSON.parse(localStorage.getItem(DB_KEY)) || null; } catch { return null; }
  })();

  // State inti (100% dari cloud Postgres, nol dummy seed)
  const [teachers, setTeachers] = useState(savedDB?.teachers || []);
  const [parents, setParents] = useState(savedDB?.parents || []);
  const [childrenList, setChildrenList] = useState(savedDB?.children || []);
  const [classes, setClasses] = useState(savedDB?.classes || []);
  const [userAccounts, setUserAccounts] = useState(savedDB?.userAccounts || []);
  const [broadcasts, setBroadcasts] = useState(savedDB?.broadcasts || []);
  const [runningTexts, setRunningTexts] = useState(savedDB?.runningTexts || []);
  const [schoolGallery, setSchoolGallery] = useState(savedDB?.schoolGallery || []);
  const [comments, setComments] = useState(savedDB?.comments || []);
  const [parentResponses, setParentResponses] = useState(savedDB?.parentResponses || []);
  const [attendances, setAttendances] = useState(savedDB?.attendances || []);
  const [semesterReports, setSemesterReports] = useState(savedDB?.semesterReports || []);

  // 4 Pilar Kurikulum Kepala Sekolah
  const [annualPrograms, setAnnualPrograms] = useState(savedDB?.annualPrograms || []);
  const [protaItems, setProtaItems] = useState(savedDB?.protaItems?.length ? savedDB.protaItems : DEFAULT_PROTA_ITEMS);
  const [cpElements, setCpElements] = useState(savedDB?.cpElements?.length ? savedDB.cpElements : DEFAULT_CP_ELEMENTS);
  const [kktpCriteria, setKktpCriteria] = useState(savedDB?.kktpCriteria?.length ? savedDB.kktpCriteria : DEFAULT_KKTP_CRITERIA);
  const [indicators, setIndicators] = useState(savedDB?.indicators?.length ? savedDB.indicators : DEFAULT_INDICATORS);

  // RPM Mingguan & Asesmen Otentik Guru
  const [rpmPlans, setRpmPlans] = useState(savedDB?.rpmPlans || []);
  const [assessments, setAssessments] = useState(savedDB?.assessments || []);

  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 3500);
  };

  // Simpan cache lokal (hanya dari data riil)
  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify({
        userAccounts, teachers, parents, children: childrenList, classes, broadcasts,
        runningTexts, schoolGallery, comments, parentResponses, attendances, semesterReports,
        annualPrograms, protaItems, cpElements, kktpCriteria, indicators, rpmPlans, assessments,
      }));
    } catch {
      // Abaikan bila kuota localStorage penuh
    }
  }, [
    userAccounts, teachers, parents, childrenList, classes, broadcasts,
    runningTexts, schoolGallery, comments, parentResponses, attendances, semesterReports,
    annualPrograms, protaItems, cpElements, kktpCriteria, indicators, rpmPlans, assessments,
  ]);

  const syncAccountToCloud = async (acc) => {
    if (!supabase) return;
    try {
      const row = await accountToRow(acc);
      const { error } = await supabase.from('kbtk_user_accounts').upsert(row);
      if (error) console.warn('Gagal sinkron akun ke cloud:', error.message);
    } catch (err) {
      console.warn('Sinkron akun gagal:', err);
    }
  };

  // Sinkronisasi penuh dari PostgreSQL saat startup (cloud selalu otoritatif)
  useEffect(() => {
    if (!IS_CLOUD_MODE) return;

    const pullTable = async (table, fromRow, setState, sorter) => {
      try {
        const { data, error } = await supabase.from(table).select('*');
        if (error) { console.warn(`Sinkron ${table} gagal:`, error.message); return; }
        const mapped = (data || []).map(fromRow);
        setState(sorter ? [...mapped].sort(sorter) : mapped);
      } catch (err) {
        console.warn(`Sinkron ${table} dilewati:`, err);
      }
    };

    const pullCurriculumTable = async (table, fallbackRows, toRow, fromRow, setState, sorter) => {
      try {
        const { data, error } = await supabase.from(table).select('*');
        if (error) { console.warn(`Sinkron ${table} gagal:`, error.message); return; }
        if (data && data.length > 0) {
          const mapped = data.map(fromRow);
          setState(sorter ? [...mapped].sort(sorter) : mapped);
        } else if (fallbackRows.length > 0) {
          const rows = await Promise.all(fallbackRows.map(toRow));
          await supabase.from(table).upsert(rows);
          setState(fallbackRows);
        }
      } catch (err) {
        console.warn(`Sinkron ${table} dilewati:`, err);
      }
    };

    (async () => {
      await Promise.all([
        pullTable('kbtk_teachers', rowToTeacher, setTeachers),
        pullTable('kbtk_parents', rowToParent, setParents),
        pullTable('kbtk_children', rowToChild, setChildrenList,
          (a, b) => String(a.name || '').localeCompare(String(b.name || ''))),
        pullTable('kbtk_classes', rowToClass, setClasses),
        pullTable('kbtk_user_accounts', rowToAccount, setUserAccounts),
        pullTable('kbtk_broadcasts', rowToBroadcast, setBroadcasts,
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
        pullTable('kbtk_running_texts', rowToRunningText, setRunningTexts,
          (a, b) => (a.priority || 0) - (b.priority || 0)),
        pullTable('kbtk_school_gallery', rowToGallery, setSchoolGallery,
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
        pullTable('kbtk_comments', rowToComment, setComments,
          (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)),
        pullTable('kbtk_parent_responses', rowToParentResponse, setParentResponses,
          (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)),
        pullTable('kbtk_attendances', rowToAttendance, setAttendances,
          (a, b) => String(b.date || '').localeCompare(String(a.date || ''))),
        pullTable('kbtk_semester_reports', rowToSemesterReport, setSemesterReports),
        pullTable('kbtk_annual_programs', rowToAnnualProgram, setAnnualPrograms,
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)),
        pullCurriculumTable('kbtk_prota_items', DEFAULT_PROTA_ITEMS, protaToRow, rowToProta, setProtaItems),
        pullCurriculumTable('kbtk_cp_elements', DEFAULT_CP_ELEMENTS, cpElementToRow, rowToCpElement, setCpElements),
        pullCurriculumTable('kbtk_kktp_criteria', DEFAULT_KKTP_CRITERIA, kktpToRow, rowToKktp, setKktpCriteria),
        pullCurriculumTable('kbtk_indicators', DEFAULT_INDICATORS, indicatorToRow, rowToIndicator, setIndicators),
        pullTable('kbtk_rpm_plans', rowToRpm, setRpmPlans,
          (a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0)),
        pullTable('kbtk_assessments', rowToAssessment, setAssessments,
          (a, b) => String(b.date || '').localeCompare(String(a.date || ''))),
      ]);
    })();
  }, []);

  // ─── Login & Logout (Cloud-only) ───
  const login = async (username, password) => {
    let foundAcc = null;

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
            foundAcc = rowToAccount(row);
          }
        }
      } catch (err) {
        console.warn('Login via cloud gagal:', err);
      }
    }

    if (!foundAcc) {
      showToast('Username atau password salah!', 'error');
      return false;
    }
    if (foundAcc.isActive === false) {
      showToast('Akun ini sedang dinonaktifkan. Silakan hubungi admin sekolah.', 'error');
      return false;
    }

    const branchId = normalizeBranch(foundAcc);
    let userDetails = { ...foundAcc, branchId };
    setCurrentBranchId(branchId);

    if (foundAcc.role === 'teacher') {
      let t = teachers.find(item => item.id === foundAcc.userId);
      if (!t && supabase) {
        const { data } = await supabase.from('kbtk_teachers').select('*').eq('id', foundAcc.userId).limit(1);
        if (data?.[0]) t = rowToTeacher(data[0]);
      }
      if (t) userDetails = { ...userDetails, ...t, role: 'teacher', userId: foundAcc.userId, id: foundAcc.id };
    } else if (foundAcc.role === 'parent') {
      let p = parents.find(item => item.id === foundAcc.userId);
      if (!p && supabase) {
        const { data } = await supabase.from('kbtk_parents').select('*').eq('id', foundAcc.userId).limit(1);
        if (data?.[0]) p = rowToParent(data[0]);
      }
      if (p) {
        userDetails = { ...userDetails, ...p, role: 'parent', userId: foundAcc.userId, id: foundAcc.id };
        if (p.childIds?.length > 0) {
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
    setSelectedChildId('');
    localStorage.removeItem('kbtk_user_v2');
    localStorage.removeItem('kbtk_selected_child');
    showToast('Anda telah keluar dari aplikasi.', 'info');
  };

  // ─── Running Text ───
  const addRunningText = (text) => {
    const newItem = { id: `rt-${Date.now()}`, text: text.trim(), isActive: true, priority: runningTexts.length + 1 };
    setRunningTexts(prev => [...prev, newItem]);
    pushRow('kbtk_running_texts', runningTextToRow(newItem));
    showToast('Running text pengumuman berhasil ditambahkan.');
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
    showToast('Running text dihapus.', 'info');
  };

  // ─── 4 Pilar Kurikulum Kepala Sekolah ───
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
      createdAt: new Date().toISOString(),
    };
    setAnnualPrograms(prev => [newItem, ...prev]);
    pushRow('kbtk_annual_programs', annualProgramToRow(newItem));
    showToast(`${type.label} berhasil dibagikan ke seluruh guru cabang.`);
    return true;
  };

  const deleteAnnualProgram = (id) => {
    setAnnualPrograms(prev => prev.filter(p => p.id !== id));
    deleteRow('kbtk_annual_programs', id);
    showToast('Dokumen kurikulum dihapus.', 'info');
  };

  const addProtaItem = (data) => {
    if (!data?.theme?.trim()) { showToast('Judul tema Prota wajib diisi.', 'error'); return false; }
    const item = {
      id: `prota-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      branchId: currentBranchId,
      academicYear: data.academicYear || '2026/2027',
      semester: Number(data.semester) === 2 ? 2 : 1,
      month: data.month || 'Bulanan',
      weekRange: data.weekRange || 'Minggu 1–4',
      theme: data.theme.trim(),
      subThemes: Array.isArray(data.subThemes)
        ? data.subThemes
        : String(data.subThemes || '').split(/[,;|]/).map(s => s.trim()).filter(Boolean),
      ageGroups: data.ageGroups?.length ? data.ageGroups : ['KB', 'TK-A', 'TK-B'],
      notes: data.notes || '',
      updatedBy: currentUser?.name || 'Kepala Sekolah',
      updatedAt: new Date().toISOString(),
    };
    setProtaItems(prev => [...prev, item]);
    pushRow('kbtk_prota_items', protaToRow(item));
    showToast('Tema Prota ditambahkan & langsung tersedia di Guru.');
    return item;
  };

  const deleteProtaItem = (id) => {
    setProtaItems(prev => prev.filter(p => p.id !== id));
    deleteRow('kbtk_prota_items', id);
    showToast('Tema Prota dihapus.', 'info');
  };

  const importProtaItems = (items = [], replace = false) => {
    if (!items.length) return 0;
    const stamped = items.map(it => ({
      ...it, branchId: currentBranchId,
      updatedBy: currentUser?.name || 'Kepala Sekolah',
      updatedAt: new Date().toISOString(),
    }));
    setProtaItems(prev => (replace ? stamped : [...prev, ...stamped]));
    stamped.forEach(it => pushRow('kbtk_prota_items', protaToRow(it)));
    showToast(`${stamped.length} tema Prota berhasil diimpor & dibagikan ke Guru.`);
    return stamped.length;
  };

  const addTp = (cpId, tp) => {
    if (!String(tp.text || '').trim()) return;
    const target = cpElements.find(c => c.id === cpId);
    if (!target) return;
    const item = {
      id: `tp-${Date.now()}`,
      text: tp.text.trim(),
      ageGroup: tp.ageGroup || 'Semua',
      semester: Number(tp.semester) === 2 ? 2 : 1,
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

  const importCpAtpItems = (rows = []) => {
    if (!rows.length) return 0;
    setCpElements(prev => prev.map(cp => {
      const incoming = rows.filter(r => r.cpId === cp.id).map(r => ({
        id: r.id,
        text: r.code ? `[${r.code}] ${r.text}` : r.text,
        ageGroup: r.ageGroup || 'Semua',
        semester: r.semester || 1,
      }));
      if (!incoming.length) return cp;
      const updated = { ...cp, tps: [...(cp.tps || []), ...incoming] };
      pushRow('kbtk_cp_elements', cpElementToRow(updated));
      return updated;
    }));
    showToast(`${rows.length} Tujuan Pembelajaran (CP-ATP) berhasil diimpor.`);
    return rows.length;
  };

  const updateKktpCriterion = (id, patch) => {
    setKktpCriteria(prev => prev.map(k => {
      if (k.id !== id) return k;
      const updated = { ...k, ...patch };
      pushRow('kbtk_kktp_criteria', kktpToRow(updated));
      return updated;
    }));
    showToast('Skala KKTP diperbarui untuk seluruh Guru.');
  };

  const importKktpItems = (items = []) => {
    if (!items.length) return 0;
    setKktpCriteria(prev => prev.map(k => {
      const found = items.find(it => it.id === k.id || it.code === k.code);
      const updated = found ? { ...k, ...found } : k;
      pushRow('kbtk_kktp_criteria', kktpToRow(updated));
      return updated;
    }));
    showToast(`${items.length} kriteria KKTP diperbarui.`);
    return items.length;
  };

  const addIndicator = (data) => {
    if (!data?.text?.trim()) { showToast('Teks indikator wajib diisi.', 'error'); return false; }
    const item = {
      id: `ind-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      branchId: currentBranchId,
      cpId: data.cpId || 'cp-nabp',
      tpId: data.tpId || '',
      code: data.code?.trim() || `IND-${indicators.length + 1}`,
      text: data.text.trim(),
      tpText: data.tpText || '',
      ageGroup: data.ageGroup || 'Semua',
      semester: Number(data.semester) === 2 ? 2 : 1,
    };
    setIndicators(prev => [item, ...prev]);
    pushRow('kbtk_indicators', indicatorToRow(item));
    showToast('Kartu Indikator ditambahkan & siap di-drag Guru ke RPM.');
    return item;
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
    showToast(`${stamped.length} Kartu Indikator siap digunakan Guru di RPM & Asesmen!`);
    return stamped.length;
  };

  const resetToNationalStandard = () => {
    setProtaItems(DEFAULT_PROTA_ITEMS);
    setCpElements(DEFAULT_CP_ELEMENTS);
    setKktpCriteria(DEFAULT_KKTP_CRITERIA);
    setIndicators(DEFAULT_INDICATORS);
    DEFAULT_PROTA_ITEMS.forEach(p => pushRow('kbtk_prota_items', protaToRow(p)));
    DEFAULT_CP_ELEMENTS.forEach(c => pushRow('kbtk_cp_elements', cpElementToRow(c)));
    DEFAULT_KKTP_CRITERIA.forEach(k => pushRow('kbtk_kktp_criteria', kktpToRow(k)));
    DEFAULT_INDICATORS.forEach(i => pushRow('kbtk_indicators', indicatorToRow(i)));
    showToast('Acuan kurikulum dipulihkan ke Standar Nasional PAUD Kurikulum Merdeka.');
  };

  // ─── RPM Mingguan Guru & Validasi Kepsek ───
  const addRpmPlan = (data) => {
    if (!data?.theme?.trim()) { showToast('Pilih tema Prota atau tulis tema RPM terlebih dahulu.', 'error'); return false; }
    const now = new Date().toISOString();
    const item = {
      id: `rpm-${Date.now()}`,
      branchId: currentUser?.branchId || currentBranchId,
      teacherId: currentUser?.userId || currentUser?.id,
      teacherName: currentUser?.name || 'Guru Kelas',
      classId: data.classId || null,
      semester: Number(data.semester) === 2 ? 2 : 1,
      weekNumber: Number(data.weekNumber) || 1,
      weekStart: data.weekStart || now.split('T')[0],
      protaId: data.protaId || null,
      theme: data.theme.trim(),
      subTheme: data.subTheme || '',
      cpIds: data.cpIds || [],
      tpIds: data.tpIds || [],
      indicatorIds: data.indicatorIds || [],
      dailyMap: data.dailyMap || { Senin: [], Selasa: [], Rabu: [], Kamis: [], Jumat: [] },
      activities: data.activities || '',
      looseParts: data.looseParts || '',
      teacherNotes: data.teacherNotes || '',
      status: data.status || 'submitted',
      principalFeedback: '',
      approvedBy: null,
      createdAt: now,
      updatedAt: now,
    };
    setRpmPlans(prev => [item, ...prev]);
    pushRow('kbtk_rpm_plans', rpmToRow(item));
    showToast(item.status === 'submitted'
      ? 'RPM Mingguan dikirim ke Kepala Sekolah & siap dipakai Asesmen!'
      : 'Draft RPM Mingguan tersimpan.');
    return item;
  };

  const updateRpmPlan = (id, patch) => {
    setRpmPlans(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updated = { ...r, ...patch, updatedAt: new Date().toISOString() };
      pushRow('kbtk_rpm_plans', rpmToRow(updated));
      return updated;
    }));
    showToast('RPM Mingguan diperbarui.');
  };

  const deleteRpmPlan = (id) => {
    setRpmPlans(prev => prev.filter(r => r.id !== id));
    deleteRow('kbtk_rpm_plans', id);
    showToast('RPM Mingguan dihapus.', 'info');
  };

  const reviewRpmPlan = (id, { status, feedback }) => {
    setRpmPlans(prev => prev.map(r => {
      if (r.id !== id) return r;
      const updated = {
        ...r,
        status: status || 'approved',
        principalFeedback: feedback ?? r.principalFeedback,
        approvedBy: currentUser?.name || 'Kepala Sekolah',
        updatedAt: new Date().toISOString(),
      };
      pushRow('kbtk_rpm_plans', rpmToRow(updated));
      return updated;
    }));
    showToast(status === 'approved'
      ? 'RPM disetujui 👍 Notifikasi terkirim ke Guru.'
      : 'Catatan masukan dikirim ke Guru.');
  };

  // ─── Asesmen Otentik Guru ───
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
      createdAt: new Date().toISOString(),
    };
    setAssessments(prev => [item, ...prev]);
    pushRow('kbtk_assessments', assessmentToRow(item));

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

  const deleteAssessment = (id) => {
    setAssessments(prev => prev.filter(a => a.id !== id));
    deleteRow('kbtk_assessments', id);
    showToast('Asesmen dihapus.', 'info');
  };

  // ─── Profil Siswa, Presensi & e-Rapor ───
  const updateChildProfile = (childId, patch) => {
    setChildrenList(prev => prev.map(c => {
      if (c.id !== childId) return c;
      const cls = patch.classId ? classes.find(k => k.id === patch.classId) : null;
      const updated = {
        ...c,
        ...patch,
        ...(cls ? { class: cls.name, teacherId: cls.homeroomTeacherId || c.teacherId } : {}),
        ...(patch.birthDate ? { age: calcAge(patch.birthDate) } : {}),
      };
      pushRow('kbtk_children', childToRow(updated));
      return updated;
    }));
    showToast('Data siswa berhasil diperbarui.');
  };

  const markAttendance = (childId, status, notes = '') => {
    const today = new Date().toISOString().split('T')[0];
    const existing = attendances.find(a => a.childId === childId && a.date === today);
    const childObj = childrenList.find(c => c.id === childId);
    const saved = existing
      ? { ...existing, status, notes }
      : {
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          childId,
          date: today,
          status,
          notes,
          branchId: childObj?.branchId || currentBranchId,
        };
    setAttendances(prev => (
      existing ? prev.map(a => (a.id === existing.id ? saved : a)) : [saved, ...prev]
    ));
    pushRow('kbtk_attendances', attendanceToRow(saved));
    showToast(`Presensi ${childObj?.nickname || 'ananda'} ditandai: ${status}`);
  };

  const addOrUpdateSemesterReport = (reportData) => {
    const existing = semesterReports.find(
      r => r.childId === reportData.childId && r.semester === reportData.semester && r.academicYear === reportData.academicYear
    );
    const childObj = childrenList.find(c => c.id === reportData.childId);
    const saved = existing
      ? { ...existing, ...reportData }
      : {
          id: reportData.id || `rep-${Date.now()}`,
          branchId: childObj?.branchId || currentBranchId,
          ...reportData,
        };
    setSemesterReports(prev => (
      existing ? prev.map(r => (r.id === existing.id ? saved : r)) : [saved, ...prev]
    ));
    pushRow('kbtk_semester_reports', semesterReportToRow(saved));
    showToast(saved.validationStatus === 'validated'
      ? 'Laporan Rapor Siswa disahkan oleh Kepala Sekolah ✅'
      : 'Rapor Semester disimpan & diterbitkan ke Orang Tua.');
    return saved;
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

  const addParentResponse = (targetType, targetId, childId, text) => {
    if (!String(text || '').trim()) return;
    const item = {
      id: `resp-${Date.now()}`,
      targetType,
      targetId,
      childId,
      parentId: currentUser?.userId || currentUser?.id,
      parentName: currentUser?.name || 'Orang Tua',
      text: text.trim(),
      seenByTeacher: false,
      branchId: currentUser?.branchId || currentBranchId,
      timestamp: new Date().toISOString(),
    };
    setParentResponses(prev => [item, ...prev]);
    pushRow('kbtk_parent_responses', parentResponseToRow(item));
    showToast('Refleksi orang tua berhasil dikirim ke rapor!');
  };

  // ─── Galeri & Komentar / Reaksi ───
  const addGalleryMedia = async (title, category, mediaFileOrUrl) => {
    const url = mediaFileOrUrl ? await uploadGalleryPhoto(mediaFileOrUrl, 'gallery') : null;
    const newItem = {
      id: `gal-${Date.now()}`,
      branchId: currentBranchId,
      title: title.trim(),
      category: category || 'KBM',
      mediaUrl: url,
      uploaderName: currentUser?.name || 'Guru / Admin',
      createdAt: new Date().toISOString(),
    };
    setSchoolGallery(prev => [newItem, ...prev]);
    pushRow('kbtk_school_gallery', galleryToRow(newItem));
    showToast('Media berhasil ditambahkan ke Galeri Cloud.');
  };

  const updateGalleryMedia = (id, patch) => {
    const target = schoolGallery.find(g => g.id === id);
    if (!target) return;
    const updated = { ...target, ...patch };
    setSchoolGallery(prev => prev.map(g => (g.id === id ? updated : g)));
    pushRow('kbtk_school_gallery', galleryToRow(updated));
    showToast('Data galeri diperbarui.');
  };

  const deleteGalleryMedia = (id) => {
    setSchoolGallery(prev => prev.filter(g => g.id !== id));
    deleteRow('kbtk_school_gallery', id);
    showToast('Media dihapus dari galeri.', 'info');
  };

  const addComment = (targetId, targetType, text) => {
    if (!String(text || '').trim()) return;
    const newComment = {
      id: `comm-${Date.now()}`,
      branchId: currentBranchId,
      targetId,
      targetType,
      userId: currentUser?.userId || currentUser?.id || 'guest',
      userName: currentUser?.name || currentUser?.username || 'Pengguna',
      userRole: currentUser?.role || 'parent',
      userPhoto: currentUser?.photo || makeAvatarUrl(currentUser?.name || 'User'),
      text: text.trim(),
      isReaction: false,
      emoji: null,
      seenByTeacher: currentUser?.role !== 'parent',
      timestamp: new Date().toISOString(),
    };
    setComments(prev => [newComment, ...prev]);
    pushRow('kbtk_comments', commentToRow(newComment));
    showToast('Tanggapan Anda telah terkirim.');
  };

  const toggleReaction = (targetId, targetType, emoji) => {
    if (!currentUser) return;
    const myUid = currentUser.userId || currentUser.id;
    const existing = comments.find(
      c => c.targetId === targetId && c.targetType === targetType && c.userId === myUid && c.isReaction
    );
    if (existing && existing.emoji === emoji) {
      setComments(prev => prev.filter(c => c.id !== existing.id));
      deleteRow('kbtk_comments', existing.id);
      return;
    }
    if (existing) {
      const updated = { ...existing, emoji, text: emoji, seenByTeacher: currentUser.role !== 'parent', timestamp: new Date().toISOString() };
      setComments(prev => prev.map(c => (c.id === existing.id ? updated : c)));
      pushRow('kbtk_comments', commentToRow(updated));
      return;
    }
    const newReaction = {
      id: `react-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      branchId: currentBranchId,
      targetId,
      targetType,
      userId: myUid,
      userName: currentUser.name || currentUser.username || 'Pengguna',
      userRole: currentUser.role || 'parent',
      userPhoto: currentUser.photo || makeAvatarUrl(currentUser.name || 'User'),
      text: emoji,
      isReaction: true,
      emoji,
      seenByTeacher: currentUser.role !== 'parent',
      timestamp: new Date().toISOString(),
    };
    setComments(prev => [newReaction, ...prev]);
    pushRow('kbtk_comments', commentToRow(newReaction));
  };

  const deleteComment = (commentId) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
    deleteRow('kbtk_comments', commentId);
    showToast('Komentar dihapus.', 'info');
  };

  // ─── Manajemen Akun & Relasi (Superadmin) ───
  const usernameTaken = (username) =>
    userAccounts.some(a => a.username.toLowerCase() === String(username).trim().toLowerCase());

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
    const bgHex = branchId === 'branch-alam' ? 'd97706' : '059669';
    const newTeacher = {
      id: teacherId,
      branchId,
      name: name.trim(),
      roleTitle: roleTitle?.trim() || (cls ? `Wali Kelas ${cls.name}` : 'Guru Pendidik'),
      phone: phone?.trim() || '-',
      class: cls?.name || '',
      homeroomClassId: cls?.id || null,
      color: branchId === 'branch-alam' ? '#d97706' : '#059669',
      photo: makeAvatarUrl(name.trim(), bgHex),
      education: '',
      motto: '',
      bio: '',
    };
    setTeachers(prev => [...prev, newTeacher]);
    pushRow('kbtk_teachers', teacherToRow(newTeacher));

    if (cls) {
      const newCls = { ...cls, homeroomTeacherId: teacherId };
      setClasses(prev => prev.map(c => (c.id === cls.id ? newCls : c)));
      pushRow('kbtk_classes', classToRow(newCls));
      childrenList.filter(ch => ch.classId === cls.id).forEach(ch => {
        const updatedCh = { ...ch, teacherId };
        setChildrenList(prev => prev.map(x => (x.id === ch.id ? updatedCh : x)));
        pushRow('kbtk_children', childToRow(updatedCh));
      });
    }

    const newAcc = {
      id: `acc-${teacherId}`,
      username: username.trim(),
      password,
      role: 'teacher',
      userId: teacherId,
      branchId,
      isActive: true,
      name: name.trim(),
    };
    setUserAccounts(prev => [...prev, newAcc]);
    syncAccountToCloud(newAcc);
    showToast(`Akun guru "${username.trim()}" berhasil dibuat.`);
    return true;
  };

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
      name: name.trim(),
    };
    setUserAccounts(prev => [...prev, newAcc]);
    syncAccountToCloud(newAcc);
    showToast(`Akun Kepala Sekolah "${username.trim()}" berhasil dibuat.`);
    return true;
  };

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
      photo: makeAvatarUrl(name.trim(), 'EC4899'),
      occupation: occupation?.trim() || '',
    };
    setParents(prev => [...prev, newParent]);
    pushRow('kbtk_parents', parentToRow(newParent));

    if (childIds.length > 0) {
      setChildrenList(prev => prev.map(c => (childIds.includes(c.id) ? { ...c, parentId } : c)));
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
      name: name.trim(),
    };
    setUserAccounts(prev => [...prev, newAcc]);
    syncAccountToCloud(newAcc);
    showToast(`Akun orang tua "${username.trim()}" berhasil dibuat.`);
    return parentId;
  };

  const addChildAccount = ({
    name, nickname, birthDate, classId, parentId, hobby,
    nis, nisn, gender, bornPlace, address, motherName, fatherName, parentPhone,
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
      class: cls.name,
      classId: cls.id,
      parentId,
      teacherId: cls.homeroomTeacherId || null,
      color: pickColor(),
      photo: makeAvatarUrl(nickname?.trim() || name.trim(), cls.branchId === 'branch-alam' ? 'd97706' : '7B2FBE'),
      birthDate: birthDate || null,
      hobby: hobby?.trim() || '',
      heightCm: null,
      weightKg: null,
      healthNotes: '',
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
    pushRow('kbtk_children', childToRow(newChild));

    const targetParent = parents.find(p => p.id === parentId);
    setParents(prev => prev.map(p => (
      p.id === parentId ? { ...p, childIds: [...(p.childIds || []), childId] } : p
    )));
    if (targetParent) {
      pushRow('kbtk_parents', parentToRow({
        ...targetParent, childIds: [...(targetParent.childIds || []), childId],
      }));
    }
    showToast(`Ananda "${newChild.nickname}" berhasil didaftarkan di ${cls.name}.`);
    return true;
  };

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
    const storedPassword = password
      ? await sha256Hex(password)
      : await toStoredPassword(target.password);

    const updated = { ...target, name: newName, username: newUsername, password: storedPassword };
    setUserAccounts(prev => prev.map(a => (a.id === accountId ? updated : a)));

    let extraNotice = '';
    if (target.userId) {
      if (target.role === 'teacher') {
        const t = teachers.find(x => x.id === target.userId);
        if (t) {
          const nameChanged = newName !== target.name;
          const classChanged = homeroomClassId !== undefined &&
            (t.homeroomClassId || null) !== (homeroomClassId || null);
          if (nameChanged || classChanged) {
            const newClsObj = classes.find(c => c.id === homeroomClassId) || null;
            const newT = {
              ...t,
              name: newName,
              homeroomClassId: classChanged ? (homeroomClassId || null) : t.homeroomClassId,
              class: classChanged ? (newClsObj?.name || '') : t.class,
            };
            setTeachers(prev => prev.map(x => (x.id === t.id ? newT : x)));
            pushRow('kbtk_teachers', teacherToRow(newT));
          }
          if (classChanged) {
            const oldClassId = t.homeroomClassId || null;
            const newClassId = homeroomClassId || null;
            if (oldClassId) {
              classes.filter(c => c.id === oldClassId && c.homeroomTeacherId === t.id).forEach(c => {
                const newCls = { ...c, homeroomTeacherId: null };
                setClasses(prev => prev.map(x => (x.id === newCls.id ? newCls : x)));
                pushRow('kbtk_classes', classToRow(newCls));
              });
            }
            if (newClassId) {
              classes.filter(c => c.id === newClassId).forEach(c => {
                const newCls = { ...c, homeroomTeacherId: t.id };
                setClasses(prev => prev.map(x => (x.id === newCls.id ? newCls : x)));
                pushRow('kbtk_classes', classToRow(newCls));
              });
              childrenList.filter(ch => ch.classId === newClassId && ch.teacherId !== t.id).forEach(ch => {
                const newCh = { ...ch, teacherId: t.id };
                setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                pushRow('kbtk_children', childToRow(newCh));
              });
              extraNotice = ' Kelas wali diperbarui.';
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
              childIds: childIds !== undefined ? (childIds || []) : p.childIds,
            };
            setParents(prev => prev.map(x => (x.id === p.id ? newP : x)));
            pushRow('kbtk_parents', parentToRow(newP));
          }
          if (childIdsChanged) {
            const removed = (p.childIds || []).filter(id => !(childIds || []).includes(id));
            const added = (childIds || []).filter(id => !(p.childIds || []).includes(id));
            removed.forEach(id => {
              const ch = childrenList.find(c => c.id === id);
              if (ch) {
                const newCh = { ...ch, parentId: null };
                setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                pushRow('kbtk_children', childToRow(newCh));
              }
            });
            added.forEach(id => {
              const ch = childrenList.find(c => c.id === id);
              if (ch) {
                const newCh = { ...ch, parentId: p.id };
                setChildrenList(prev => prev.map(x => (x.id === newCh.id ? newCh : x)));
                pushRow('kbtk_children', childToRow(newCh));
              }
            });
            if (added.length || removed.length) {
              extraNotice = ` Tautan anak diperbarui (+${added.length}/-${removed.length}).`;
            }
          }
        }
      }
    }

    await syncAccountToCloud(updated);
    showToast(`Akun berhasil diperbarui.${extraNotice}`);
    return true;
  };

  const deleteUserAccount = (accountId) => {
    const target = userAccounts.find(a => a.id === accountId);
    if (!target) { showToast('Akun tidak ditemukan.', 'error'); return false; }
    if (target.role === 'superadmin') {
      showToast('Akun Superadmin utama tidak dapat dihapus.', 'error');
      return false;
    }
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

  // ─── Broadcast Pengumuman (Admin & Kepala Sekolah) ───
  const addBroadcast = ({ title, message, category, targetBranchId }) => {
    if (!title?.trim() || !message?.trim()) {
      showToast('Judul dan isi broadcast wajib diisi.', 'error');
      return false;
    }
    const effectiveBranch = currentUser?.role === 'principal'
      ? currentBranchId
      : (targetBranchId || 'all');
    const newBc = {
      id: `bc-${Date.now()}`,
      title: title.trim(),
      message: message.trim(),
      category: category || 'Pengumuman',
      targetBranchId: effectiveBranch,
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name || 'Administrator Sekolah',
    };
    setBroadcasts(prev => [newBc, ...prev]);
    pushRow('kbtk_broadcasts', broadcastToRow(newBc));
    showToast(
      effectiveBranch === 'all'
        ? 'Broadcast berhasil dikirim ke SEMUA cabang.'
        : `Broadcast berhasil dikirim ke cabang ${branches.find(b => b.id === effectiveBranch)?.shortName || effectiveBranch}.`
    );
    return true;
  };

  const deleteBroadcast = (id) => {
    setBroadcasts(prev => prev.filter(b => b.id !== id));
    deleteRow('kbtk_broadcasts', id);
    showToast('Broadcast dihapus.', 'info');
  };

  // ─── Isolasi Data Per Cabang & Per Peran ───
  const inBranch = (item) => normalizeBranch(item) === currentBranchId;
  const classById = (id) => classes.find(k => k.id === id) || null;

  const enrichTeacher = (t) => {
    const cls = classById(t.homeroomClassId);
    return { ...t, class: cls ? cls.name : 'Semua Kelas' };
  };
  const enrichChild = (c) => {
    const cls = classById(c.classId);
    return { ...c, class: cls ? cls.name : '—', className: cls?.name || '—', classLevel: cls?.level || '' };
  };

  const classList = classes.filter(inBranch);
  const myTeacherId = currentUser?.role === 'teacher' ? (currentUser.userId || currentUser.id) : null;
  const myClasses = myTeacherId
    ? classList.filter(c => c.homeroomTeacherId === myTeacherId)
    : [];
  const myClassIds = new Set(myClasses.map(c => c.id));

  // Anak-anak milik orang tua yang login (dihitung dinamis dari parents + childrenList)
  const myParentId = currentUser?.role === 'parent' ? (currentUser.userId || currentUser.id) : null;
  const liveParentProfile = myParentId ? parents.find(p => p.id === myParentId) : null;
  const myChildIds = myParentId
    ? Array.from(new Set([
        ...(liveParentProfile?.childIds || currentUser.childIds || []),
        ...childrenList.filter(c => c.parentId === myParentId).map(c => c.id),
      ]))
    : [];
  const myChildIdSet = new Set(myChildIds);

  const scopedTeachers = teachers.filter(inBranch).map(enrichTeacher);
  const scopedParents = parents.filter(inBranch);
  const scopedChildren = childrenList.filter(inBranch).map(enrichChild);
  const branchChildIds = new Set(scopedChildren.map(c => c.id));
  const teacherClassChildIds = new Set(
    scopedChildren.filter(c => myClassIds.size > 0 && myClassIds.has(c.classId)).map(c => c.id)
  );

  const scopedSchoolGallery = schoolGallery.filter(inBranch);
  const scopedComments = comments.filter(inBranch);
  const scopedProtaItems = protaItems.filter(p => !p.branchId || p.branchId === currentBranchId);
  const scopedIndicators = indicators.filter(i => !i.branchId || i.branchId === currentBranchId);
  const scopedRpmPlans = rpmPlans.filter(r => !r.branchId || r.branchId === currentBranchId);
  const scopedAnnualPrograms = annualPrograms
    .filter(p => !p.branchId || p.branchId === currentBranchId)
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const scopedAssessments = assessments.filter(a => {
    if (!inBranch(a)) return false;
    if (myParentId) return myChildIdSet.has(a.childId);
    return true;
  });

  const scopedParentResponses = parentResponses.filter(r => {
    if (!inBranch(r)) return false;
    if (myParentId) return myChildIdSet.has(r.childId);
    if (myClassIds.size > 0) return teacherClassChildIds.has(r.childId);
    return true;
  });

  const scopedSemesterReports = semesterReports.filter(r => {
    if (!branchChildIds.has(r.childId)) return false;
    if (myParentId) return myChildIdSet.has(r.childId);
    return true;
  });

  const scopedAttendances = attendances.filter(a => {
    if (!branchChildIds.has(a.childId)) return false;
    if (myParentId) return myChildIdSet.has(a.childId);
    return true;
  });

  const scopedBroadcasts = broadcasts.filter(b =>
    !b.targetBranchId || b.targetBranchId === 'all' || b.targetBranchId === currentBranchId
  );

  const scopedUserAccounts = userAccounts.filter(a =>
    a.role === 'superadmin' ? currentBranchId === DEFAULT_BRANCH_ID : normalizeBranch(a) === currentBranchId
  );

  const branchPrincipal = userAccounts.find(
    a => a.role === 'principal' && a.isActive !== false && normalizeBranch(a) === currentBranchId
  ) || null;

  const currentBranch = branches.find(b => b.id === currentBranchId) || branches[0];

  const myParentChildren = myParentId
    ? scopedChildren.filter(c => myChildIdSet.has(c.id))
    : scopedChildren;

  const selectedChild = myParentChildren.find(c => c.id === selectedChildId) || myParentChildren[0] || null;

  const value = {
    currentUser,
    isAuthenticated: !!currentUser,
    isCloudMode: IS_CLOUD_MODE,
    login,
    logout,
    branches,
    currentBranch,
    currentBranchId,
    setCurrentBranchId,
    branchPrincipal,
    selectedChild,
    setSelectedChildId,
    teachers: scopedTeachers,
    parents: scopedParents,
    childrenList: scopedChildren,
    classList,
    myClasses,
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
    runningTexts,
    addRunningText,
    toggleRunningText,
    deleteRunningText,
    schoolGallery: scopedSchoolGallery,
    addGalleryMedia,
    updateGalleryMedia,
    deleteGalleryMedia,
    comments: scopedComments,
    addComment,
    deleteComment,
    toggleReaction,
    reactionEmojis: REACTION_EMOJIS,
    annualPrograms: scopedAnnualPrograms,
    addAnnualProgram,
    deleteAnnualProgram,
    protaItems: scopedProtaItems,
    addProtaItem,
    deleteProtaItem,
    importProtaItems,
    cpElements,
    addTp,
    deleteTp,
    importCpAtpItems,
    kktpCriteria,
    updateKktpCriterion,
    importKktpItems,
    indicators: scopedIndicators,
    addIndicator,
    deleteIndicator,
    importIndicators,
    resetToNationalStandard,
    rpmPlans: scopedRpmPlans,
    addRpmPlan,
    updateRpmPlan,
    deleteRpmPlan,
    reviewRpmPlan,
    assessments: scopedAssessments,
    addAssessment,
    deleteAssessment,
    saveBulkChecklist,
    updateChildProfile,
    attendances: scopedAttendances,
    markAttendance,
    semesterReports: scopedSemesterReports,
    addOrUpdateSemesterReport,
    validateSemesterReport,
    parentResponses: scopedParentResponses,
    addParentResponse,
    uploadPhoto,
    toast,
    showToast,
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
