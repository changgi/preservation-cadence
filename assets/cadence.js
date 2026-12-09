/*!
 * cadence.js — 보존기록물 정수점검·상태검사 일정 엔진 (서버 없음, 표준 라이브러리만)
 *
 * 입력: 보존목록 표(탭·쉼표·두 칸 이상 공백) + 기준연도.
 * 출력: 여덟 신호 점수·발견·기록별 다음 점검일·서고별 계획·주기 적용표·조서 문장.
 *
 * 주기 근거: 「공공기록물 관리에 관한 법률 시행규칙」 제31조 및 별표 14
 *   (별표 14 <개정 2025. 5. 20.>, 제31조 <개정 2026. 9. 11.>)
 *   정수점검 2년 / 상태검사 — 종이기록물·행정박물 1등급 30년·2등급 15년·3등급 10년,
 *   영화필름 2년, 오디오·비디오 3년, 사진·필름 10년, 전자기록물등 보존매체 5년.
 *   생산 후 70년이 경과한 기록물 중 영구기록물관리기관의 장이 정하는 기록물은
 *   같은 주기의 2배 범위에서 따로 정할 수 있다(제31조① 단서).
 *
 * 이 파일은 DOM 을 모른다(단위 테스트가 그대로 import 한다).
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const RULE_SOURCE = "시행규칙 제31조·별표 14 (별표 14 <개정 2025. 5. 20.>)";

export const SIGNALS = [
  { key: "type", max: 12.5 },
  { key: "grade", max: 12.5 },
  { key: "never", max: 12.5 },
  { key: "overdue", max: 12.5 },
  { key: "born", max: 12.5 },
  { key: "place", max: 12.5 },
  { key: "number", max: 12.5 },
  { key: "dates", max: 12.5 },
];

export const SEVERITY_POINTS = { high: 6, med: 2, low: 0.8 };

/* 주기표 — 별표 14. kind 는 유형 해석 결과. */
export const CYCLES = {
  paper: { check: 2, state: { "1": 30, "2": 15, "3": 10 } },
  object: { check: 2, state: { "1": 30, "2": 15, "3": 10 } },
  film: { check: 2, state: { default: 2 } },
  av: { check: 2, state: { default: 3 } },
  photo: { check: 2, state: { default: 10 } },
  digital: { check: 2, state: { default: 5 } },
};

export const KIND_LABEL = {
  paper: { ko: "종이기록물", en: "Paper" },
  object: { ko: "행정박물", en: "Artefact" },
  film: { ko: "영화필름", en: "Motion-picture film" },
  av: { ko: "오디오·비디오", en: "Audio/video" },
  photo: { ko: "사진·필름", en: "Photo/film" },
  digital: { ko: "전자기록물·보존매체", en: "Electronic / preservation media" },
  unknown: { ko: "유형 불명", en: "Unknown type" },
};

/* ── 유형·등급 해석 ─────────────────────────────────────────────────── */

const KIND_RULES = [
  ["object", /행정\s*박물|박물|유물|기념품|현판|인장|훈장|artefact|artifact|object|relic/i],
  ["film", /영화\s*필름|시네|릴\s*필름|motion[- ]picture|cinema/i],
  ["av", /오디오|비디오|음성|음반|테이프|영상|녹음|녹화|카세트|LP|audio|video|sound|tape|cassette|recording|moving image/i],
  ["photo", /사진|필름|슬라이드|네거티브|인화|photo|photograph|negative|slide|print/i],
  ["digital", /전자|디지털|보존\s*매체|디스크|광매체|데이터\s*세트|웹\s*기록|전자문서|electronic|digital|preservation media|disk|optical|dataset|web/i],
  ["paper", /종이|문서|카드|도면|대장|공문|서류|장부|간행물|도서|지도|paper|document|card|drawing|ledger|publication|book|map/i],
];

export function kindOf(typeText) {
  const s = String(typeText || "").trim();
  if (!s) return "unknown";
  for (const [kind, re] of KIND_RULES) if (re.test(s)) return kind;
  return "unknown";
}

