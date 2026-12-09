/*!
 * hearing.js — 행정처분 절차 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「행정절차법」
 *    제20조(처분기준의 설정·공표) — 처분기준을 정하여 공표하고, 공표한 기준에 따라 처분.
 *    제21조(처분의 사전 통지) — 처분의 제목·당사자·원인이 되는 사실과 내용·법적 근거·
 *      의견제출 방법·기관·기한을 미리 통지. 제3항: 의견제출기한은 10일 이상 고려.
 *      제4항: 긴급·자격 증명·의견청취 곤란의 경우 통지 생략 가능(제6항: 사유 통지).
 *    제22조(의견청취) — 의견을 들어야 하고, 인허가 취소·자격 박탈 등은 청문.
 *    제23조(처분의 이유 제시) — 근거와 이유를 제시(신청 전부 인정·단순반복·긴급은 예외).
 *    제24조(처분의 방식) — 문서(전자문서는 동의·신청 시)로. 문서에는 처분 행정청과
 *      담당자의 소속·성명·연락처를 적는다.
 *    제26조(고지) — 행정심판·행정소송 제기 가능 여부·절차·청구기간을 알린다.
 *  · 「행정기본법」 제36조(처분에 대한 이의신청) — 처분을 받은 날부터 30일,
 *    결과 통지는 14일(+10일 연장), 결과 통지 후 90일 안에 행정심판·행정소송.
 *  · 「행정심판법」 제18조 90일(안 날부터)/180일(있은 날부터),
 *    「행정소송법」 제20조 90일/1년.
 *
 * 이 도구는 대장에 적힌 사실만 센다. 그 처분이 실제로 적법한지, 취소될 것인지는 판단하지 않는다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const NOTICE_MIN_DAYS = 10;     /* 행정절차법 제21조제3항 — 의견제출기한 10일 이상 */
export const OBJECTION_DAYS = 30;      /* 행정기본법 제36조 — 이의신청 */
export const REVIEW_DAYS = 90;         /* 행정심판법 제18조·행정소송법 제20조 */
export const OPINION_GAP_WARN = 10;    /* 통지~의견기한이 10일에 못 미치면 지적 */

export const AXES = [
  { key: "identify", ko: "처분 식별", en: "Identification", max: 8 },
  { key: "notice", ko: "사전통지", en: "Prior notice", max: 16 },
  { key: "opinion", ko: "의견청취", en: "Right to be heard", max: 14 },
  { key: "reason", ko: "이유 제시", en: "Reasons given", max: 14 },
  { key: "form", ko: "처분 방식", en: "Written form", max: 10 },
  { key: "appeal", ko: "불복 안내", en: "Remedy notice", max: 12 },
  { key: "standard", ko: "처분기준", en: "Published standard", max: 10 },
  { key: "record", ko: "집행·기록", en: "Execution & record", max: 16 },
];

const NONE = /^(없음|없|무|미기재|미정|해당\s*없음|해당없음|미해당|비해당|no|none|n|-|—|na|n\/a|not set)$/i;

