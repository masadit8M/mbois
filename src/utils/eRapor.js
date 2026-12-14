// ─── MBOIS Modul 2: Auto-Draft Narasi e-Rapor PAUD ───
// Mengompilasi seluruh asesmen harian (4 jenis) + evaluasi guru selama rentang
// tanggal (default 1 semester / 6 bulan) menjadi DRAFT narasi capaian per elemen CP.
// Guru tinggal merapikan, lalu menyalin ke aplikasi e-Rapor PAUD resmi kementerian.

export const SCORE_LABEL = {
  BB: 'Belum Berkembang',
  MB: 'Mulai Berkembang',
  BSH: 'Berkembang Sesuai Harapan',
  BSB: 'Berkembang Sangat Baik',
};

const RANK = { BB: 0, MB: 1, BSH: 2, BSB: 3 };

export function isInRange(dateStr, from, to) {
  if (!dateStr) return false;
  const d = String(dateStr).slice(0, 10);
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}

// Rentang default: Semester 1 (Jul–Des) atau Semester 2 (Jan–Jun) tahun ajaran berjalan.
export function defaultSemesterRange(today = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth() + 1;
  if (m >= 7) return { from: `${y}-07-01`, to: `${y}-12-31`, label: `Semester 1 — TA ${y}/${y + 1}` };
  return { from: `${y - 1}-07-01`, to: `${y}-06-30`, label: `Semester 2 — TA ${y - 1}/${y}` };
}

export function summarizeAssessments(assessments = []) {
  const byType = { anekdot: 0, ceklis: 0, 'hasil-karya': 0, 'foto-berseri': 0 };
  const scoreCount = { BB: 0, MB: 0, BSH: 0, BSB: 0 };
  let mediaCount = 0;
  for (const a of assessments) {
    byType[a.type] = (byType[a.type] || 0) + 1;
    for (const it of (a.items || [])) {
      if (it.score && scoreCount[it.score] !== undefined) scoreCount[it.score] += 1;
    }
    mediaCount += (a.mediaUrls || []).length;
  }
  return { byType, scoreCount, mediaCount, total: assessments.length };
}

function narrate(child, cp, { tpTexts, bestScore, anecdote, works, series, evidence }) {
  const nick = child?.nickname || child?.name?.split(' ')[0] || 'Ananda';
  if (!evidence) {
    return `${nick} belum memiliki bukti asesmen pada elemen ${cp.element} di periode ini. ` +
      `Perlu pengamatan lanjutan melalui kegiatan bermain yang bermakna.`;
  }
  const scoreText = bestScore ? ` Capaian tertinggi teramati: ${bestScore} (${SCORE_LABEL[bestScore]}).` : '';
  const evidenceText = [
    anecdote ? `${anecdote} catatan anekdot` : null,
    works ? `${works} dokumentasi hasil karya` : null,
    series ? `${series} foto berseri` : null,
  ].filter(Boolean).join(', ');
  const tpText = tpTexts.length
    ? ` Tujuan pembelajaran yang terlihat: ${tpTexts.slice(0, 3).join('; ')}${tpTexts.length > 3 ? ', dan lainnya' : ''}.`
    : '';
  return `${nick} menunjukkan perkembangan pada elemen ${cp.element} melalui ${evidenceText || 'kegiatan harian'}.${scoreText}${tpText}`;
}

export function buildERaporDraft({ child, assessments = [], evaluations = [], cpElements = [], range }) {
  const list = assessments.filter(a => a.childId === child?.id && isInRange(a.date, range?.from, range?.to));
  const evals = evaluations.filter(e => e.childId === child?.id && isInRange(e.date, range?.from, range?.to));

  const blocks = cpElements.map(c => {
    const tpIds = new Set();
    const relevant = [];
    let bestScore = null;

    for (const a of list) {
      const ownTps = (c.tps || []).map(t => t.id);
      const taggedByCp = (a.cpIds || []).includes(c.id);
      const taggedTps = (a.tpIds || []).filter(id => ownTps.includes(id));
      const isRelevant = taggedByCp || taggedTps.length > 0 || (a.items || []).some(it => ownTps.includes(it.tpId));
      if (isRelevant) relevant.push(a);
      (taggedByCp && (a.tpIds || []).length === 0 ? ownTps : taggedTps).forEach(id => tpIds.add(id));
      for (const it of (a.items || [])) {
        if (it.score && (!bestScore || RANK[it.score] > RANK[bestScore])) bestScore = it.score;
      }
    }

    const tpTexts = [...tpIds].map(id => (c.tps || []).find(t => t.id === id)?.text).filter(Boolean);
    const evidence = relevant.length;
    const narration = narrate(child, c, {
      tpTexts,
      bestScore,
      anecdote: relevant.filter(a => a.type === 'anekdot').length,
      works: relevant.filter(a => a.type === 'hasil-karya').length,
      series: relevant.filter(a => a.type === 'foto-berseri').length,
      evidence,
    });
    return { cpId: c.id, code: c.code, element: c.element, color: c.color, tpTexts, bestScore, narration, evidence };
  });

  return { list, evaluations: evals, blocks, summary: summarizeAssessments(list), range };
}

// Narasi lengkap siap disalin ke e-Rapor (teks polos).
export function buildFullNarrative(child, draft) {
  const header = `NARASI CAPAIAN PERKEMBANGAN — ${child?.name || 'Ananda'} (${child?.class || '-'})\n` +
    `Periode: ${draft?.range?.from || '-'} s/d ${draft?.range?.to || '-'}\n` +
    `Total bukti asesmen: ${draft?.summary?.total || 0} (foto: ${draft?.summary?.mediaCount || 0})\n`;
  const body = (draft?.blocks || []).map(b =>
    `\n[${b.code || 'CP'}] ${b.element}\n${b.narration}\n` +
    (b.tpTexts.length ? `TP tercapai: ${b.tpTexts.join(' | ')}\n` : '')
  ).join('');
  const scores = draft?.summary?.scoreCount || {};
  const footer = `\nRekap skala ceklis — BB: ${scores.BB || 0} | MB: ${scores.MB || 0} | BSH: ${scores.BSH || 0} | BSB: ${scores.BSB || 0}\n`;
  return header + body + footer;
}