export function gradeOf(text) {
  const s = String(text || "");
  const m = s.match(/([123])\s*(?:등급|급|grade)/i) || s.match(/(?:grade|class|level)\s*([123])/i) || s.match(/^\s*([123])\s*$/);
  return m ? m[1] : "";
}

export function cycleFor(kind, grade, longTerm) {
  const spec = CYCLES[kind];
  if (!spec) return { check: null, state: null };
  const mult = longTerm ? 2 : 1;
  const st = spec.state[grade] != null ? spec.state[grade] : spec.state.default;
  return { check: spec.check * mult, state: st == null ? null : st * mult };
}

/* ── 날짜 ────────────────────────────────────────────────────────────── */

export function parseDate(text) {
  const raw = String(text == null ? "" : text).trim();
  if (!raw || /^[-–—]$/.test(raw)) return { ok: false, empty: true };
  const cleaned = raw.replace(/[년월일./\\\s]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  let m = cleaned.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) m = cleaned.match(/^(\d{4})-(\d{1,2})$/);
  if (!m) m = raw.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (!m) m = raw.match(/^(\d{4})$/);
  if (!m) return { ok: false, empty: false };
  const y = Number(m[1]);
  const mo = m[2] ? Number(m[2]) : 1;
  const d = m[3] ? Number(m[3]) : 1;
  if (y < 1800 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return { ok: false, empty: false };
  return { ok: true, y, m: mo, d, iso: `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`, year: y };
}

const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export function addYears(date, years) {
  const y = date.y + years;
  const d = Math.min(date.d, daysInMonth(y, date.m));
  return { y, m: date.m, d, iso: `${y}-${String(date.m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, year: y };
}

function dayNumber(date) {
  return Math.floor(Date.UTC(date.y, date.m - 1, date.d) / 86400000);
}

/* ── 표 읽기 ─────────────────────────────────────────────────────────── */

const COLS = {
  id: ["번호", "관리번호", "등록번호", "기록물번호", "철번호", "id", "no.", "no", "number", "ref"],
  title: ["제목", "명칭", "건명", "기록물명", "철제목", "title", "name", "series"],
  type: ["유형", "기록물유형", "매체", "형태", "종류", "type", "medium"],
  grade: ["등급", "보존등급", "재질등급", "상태등급", "grade"],
  born: ["생산연도", "생산년도", "생산일", "생산일자", "생산", "연도", "year", "born"],
  check: ["정수점검", "정수점검일", "최근점검", "최근점검일", "점검일", "정수", "check", "stock check", "stockcheck", "stock", "count"],
  state: ["상태검사", "상태검사일", "최근상태검사", "최근상태검사일", "검사일", "상태", "state", "inspect", "condition", "condition check", "conditioncheck"],
  room: ["서고", "서고번호", "수장고", "보존장소", "room", "vault"],
  shelf: ["서가", "서가번호", "선반", "shelf"],
  long: ["장기주기", "주기2배", "장기보존", "long", "longterm", "long cycle", "longcycle"],
};

function splitLine(line, delim) {
  if (delim === "\t") return line.split("\t");
  if (delim === ",") {
    const out = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i += 1) {
      const c = line[i];
      if (q) {
        if (c === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
        else if (c === '"') q = false;
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ",") { out.push(cur); cur = ""; }
      else cur += c;
    }
    out.push(cur);
    return out;
  }
  return line.split(/\s{2,}/);
}

function detectDelim(lines) {
  const sample = lines.slice(0, 8).join("\n");
  if (sample.includes("\t")) return "\t";
  const commas = (sample.match(/,/g) || []).length;
  const multiSpace = lines.some((l) => /\S {2,}\S/.test(l));
  if (commas >= 3 && !multiSpace) return ",";
  if (commas >= 3) return ",";
  return "  ";
}

function headerMap(cells) {
  const map = {};
  cells.forEach((cell, i) => {
    const c = String(cell || "").trim().toLowerCase().replace(/[\s.]+/g, "");
    for (const [key, aliases] of Object.entries(COLS)) {
      if (map[key] != null) continue;
      if (aliases.some((a) => c === a.toLowerCase().replace(/[\s.]+/g, ""))) map[key] = i;
    }
  });
  return map;
}

const DEFAULT_ORDER = ["id", "title", "type", "grade", "born", "check", "state", "room", "shelf"];

export function parseTable(text) {
  const lines = String(text || "").split(/\r?\n/).filter((l) => l.trim() && !/^\s*#/.test(l));
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines);
  const rowsRaw = lines.map((l) => splitLine(l, delim).map((s) => s.trim()));
  const head = headerMap(rowsRaw[0]);
  const known = Object.keys(head).length;
  let map;
  let start;
  if (known >= 3) { map = head; start = 1; } else { map = {}; DEFAULT_ORDER.forEach((k, i) => { map[k] = i; }); start = 0; }
  const rows = [];
  for (let i = start; i < rowsRaw.length; i += 1) {
    const cells = rowsRaw[i];
    if (!cells.some((c) => c)) continue;
    const get = (k) => (map[k] != null ? String(cells[map[k]] || "").trim() : "");
    const rec = { id: get("id"), title: get("title"), type: get("type"), grade: get("grade"), born: get("born"), check: get("check"), state: get("state"), room: get("room"), shelf: get("shelf"), long: get("long"), line: i + 1 };
    if (!rec.id && !rec.title && !rec.type) continue;
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "rows" };
  return { ok: true, rows, headerDetected: known >= 3, delimiter: delim === "\t" ? "tab" : delim === "," ? "comma" : "space" };
}

/* ── 발견 모으기 ─────────────────────────────────────────────────────── */

function add(findings, signal, code, severity, data = {}, refs = []) {
  let f = findings.find((x) => x.signal === signal && x.code === code);
  if (!f) {
    f = { signal, code, severity, items: [], count: 0 };
    findings.push(f);
  }
  f.items.push({ severity, data, refs });
  f.count += 1;
  if (SEVERITY_POINTS[severity] > SEVERITY_POINTS[f.severity]) f.severity = severity;
  return f;
}

function signalScore(findings, signal, max) {
  let lost = 0;
  let count = 0;
  for (const f of findings) {
    if (f.signal !== signal) continue;
    for (const it of f.items) lost += SEVERITY_POINTS[it.severity];
    count += f.count;
  }
  lost = Math.min(max, Math.round(lost * 10) / 10);
  return { lost, count, score: Math.round((max - lost) * 10) / 10 };
}

const num = (v) => (v == null || v === "" ? "—" : String(v));

/* ── 판정 ────────────────────────────────────────────────────────────── */

export function analyze(tableText, opts = {}) {
  const parsed = parseTable(tableText);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const today = opts.today ? parseDate(opts.today) : parseDate(new Date().toISOString().slice(0, 10));
  const refYear = Number(opts.year) || (today.ok ? today.year : 2026);
  const todayN = today.ok ? dayNumber(today) : dayNumber({ y: refYear, m: 12, d: 31 });

  const findings = [];
  const rows = [];
  const idCount = new Map();

  for (const rec of parsed.rows) {
    const kind = kindOf(rec.type);
    const grade = gradeOf(rec.grade);
    const longFlag = /^(y|yes|예|o|true|1)$/i.test(rec.long || "");
    const born = parseDate(rec.born);
    const lastCheck = parseDate(rec.check);
    const lastState = parseDate(rec.state);
    const ref = rec.id || rec.title || `#${rec.line}`;

    /* 1. 유형 */
    if (kind === "unknown") add(findings, "type", "unknownType", "high", { id: ref, value: rec.type || "—" }, [ref]);

    /* 2. 등급 */
    if ((kind === "paper" || kind === "object") && !grade) {
      add(findings, "grade", "gradeMissing", "high", { id: ref, value: rec.grade || "—" }, [ref]);
    }
    if (grade && kind !== "paper" && kind !== "object") {
      add(findings, "grade", "gradeExtra", "low", { id: ref, value: rec.grade }, [ref]);
    }

    /* 3. 점검 기록 */
    const hasCheck = lastCheck.ok;
    const hasState = lastState.ok;
    if (!hasCheck && !hasState) add(findings, "never", "neverBoth", "high", { id: ref }, [ref]);
    else if (!hasCheck) add(findings, "never", "neverCheck", "med", { id: ref }, [ref]);
    else if (!hasState) add(findings, "never", "neverState", "med", { id: ref }, [ref]);

    /* 5. 생산연도 */
    if (!born.ok) add(findings, "born", "bornMissing", "high", { id: ref, value: rec.born || "—" }, [ref]);
    else if (born.year > refYear) add(findings, "born", "bornFuture", "med", { id: ref, value: rec.born }, [ref]);
    else if (born.year < 1900) add(findings, "born", "bornOld", "low", { id: ref, value: rec.born }, [ref]);

    /* 6. 서고·서가 */
    if (!rec.room) add(findings, "place", "roomMissing", "med", { id: ref }, [ref]);
    if (!rec.shelf) add(findings, "place", "shelfMissing", "low", { id: ref }, [ref]);

    /* 7. 번호 */
    if (!rec.id) add(findings, "number", "idMissing", "high", { id: ref }, [ref]);
    else {
      const k = rec.id.toLowerCase();
      idCount.set(k, (idCount.get(k) || 0) + 1);
    }

    /* 8. 점검일 이상 */
    if (lastCheck.ok && lastState.ok && dayNumber(lastState) > dayNumber(lastCheck) + 365 * 40) {
      add(findings, "dates", "stateFar", "low", { id: ref }, [ref]);
    }
    if (lastCheck.ok && born.ok && lastCheck.y < born.y) add(findings, "dates", "checkBeforeBorn", "med", { id: ref, value: `${rec.check} < ${rec.born}` }, [ref]);
    if (lastState.ok && born.ok && lastState.y < born.y) add(findings, "dates", "stateBeforeBorn", "med", { id: ref, value: `${rec.state} < ${rec.born}` }, [ref]);
    if (lastCheck.ok && dayNumber(lastCheck) > todayN) add(findings, "dates", "checkFuture", "high", { id: ref, value: rec.check }, [ref]);
    if (lastState.ok && dayNumber(lastState) > todayN) add(findings, "dates", "stateFuture", "high", { id: ref, value: rec.state }, [ref]);
    if (!lastCheck.ok && !lastCheck.empty) add(findings, "dates", "checkInvalid", "med", { id: ref, value: rec.check }, [ref]);
    if (!lastState.ok && !lastState.empty) add(findings, "dates", "stateInvalid", "med", { id: ref, value: rec.state }, [ref]);

    /* 다음 점검일 계산 */
    const cyc = cycleFor(kind, grade, longFlag);
    const nextCheck = hasCheck && cyc.check ? addYears(lastCheck, cyc.check) : null;
    const nextState = hasState && cyc.state ? addYears(lastState, cyc.state) : null;

    let key = "unknown";
    if (kind !== "unknown" && (kind !== "paper" && kind !== "object" ? true : !!grade)) {
      const conds = [];
      if (nextCheck) conds.push({ d: dayNumber(nextCheck), kind: "check", date: nextCheck });
      if (nextState) conds.push({ d: dayNumber(nextState), kind: "state", date: nextState });
      if (conds.length) {
        conds.sort((a, b) => a.d - b.d);
        const first = conds[0];
        if (first.d < todayN) key = "overdue";
        else if (first.d < dayNumber({ y: refYear, m: 12, d: 31 }) + 1) key = "due";
        else key = "scheduled";
      } else key = "never";
    }

    /* 4. 기한 지남 (기록 단위) */
    if (key === "overdue") {
      const late = todayN - Math.min(...[nextCheck, nextState].filter(Boolean).map(dayNumber));
      add(findings, "overdue", "overdue", late > 365 ? "high" : "med", {
        id: ref,
        value: `${Math.floor(late / 365) >= 1 ? `${Math.floor(late / 365)}년 ` : ""}${late % 365}일`,
      }, [ref]);
    }

    const stateYear = nextState ? nextState.year : null;
    const checkYear = nextCheck ? nextCheck.year : null;
    rows.push({
      id: rec.id,
      title: rec.title,
      kind,
      grade,
      born: born.ok ? born.iso : rec.born,
      lastCheck: hasCheck ? lastCheck.iso : rec.check,
      lastState: hasState ? lastState.iso : rec.state,
      nextCheck: nextCheck ? nextCheck.iso : "",
      nextState: nextState ? nextState.iso : "",
      checkYear,
      stateYear,
      next: nextCheck && nextState
        ? (dayNumber(nextCheck) <= dayNumber(nextState) ? nextCheck.iso : nextState.iso)
        : (nextCheck ? nextCheck.iso : nextState ? nextState.iso : ""),
      nextKind: nextCheck && nextState ? (dayNumber(nextCheck) <= dayNumber(nextState) ? "check" : "state") : (nextCheck ? "check" : nextState ? "state" : ""),
      cycleCheck: cyc.check || null,
      cycleState: cyc.state || null,
      long: longFlag,
      room: rec.room,
      shelf: rec.shelf,
      key,
      line: rec.line,
    });
  }

  for (const [id, n] of idCount) {
    if (n > 1) add(findings, "number", "idDup", "high", { id, count: n }, [id]);
  }

  /* 점수 */
  const signals = {};
  let lost = 0;
  for (const s of SIGNALS) {
    const r = signalScore(findings, s.key, s.max);
    signals[s.key] = r;
    lost += r.lost;
  }
  let score = Math.max(0, Math.round((100 - lost) * 10) / 10);
  if (rows.length < 3) score = Math.min(score, 40);

  /* 계획 */
  const byYear = [];
  for (let y = refYear; y < refYear + 10; y += 1) {
    byYear.push({
      year: y,
      check: rows.filter((r) => r.checkYear === y).length,
      state: rows.filter((r) => r.stateYear === y).length,
      total: rows.filter((r) => r.checkYear === y || r.stateYear === y).length,
    });
  }
  const targets = rows.filter((r) => r.key === "due" || r.key === "overdue");
  const byRoomMap = new Map();
  for (const r of targets) {
    const room = r.room || "—";
    if (!byRoomMap.has(room)) byRoomMap.set(room, { room, total: 0, overdue: 0, due: 0 });
    const m = byRoomMap.get(room);
    m.total += 1;
    if (r.key === "overdue") m.overdue += 1;
    else m.due += 1;
  }
  const byRoom = [...byRoomMap.values()].sort((a, b) => b.total - a.total || a.room.localeCompare(b.room, "ko"));

  const stats = {
    records: rows.length,
    overdue: rows.filter((r) => r.key === "overdue").length,
    due: rows.filter((r) => r.key === "due").length,
    never: rows.filter((r) => r.key === "never").length,
    unknown: rows.filter((r) => r.kind === "unknown").length,
    rooms: new Set(rows.map((r) => r.room).filter(Boolean)).size,
    findings: findings.reduce((n, f) => n + f.count, 0),
    longterm: rows.filter((r) => r.long).length,
    over70: rows.filter((r) => {
      const b = parseDate(r.born);
      return b.ok && refYear - b.year >= 70;
    }).length,
  };

  /* 주기 적용표 */
  const used = new Map();
  for (const r of rows) {
    if (!r.cycleCheck) continue;
    const label = `${KIND_LABEL[r.kind].ko}${r.grade ? ` ${r.grade}등급` : ""}${r.long ? " · 장기주기" : ""}`;
    if (!used.has(label)) used.set(label, { label, kind: r.kind, grade: r.grade, long: r.long, check: r.cycleCheck, state: r.cycleState, count: 0 });
    used.get(label).count += 1;
  }
  const checks = [...used.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "ko"))
    .map((u) => ({
      key: u.label,
      label: u.label,
      kind: u.kind,
      grade: u.grade,
      long: u.long,
      check: u.check,
      state: u.state,
      value: `정수 ${u.check}년 · 상태 ${u.state == null ? "—" : `${u.state}년`}`,
      status: u.state == null ? "warn" : "ok",
      count: u.count,
    }));

  return {
    ok: true,
    score,
    grade: score >= 97 ? "A+" : score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F",
    band: score >= 97 ? "ready" : score >= 80 ? "partial" : "poor",
    signals,
    findings,
    rows,
    checks,
    plan: { year: refYear, byYear, byRoom, targets: targets.length },
    stats,
    ruleDate: RULE_DATE,
    ruleSource: RULE_SOURCE,
    version: VERSION,
  };
}