const COLS = {
  id: ["처분번호", "처분번호", "관리번호", "문서번호", "사건번호", "id", "case no", "case number"],
  subject: ["대상자", "처분대상", "대상", "상호", "업체명", "성명", "subject", "recipient"],
  issued: ["처분일", "처분일자", "결정일", "처분한날", "issued", "issued on", "decided"],
  kind: ["처분종류", "처분유형", "종류", "유형", "type", "kind"],
  basis: ["근거법령", "근거", "법적근거", "적용법령", "basis", "legal basis"],
  notice: ["사전통지일", "통지일", "사전통지", "통지", "notice", "notice on"],
  opinionDue: ["의견제출기한", "의견제출기일", "제출기한", "의견기한", "opinion due", "opinion deadline"],
  opinion: ["의견제출", "의견", "의견제출여부", "opinion", "opinion filed"],
  reflect: ["의견반영", "반영", "반영결과", "의견반영결과", "reflected", "reflection"],
  form: ["처분방식", "방식", "문서방식", "처분서형태", "form", "format"],
  reason: ["이유기재", "이유", "근거이유", "이유제시", "reason", "reasons"],
  appeal: ["불복안내", "불복고지", "고지", "불복", "appeal", "remedy notice"],
  standard: ["처분기준", "기준", "처분기준공표", "standard", "criteria"],
  executed: ["집행일", "이행일", "집행", "이행", "executed", "executed on"],
  register: ["대장등록", "등록", "기록", "처분대장", "register", "registered"],
  exemption: ["생략사유", "사전통지생략사유", "통지생략사유", "exemption", "reason skipped"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.\-_/()[\]{}]/g, "");

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.id === undefined && map.subject === undefined) return { ok: false, error: "header" };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      subject: pick("subject"),
      issuedRaw: pick("issued"),
      kindRaw: pick("kind"),
      basisRaw: pick("basis"),
      noticeRaw: pick("notice"),
      opinionDueRaw: pick("opinionDue"),
      opinionRaw: pick("opinion"),
      reflectRaw: pick("reflect"),
      formRaw: pick("form"),
      reasonRaw: pick("reason"),
      appealRaw: pick("appeal"),
      standardRaw: pick("standard"),
      executedRaw: pick("executed"),
      registerRaw: pick("register"),
      exemptionRaw: pick("exemption"),
      noteRaw: pick("note"),
    });
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function formKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/전자|electronic|e-?document/.test(s)) return "electronic";
  if (/서면|문서|document|written/.test(s)) return "document";
  if (/구두|말|전화|문자|팩스|이메일|메일|verbal|oral|phone|text|fax|email/.test(s)) return "verbal";
  return "other";
}

export function reasonKind(raw) {
  const s = low(raw);
  if (!s) return null;
  if (/^(해당\s*없음|해당없음|예외|면제|생략|n\/a|na|exempt|not required)$/i.test(s)) return "exempt";
  if (/일부|부분|간략|요약|partial|brief/.test(s)) return "partial";
  if (/누락|없|미기재|미제시|missing|none|no reason/.test(s)) return "none";
  if (/기재|명시|제시|적시|있음|full|stated|given|yes/.test(s)) return "full";
  return "other";
}

export function appealKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/누락|미고지|미안내|^없|missing|none|not notified/.test(s)) return false;
  if (/기재|안내|고지|있음|yes|stated|notified|given/.test(s)) return true;
  return null;
}

export function standardKind(raw) {
  const s = low(raw);
  if (!s || /^(해당\s*없음|해당없음|n\/a|na|해당\s*없|not applicable)$/i.test(s)) return null;
  if (NONE.test(s)) return null;
  if (/미공표|미고시|없|unpublished|not published|none/.test(s)) return false;
  if (/공표|고시|게시|적용|published|yes/.test(s)) return true;
  return null;
}

export function opinionKind(raw) {
  const s = low(raw);
  if (!s || /^(해당\s*없음|해당없음|n\/a|na|not applicable)$/i.test(s)) return null;
  if (/미제출|불제출|없|not filed|none|no/.test(s)) return "none";
  if (/제출|진술|의견\s*있|filed|submitted|yes/.test(s)) return "submitted";
  return "other";
}

export function reflectKind(raw) {
  const s = low(raw);
  if (!s || /^(해당\s*없음|해당없음|n\/a|na|not applicable)$/i.test(s)) return null;
  if (NONE.test(s)) return null;
  if (/일부|부분|partial/.test(s)) return "partial";
  if (/미반영|불수용|거부|not reflected|rejected|none/.test(s)) return "none";
  if (/반영|수용|인용|reflected|accepted/.test(s)) return "full";
  return "other";
}

export function registerKind(raw) {
  const s = low(raw);
  if (!s || NONE.test(s)) return null;
  if (/진행|일부|partial|in progress/.test(s)) return "progress";
  if (/미등록|미기재|not registered|none/.test(s)) return "none";
  if (/등록|완료|기재|registered|done|complete/.test(s)) return "done";
  return null;
}