/* ── 문구 ───────────────────────────────────────────────────────────── */

const TITLE = {
  unknownType: { ko: "유형을 알아보지 못함", en: "Type not recognised" },
  gradeMissing: { ko: "등급 없음 — 상태검사 주기를 정할 수 없음", en: "Grade missing — no inspection cycle" },
  gradeExtra: { ko: "등급을 적었지만 주기에 쓰지 않음", en: "Grade noted but unused" },
  neverBoth: { ko: "점검 기록이 한 번도 없음", en: "No inspection on record" },
  neverCheck: { ko: "정수점검 기록 없음", en: "No stock check on record" },
  neverState: { ko: "상태검사 기록 없음", en: "No condition inspection on record" },
  overdue: { ko: "점검 기한이 지남", en: "Inspection overdue" },
  bornMissing: { ko: "생산연도를 읽을 수 없음", en: "Production year unreadable" },
  bornFuture: { ko: "생산연도가 기준연도 뒤", en: "Production year after the reference year" },
  bornOld: { ko: "생산연도가 1900년 이전", en: "Production year before 1900" },
  roomMissing: { ko: "서고 없음", en: "No storage room" },
  shelfMissing: { ko: "서가 없음", en: "No shelf" },
  idMissing: { ko: "관리번호 없음", en: "No control number" },
  idDup: { ko: "관리번호 중복", en: "Duplicate control number" },
  stateFar: { ko: "상태검사일이 정수점검일보다 40년 뒤", en: "Condition date 40 years after stock check" },
  checkBeforeBorn: { ko: "정수점검일이 생산연도보다 앞섬", en: "Stock check before production" },
  stateBeforeBorn: { ko: "상태검사일이 생산연도보다 앞섬", en: "Condition check before production" },
  checkFuture: { ko: "정수점검일이 미래 날짜", en: "Stock-check date in the future" },
  stateFuture: { ko: "상태검사일이 미래 날짜", en: "Condition date in the future" },
  checkInvalid: { ko: "정수점검일을 날짜로 읽지 못함", en: "Stock-check date unreadable" },
  stateInvalid: { ko: "상태검사일을 날짜로 읽지 못함", en: "Condition date unreadable" },
};

export function findingTitle(code, lang = "ko") {
  const t = TITLE[code];
  return t ? t[lang] || t.ko : code;
}

export function findingItems(f, lang = "ko") {
  return f.items.map((it) => {
    const d = it.data || {};
    const id = d.id || "";
    if (d.value && d.count) return `${id} — ${d.value} ×${d.count}`;
    if (d.value) return `${id} — ${d.value}`;
    return id;
  }).filter((s) => s !== "");
}

const esc = (v) => {
  const s = String(v == null ? "" : v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(res, lang = "ko") {
  const head = lang === "en"
    ? ["no", "title", "type", "kind", "grade", "born", "stock check", "condition check", "next stock", "next condition", "verdict", "room", "shelf"]
    : ["번호", "제목", "유형", "해석", "등급", "생산연도", "정수점검일", "상태검사일", "다음 정수점검", "다음 상태검사", "판정", "서고", "서가"];
  const verdict = lang === "en"
    ? { overdue: "overdue", due: "due this year", scheduled: "scheduled", never: "no record", unknown: "cannot compute" }
    : { overdue: "기한 지남", due: "이번 연도", scheduled: "예정", never: "기록 없음", unknown: "계산 불가" };
  const lines = [head.join(",")];
  for (const r of res.rows) {
    lines.push([
      esc(r.id), esc(r.title), esc(r.kind === "unknown" ? "" : KIND_LABEL[r.kind][lang === "en" ? "en" : "ko"]),
      esc(KIND_LABEL[r.kind][lang === "en" ? "en" : "ko"]), esc(r.grade), esc(r.born), esc(r.lastCheck), esc(r.lastState),
      esc(r.nextCheck), esc(r.nextState), esc(verdict[r.key]), esc(r.room), esc(r.shelf),
    ].join(","));
  }
  return "\uFEFF" + lines.join("\r\n") + "\r\n";
}