export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s)) && !/^(해당\s*없음|해당없음|n\/a|na)$/i.test(s);
}

export function parseDate(raw) {
  const s = norm(raw).replace(/\([^)]*\)/g, "").trim();
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) m = s.match(/(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d, 12));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  return dt;
}

export function parseAsOf(v) {
  if (v instanceof Date) return v;
  const d = parseDate(v);
  return d || parseDate(RULE_DATE);
}

const DAY = 86400000;
export function daysBetween(a, b) {
  if (!a || !b) return null;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

/* ── 행의 성격 ───────────────────────────────────────── */
export function classify(row) {
  const issued = parseDate(row.issuedRaw);
  const notice = parseDate(row.noticeRaw);
  const due = parseDate(row.opinionDueRaw);
  const executed = parseDate(row.executedRaw);
  const form = formKind(row.formRaw);
  const reason = reasonKind(row.reasonRaw);
  const appeal = appealKind(row.appealRaw);
  const standard = standardKind(row.standardRaw);
  const opinion = opinionKind(row.opinionRaw);
  const reflect = reflectKind(row.reflectRaw);
  const register = registerKind(row.registerRaw);
  const exempt = hasText(row.exemptionRaw);
  const noticeGap = daysBetween(notice, due);
  const dueAfterIssued = due && issued ? daysBetween(issued, due) > 0 : false;
  const lateNotice = notice && issued ? daysBetween(notice, issued) < 0 : false;
  return {
    issued, notice, due, executed, form, reason, appeal, standard, opinion, reflect, register,
    exempt, noticeGap, dueAfterIssued, lateNotice,
    noticeBad: !exempt && (!notice || lateNotice || !due || (noticeGap !== null && noticeGap < NOTICE_MIN_DAYS) || dueAfterIssued),
    opinionThin: !exempt && (!hasText(row.opinionRaw) || (opinion === "submitted" && !reflect) || reflect === "none"),
    documentBad: reason === "none" || reason === null || form === "verbal" || form === null || appeal !== true,
    recordBad: !executed || (executed && issued && daysBetween(issued, executed) < 0) || register !== "done",
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
const round1 = (v) => Math.round(v * 10) / 10;

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score) {
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text, opts = {}) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const asOf = parseAsOf(opts.asOf);
  const rows = table.rows;
  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) {
      f = { code, severity, rows: [], data: {} };
      findings.push(f);
    }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = (f.data[k] || 0) + v;
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const applicable = Object.fromEntries(AXES.map((a) => [a.key, 0]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classify(r);

    /* 1 — 처분 식별 */
    applicable.identify++;
    if (!r.id) { flag("identify", r.i); add("id_missing", "low", r.i); }
    if (!r.subject) { flag("identify", r.i); add("subject_missing", "low", r.i); }
    if (!c.issued) { flag("identify", r.i); add("issued_missing", "med", r.i); }
    if (!hasText(r.kindRaw)) { flag("identify", r.i); add("kind_missing", "low", r.i); }
    if (!hasText(r.basisRaw)) { flag("identify", r.i); add("basis_missing", "med", r.i); }

    /* 2 — 사전통지 */
    if (!c.exempt) {
      applicable.notice++;
      if (!c.notice) { flag("notice", r.i); add("notice_missing", "high", r.i); }
      else if (c.lateNotice) { flag("notice", r.i); add("notice_after", "high", r.i, { days: daysBetween(c.issued, c.notice) }); }
      if (!c.due) {
        flag("notice", r.i);
        if (c.notice) add("opinion_due_missing", "med", r.i);
      } else if (c.notice && c.noticeGap !== null && c.noticeGap < NOTICE_MIN_DAYS) {
        flag("notice", r.i); add("opinion_short", "high", r.i, { daysList: [c.noticeGap] });
      }
      if (c.due && c.issued && c.dueAfterIssued) { flag("notice", r.i); add("opinion_cut", "high", r.i, { days: daysBetween(c.issued, c.due) }); }
    }

    /* 3 — 의견청취 */
    if (!c.exempt) {
      applicable.opinion++;
      if (!hasText(r.opinionRaw)) { flag("opinion", r.i); add("opinion_missing", "low", r.i); }
      else if (c.opinion === "submitted" && !c.reflect) { flag("opinion", r.i); add("reflect_missing", "med", r.i); }
      else if (c.reflect === "none") { flag("opinion", r.i); add("reflect_none", "low", r.i); }
    }

    /* 4 — 이유 제시 */
    if (c.reason === "exempt") {
      /* 신청 전부 인정·단순반복·긴급 — 사람이 판단할 자리라 세지 않는다 */
    } else {
      applicable.reason++;
      if (c.reason === "none") { flag("reason", r.i); add("reason_missing", "high", r.i); }
      else if (c.reason === null) { flag("reason", r.i); add("reason_blank", "med", r.i); }
      else if (c.reason === "partial") { flag("reason", r.i); add("reason_partial", "med", r.i); }
      else if (c.reason === "other") { flag("reason", r.i); add("reason_unclear", "low", r.i, { sample: r.reasonRaw }); }
    }

    /* 5 — 처분 방식 */
    applicable.form++;
    if (c.form === "verbal") { flag("form", r.i); add("form_verbal", "high", r.i, { sample: r.formRaw }); }
    else if (c.form === null) { flag("form", r.i); add("form_blank", "med", r.i); }
    else if (c.form === "other") { flag("form", r.i); add("form_unclear", "low", r.i, { sample: r.formRaw }); }

    /* 6 — 불복 안내 */
    applicable.appeal++;
    if (c.appeal === false) { flag("appeal", r.i); add("appeal_missing", "high", r.i); }
    else if (c.appeal === null) { flag("appeal", r.i); add("appeal_blank", "med", r.i); }

    /* 7 — 처분기준 */
    applicable.standard++;
    if (c.standard === false) { flag("standard", r.i); add("standard_unpublished", "med", r.i); }
    else if (c.standard === null) { flag("standard", r.i); add("standard_blank", "low", r.i); }

    /* 8 — 집행·기록 */
    applicable.record++;
    if (!c.executed) { flag("record", r.i); add("exec_missing", "med", r.i); }
    else if (c.issued && daysBetween(c.issued, c.executed) < 0) { flag("record", r.i); add("exec_before", "high", r.i); }
    if (c.register === "none") { flag("record", r.i); add("register_none", "med", r.i); }
    else if (c.register === "progress") { flag("record", r.i); add("register_progress", "low", r.i); }
    else if (c.register === null) { flag("record", r.i); add("register_blank", "med", r.i); }
  }

  /* 같은 대상자에 같은 종류 처분이 겹치는지 — 중복 처분 확인용 */
  const dupKey = new Map();
  for (const r of rows) {
    if (!r.subject || !hasText(r.kindRaw) || !r.issuedRaw) continue;
    const key = `${low(r.subject)}|${low(r.kindRaw)}|${r.issuedRaw}`;
    if (!dupKey.has(key)) dupKey.set(key, []);
    dupKey.get(key).push(r.i);
  }
  for (const [, list] of dupKey) {
    if (list.length > 1) for (const i of list) { flag("identify", i); add("dup_case", "med", i); }
  }

  const axes = {};
  for (const a of AXES) {
    const den = applicable[a.key];
    const ratio = den > 0 ? Math.min(1, flags[a.key].size / den) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  /* 행별 점수 */
  const rowScore = [];
  for (const r of rows) {
    const c = classify(r);
    let lost = 0;
    if (!r.id) lost += 3;
    if (!r.subject) lost += 3;
    if (!c.issued) lost += 4;
    if (!hasText(r.kindRaw)) lost += 1;
    if (!hasText(r.basisRaw)) lost += 2;
    if (!c.exempt) {
      if (!c.notice) lost += 14;
      else if (c.lateNotice) lost += 12;
      if (!c.due) lost += c.notice ? 5 : 2;
      else if (c.notice && c.noticeGap !== null && c.noticeGap < NOTICE_MIN_DAYS) lost += 8;
      if (c.dueAfterIssued) lost += 8;
      if (!hasText(r.opinionRaw)) lost += 4;
      else if (c.opinion === "submitted" && !c.reflect) lost += 5;
      else if (c.reflect === "none") lost += 2;
    }
    if (c.reason === "none") lost += 12;
    else if (c.reason === null) lost += 5;
    else if (c.reason === "partial") lost += 4;
    if (c.form === "verbal") lost += 9;
    else if (c.form === null) lost += 4;
    if (c.appeal === false) lost += 10;
    else if (c.appeal === null) lost += 5;
    if (c.standard === false) lost += 6;
    else if (c.standard === null) lost += 2;
    if (!c.executed) lost += 7;
    else if (c.issued && daysBetween(c.issued, c.executed) < 0) lost += 8;
    if (c.register === "none") lost += 6;
    else if (c.register === "progress") lost += 2;
    else if (c.register === null) lost += 4;

    rowScore.push({
      i: r.i,
      title: r.subject ? `${r.subject}${hasText(r.kindRaw) ? ` · ${r.kindRaw}` : ""}` : (r.id || `#${r.i}`),
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      noticeBad: c.noticeBad,
      opinionThin: c.opinionThin,
      documentBad: c.documentBad,
      recordBad: c.recordBad,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const classes = rows.map(classify);
  const stats = {
    rows: rows.length,
    withNotice: classes.filter((c, i) => !c.exempt && hasText(rows[i].noticeRaw)).length,
    exempt: classes.filter((c) => c.exempt).length,
    noticeBad: classes.filter((c) => c.noticeBad).length,
    opinionGiven: classes.filter((c, i) => !c.exempt && hasText(rows[i].opinionRaw)).length,
    appealMissing: classes.filter((c) => c.appeal === false).length,
    unexecuted: classes.filter((c) => !c.executed).length,
    registered: classes.filter((c) => c.register === "done").length,
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score), axes, findings,
    rows, rowScore, stats, asOf: asOf.toISOString().slice(0, 10), ruleDate: RULE_DATE, version: VERSION,
  };
}

export function rowVerdict(row, opts = {}) {
  const c = classify(row);
  if (c.noticeBad) return "notice";
  if (!c.exempt && (!hasText(row.opinionRaw) || (c.opinion === "submitted" && !c.reflect))) return "heard";
  if (c.reason === "none" || c.reason === null || c.form === "verbal" || c.form === null || c.appeal !== true) return "paper";
  if (!c.executed || c.register !== "done") return "open";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Case no", "Subject", "Issued on", "Type", "Basis", "Notice on", "Opinion due", "Opinion", "Reflected", "Form", "Reasons", "Remedy notice", "Standard", "Executed on", "Registered", "Exemption", "Note", "Verdict", "Row score"]
    : ["행", "처분번호", "대상자", "처분일", "처분종류", "근거법령", "사전통지일", "의견제출기한", "의견제출", "의견반영", "처분방식", "이유기재", "불복안내", "처분기준", "집행일", "대장등록", "생략사유", "비고", "판정", "행 점수"];
  const vmap = en
    ? { notice: "notice defect", heard: "hearing thin", paper: "paperwork defect", open: "not executed", clear: "clear" }
    : { notice: "사전통지 흠", heard: "의견 기록 미비", paper: "문서 요건 흠", open: "집행·등록 미비", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.id, row.subject, row.issuedRaw, row.kindRaw, row.basisRaw, row.noticeRaw,
      row.opinionDueRaw, row.opinionRaw, row.reflectRaw, row.formRaw, row.reasonRaw, row.appealRaw,
      row.standardRaw, row.executedRaw, row.registerRaw, row.exemptionRaw, row.noteRaw,
      vmap[rowVerdict(row, { asOf: r.asOf })] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","));
  }
  return lines.join("\n") + "\n";
}
