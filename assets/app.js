/*!
 * app.js — Cadence 화면. 셈은 cadence.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, SIGNALS, KIND_LABEL, findingTitle, findingItems, toCsv, VERSION, RULE_DATE } from "./cadence.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let sevFilter = "all";
let rowFilter = "all";

const T = {
  ko: {
    ready: (s) => `기록물 ${NF.format(s.records)}건 · 기한 지남 ${NF.format(s.overdue)} · 이번 연도 ${NF.format(s.due)} · 서고 ${NF.format(s.rooms)}곳`,
    empty: "목록을 기다리는 중입니다.",
    noDoc: "계산할 목록이 없습니다.",
    badEmpty: "표가 비어 있습니다. 보존목록을 붙여넣어 주세요.",
    badRows: "머리글 아래에 읽을 행이 없습니다. 한 줄에 기록물 하나씩 넣어 주세요.",
    small: "기록물이 3건보다 적어 점수를 40 이하로 제한했습니다.",
    band: { ready: "이번 계획대로 열면 됩니다 — 남은 것은 사람 확인", partial: "확인할 곳 있음 — 높은 등급부터", poor: "먼저 고칠 곳 많음 — 표부터 손보세요" },
    scoreNote: (v) => `규칙 ${v}`,
    signalsNote: (n) => `${n} / 8 신호 통과`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "어긋난 곳을 찾지 못했습니다. 남은 것은 서고에서 사람이 확인하는 몫입니다.",
    short: { type: "유형", grade: "등급", never: "기록", overdue: "지남", born: "연도", place: "서고", number: "번호", dates: "날짜" },
    names: {
      type: "유형을 알아보지 못함", grade: "등급 없음", never: "점검 기록 없음", overdue: "기한 지남",
      born: "생산연도 이상", place: "서고·서가 없음", number: "번호 없음·중복", dates: "점검일 이상",
    },
    ev: {
      type: (v) => `${v.count}건이 어느 매체인지 알 수 없습니다`,
      grade: (v) => `${v.count}건이 등급을 읽을 수 없습니다`,
      never: (v) => `${v.count}건에 점검 기록이 없습니다`,
      overdue: (v) => `${v.count}건의 다음 점검이 지났습니다`,
      born: (v) => `${v.count}건의 생산연도를 읽을 수 없습니다`,
      place: (v) => `${v.count}건에 서고나 서가가 없습니다`,
      number: (v) => `${v.count}건의 번호가 없거나 겹칩니다`,
      dates: (v) => `${v.count}건의 날짜가 어긋납니다`,
    },
    next: {
      type: "‘유형’ 칸을 종이·행정박물·영화필름·오디오·비디오·사진·전자 중 하나로 적습니다. 그러면 주기가 정해집니다.",
      grade: "종이·행정박물은 1·2·3등급이 있어야 상태검사 주기(30·15·10년)가 정해집니다. 상태검사 결과의 등급을 적습니다.",
      never: "정수점검·상태검사 기록을 찾아 날짜를 넣습니다. 없다면 ‘기록 없음’으로 남기고 올해 계획에 넣습니다.",
      overdue: "지난 기록물부터 서고 순서로 엽니다. 점검일을 표에 적으면 다음 날짜가 다시 계산됩니다.",
      born: "생산연도를 네 자리로 적습니다. 모르면 생산부서에 확인해 채웁니다.",
      place: "서고·서가 번호를 채웁니다. 그래야 이번 계획을 서고별로 묶어 동선을 만들 수 있습니다.",
      number: "관리번호를 채우고, 같은 번호가 두 번 적혔는지 확인합니다.",
      dates: "미래 날짜·생산연도보다 앞선 점검일·읽히지 않는 날짜를 고칩니다.",
    },
    findNote: (n) => `${n}건`,
    tableEmpty: "표시할 기록물이 없습니다.",
    verdict: { overdue: "기한 지남", due: "이번 연도", scheduled: "예정", never: "기록 없음", unknown: "계산 불가" },
    checksNote: (ok, total) => `${ok} / ${total} 구분`,
    check: { ok: "적용", warn: "확인 필요", bad: "적용 안 됨" },
    chartNote: (n) => `${n}개 해`,
    late: "지남",
    planNote: (r) => `${r.plan.year}년 계획 대상 ${NF.format(r.plan.targets)}건 — 기한 지남 ${NF.format(r.stats.overdue)}건, 이번 연도 ${NF.format(r.stats.due)}건. 기록 없음 ${NF.format(r.stats.never)}건은 날짜를 넣기 전까지 계획에 서지 않습니다.`,
    roomsNote: (n) => `${n}개 서고`,
    roomTotal: "합계",
    fixLost: (v) => `−${v.toFixed(1)}점`,
    fixNote: (n) => `확인 ${n}건`,
    fixEmpty: "고칠 곳이 없습니다. 서고 동선만 한 번 확인하세요.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`기준연도 ${r.plan.year}년, 보존목록 ${NF.format(s.records)}건(서고 ${NF.format(s.rooms)}곳)을 시행규칙 제31조·별표 14 주기로 계산했습니다.`);
      lines.push(`점수는 ${r.score.toFixed(1)}점(${r.grade})입니다. 점수는 표의 빈칸·기한·기록 여부를 센 것이며, 기록물 상태의 판정이 아닙니다.`);
      lines.push(`기한이 지난 기록물 ${NF.format(s.overdue)}건, 이번 연도(${r.plan.year}) 점검 대상 ${NF.format(s.due)}건, 점검 기록이 없는 기록물 ${NF.format(s.never)}건입니다.`);
      const rooms = r.plan.byRoom.slice(0, 3).map((x) => `${x.room} ${NF.format(x.total)}건`).join(", ");
      if (rooms) lines.push(`이번에 열 서고는 ${rooms} 순입니다.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.ko.names[x.key]);
      lines.push(failed.length ? `기준을 넘긴 신호는 ${failed.join(", ")}입니다.` : "여덟 신호 모두 기준 안에 있습니다.");
      for (const f of r.findings.slice(0, 3)) {
        const items = findingItems(f, "ko").slice(0, 2).join(" / ");
        lines.push(`${T.ko.names[f.signal]} — ${findingTitle(f.code, "ko")} ${f.count}건${items ? `: ${items}` : ""}.`);
      }
      lines.push(`유형을 알아보지 못한 ${NF.format(s.unknown)}건은 주기를 정할 수 없어 계획에서 빠졌습니다. 표를 고친 뒤 다시 계산해야 합니다.`);
      lines.push("이 도구는 날짜만 계산하므로 실제 상태·재질·서고 환경은 확인하지 않았습니다. 정수점검·상태검사서(별지 제7호서식)는 사람이 작성합니다.");
      return lines;
    },
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown 파일을 만들었습니다.",
    savedCsv: "CSV 파일을 만들었습니다.",
    fileError: "파일을 읽지 못했습니다. 형식을 확인해 주세요.",
    fileBig: "파일이 5MB를 넘습니다. 표만 붙여넣어 주세요.",
    fileOk: (n) => `표 ${NF.format(n)}줄을 읽었습니다.`,
    mdTitle: "정수점검·상태검사 계획",
  },
  en: {
    ready: (s) => `${NF.format(s.records)} records · ${NF.format(s.overdue)} overdue · ${NF.format(s.due)} this year · ${NF.format(s.rooms)} rooms`,
    empty: "Waiting for a list.",
    noDoc: "No list to compute.",
    badEmpty: "The table is empty. Paste the preservation list.",
    badRows: "No rows under the header. One record per line, please.",
    small: "Fewer than 3 records, so the score is capped at 40.",
    band: { ready: "Run this year's plan — what is left is a human check", partial: "Some checks — start with high", poor: "Fix the list first" },
    scoreNote: (v) => `rules ${v}`,
    signalsNote: (n) => `${n} / 8 signals clear`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing out of line. What remains is for a person in the stack room.",
    short: { type: "Type", grade: "Grade", never: "Record", overdue: "Late", born: "Year", place: "Place", number: "Number", dates: "Dates" },
    names: {
      type: "Type not recognised", grade: "Grade missing", never: "No inspection on record", overdue: "Inspection overdue",
      born: "Production year", place: "No room or shelf", number: "Missing or duplicate number", dates: "Impossible date",
    },
    ev: {
      type: (v) => `${v.count} records of unknown medium`,
      grade: (v) => `${v.count} records without a readable grade`,
      never: (v) => `${v.count} records with no inspection at all`,
      overdue: (v) => `${v.count} records past their next inspection`,
      born: (v) => `${v.count} records without a readable production year`,
      place: (v) => `${v.count} records without a room or shelf`,
      number: (v) => `${v.count} records with a missing or repeated number`,
      dates: (v) => `${v.count} records with impossible dates`,
    },
    next: {
      type: "Set the Type cell to paper, artefact, motion-picture film, audio, video, photo or electronic. The cycle follows from it.",
      grade: "Paper and artefacts need grade 1, 2 or 3 for the condition cycle (30, 15, 10 years). Use the grade from the condition inspection.",
      never: "Find the stock-check and condition dates and enter them. If none exists, leave it as no record and put it in this year's plan.",
      overdue: "Open the oldest first, room by room. Once the inspection date is entered, the next date is computed again.",
      born: "Write the production year as four digits. If unknown, ask the producing unit.",
      place: "Fill in room and shelf, so this year's plan can be grouped into a route.",
      number: "Fill the control number and check whether one number appears twice.",
      dates: "Fix future dates, inspection dates before production, and dates that do not parse.",
    },
    findNote: (n) => `${n}`,
    tableEmpty: "No records to show.",
    verdict: { overdue: "Overdue", due: "This year", scheduled: "Scheduled", never: "No record", unknown: "Cannot compute" },
    checksNote: (ok, total) => `${ok} / ${total} kinds`,
    check: { ok: "applied", warn: "check", bad: "not applied" },
    chartNote: (n) => `${n} years`,
    late: "Late",
    planNote: (r) => `${r.plan.year} plan: ${NF.format(r.plan.targets)} records — ${NF.format(r.stats.overdue)} overdue, ${NF.format(r.stats.due)} this year. ${NF.format(r.stats.never)} records with no inspection stay off the plan until a date is entered.`,
    roomsNote: (n) => `${n} rooms`,
    roomTotal: "Total",
    fixLost: (v) => `−${v.toFixed(1)} pts`,
    fixNote: (n) => `${n} to check`,
    fixEmpty: "Nothing to fix. Check the route once.",
    report: (r) => {
      const s = r.stats;
      const lines = [];
      lines.push(`Reference year ${r.plan.year}: ${NF.format(s.records)} records in ${NF.format(s.rooms)} rooms, computed with the cycles of Enforcement Rule art. 31 and Annex 14.`);
      lines.push(`Score ${r.score.toFixed(1)} (${r.grade}). The score counts blanks, deadlines and missing records; it is not a verdict on condition.`);
      lines.push(`${NF.format(s.overdue)} records are overdue, ${NF.format(s.due)} fall due in ${r.plan.year}, and ${NF.format(s.never)} have no inspection on record.`);
      const rooms = r.plan.byRoom.slice(0, 3).map((x) => `${x.room}: ${NF.format(x.total)}`).join(", ");
      if (rooms) lines.push(`Rooms to open, in order: ${rooms}.`);
      const failed = SIGNALS.filter((x) => r.signals[x.key].score < x.max * 0.9).map((x) => T.en.names[x.key]);
      lines.push(failed.length ? `Signals above the line: ${failed.join(", ")}.` : "All eight signals are within their lines.");
      for (const f of r.findings.slice(0, 3)) {
        const items = findingItems(f, "en").slice(0, 2).join(" / ");
        lines.push(`${T.en.names[f.signal]} — ${findingTitle(f.code, "en")} ×${f.count}${items ? `: ${items}` : ""}.`);
      }
      lines.push(`${NF.format(s.unknown)} records with an unknown medium have no cycle and are left off the plan until the list is fixed.`);
      lines.push("Dates only: this tool does not inspect condition, material or storage climate. The inspection sheet (Annex 7 form) is written by a person.");
      return lines;
    },
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it.",
    savedMd: "Markdown file created.",
    savedCsv: "CSV file created.",
    fileError: "Could not read the file. Check the format.",
    fileBig: "The file is over 5 MB. Paste only the table.",
    fileOk: (n) => `Read ${NF.format(n)} table lines.`,
    mdTitle: "Stock-check and condition-inspection plan",
  },
};

const t = T[EN ? "en" : "ko"];

/* ── 입력 ─────────────────────────────────────────────────────────────── */

function useSample(kind) {
  const s = sample(kind, EN ? "en" : "ko");
  $("#table-text").value = s.table;
  run();
}

function run() {
  const text = $("#table-text").value;
  if (!text.trim()) {
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    return;
  }
  state = analyze(text, { year: Number($("#ref-year").value) || 2026 });
  render();
}

function renderEmpty() {
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#score-note").textContent = "—";
  $("#signals-note").textContent = "—";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#signal-bars").innerHTML = "";
  $("#checks-table tbody").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#chart-body").innerHTML = "";
  $("#rooms-table tbody").innerHTML = "";
  $("#records-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  $("#checks-note").textContent = "—";
  $("#chart-note").textContent = "—";
  $("#rooms-note").textContent = "—";
  $("#plan-note").textContent = "";
  for (const id of ["#k-targets", "#k-overdue", "#k-never", "#k-rooms"]) $(id).textContent = "0";
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r) $("#input-status").textContent = r.error === "empty" ? t.badEmpty : r.error === "rows" ? t.badRows : t.noDoc;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const pass = SIGNALS.filter((s) => r.signals[s.key].score >= s.max * 0.9).length;
  $("#signals-note").textContent = t.signalsNote(pass);

  const sevCount = (sev) => r.findings.filter((f) => f.severity === sev).length;
  $("#c-high").textContent = String(sevCount("high"));
  $("#c-med").textContent = String(sevCount("med"));
  $("#c-low").textContent = String(sevCount("low"));

  renderBars(r);
  renderChecks(r);
  renderFindings(r);
  renderChart(r);
  renderRooms(r);
  renderRecords(r);
  renderFixes(r);
  renderReport(r);
}

function renderBars(r) {
  const box = $("#signal-bars");
  box.innerHTML = "";
  for (const s of SIGNALS) {
    const v = r.signals[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v.score >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.short[s.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v.score / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.score.toFixed(1)} · ${v.count}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderChecks(r) {
  const tb = $("#checks-table tbody");
  tb.innerHTML = "";
  let ok = 0;
  for (const c of r.checks) {
    if (c.status === "ok") ok += 1;
    const kindName = KIND_LABEL[c.kind] ? KIND_LABEL[c.kind][EN ? "en" : "ko"] : c.kind;
    const label = `${kindName}${c.grade ? ` ${EN ? `grade ${c.grade}` : `${c.grade}등급`}` : ""}${c.long ? ` · ${EN ? "long cycle ×2" : "장기주기 ×2"}` : ""}`;
    const value = EN
      ? `stock ${c.check} yrs · condition ${c.state == null ? "—" : `${c.state} yrs`}`
      : `정수 ${c.check}년 · 상태 ${c.state == null ? "—" : `${c.state}년`}`;
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = label;
    const td = document.createElement("td");
    td.className = "mono";
    td.textContent = value;
    const st = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    if (c.status === "ok") chip.textContent = `${c.count} · ${t.check.ok}`;
    else {
      chip.dataset.k = "many";
      chip.textContent = `${c.count} · ${t.check.warn}`;
    }
    st.appendChild(chip);
    tr.append(th, td, st);
    tb.appendChild(tr);
  }
  $("#checks-note").textContent = t.checksNote(ok, r.checks.length);
}

function findingBody(f) {
  const lines = findingItems(f, EN ? "en" : "ko");
  const max = 4;
  const shown = lines.slice(0, max);
  const rest = lines.length - shown.length;
  return shown.join("\n") + (rest > 0 ? (EN ? ` and ${rest} more` : ` 외 ${rest}곳`) : "");
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => sevFilter === "all" || f.severity === sevFilter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "hint";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const li = document.createElement("li");
    li.className = "finding";
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.textContent = findingTitle(f.code, EN ? "en" : "ko");
    const where = document.createElement("span");
    where.className = "finding__line";
    where.textContent = `${t.names[f.signal]} · ${t.findNote(f.count)}`;
    head.append(h, where);
    const text = document.createElement("p");
    text.className = "finding__text";
    text.textContent = findingBody(f);
    body.append(head, text);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderChart(r) {
  const box = $("#chart-body");
  box.innerHTML = "";
  const cols = [{ label: t.late, late: r.stats.overdue, check: 0, state: 0, total: r.stats.overdue }];
  for (const y of r.plan.byYear) cols.push({ label: String(y.year), late: 0, check: y.check, state: y.state, total: y.total });

  const W = 1000;
  const H = 240;
  const padL = 8;
  const padB = 32;
  const slot = (W - padL * 2) / cols.length;
  const bw = Math.min(58, slot * 0.6);
  const max = Math.max(1, ...cols.map((c) => c.total));
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", EN ? "Inspection targets by year, overdue and the next ten years" : "연도별 점검 대상 — 기한 지남과 앞으로 열 해");
  cols.forEach((c, i) => {
    const x = padL + slot * i + (slot - bw) / 2;
    let y = H - padB;
    for (const [key, cls] of [["check", "vs-check"], ["state", "vs-state"], ["late", "vs-late"]]) {
      if (!c[key]) continue;
      const h = ((H - padB - 14) * c[key]) / max;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", String(x));
      rect.setAttribute("y", String(y - h));
      rect.setAttribute("width", String(bw));
      rect.setAttribute("height", String(Math.max(1, h)));
      rect.setAttribute("rx", "2");
      rect.setAttribute("class", cls);
      svg.appendChild(rect);
      y -= h + 1;
    }
    const label = document.createElementNS(NS, "text");
    label.setAttribute("x", String(x + bw / 2));
    label.setAttribute("y", String(H - 10));
    label.setAttribute("text-anchor", "middle");
    label.setAttribute("class", "vs-day");
    label.textContent = c.label;
    svg.appendChild(label);
    if (c.total) {
      const n = document.createElementNS(NS, "text");
      n.setAttribute("x", String(x + bw / 2));
      n.setAttribute("y", String(y - 4));
      n.setAttribute("text-anchor", "middle");
      n.setAttribute("class", "vs-day");
      n.textContent = String(c.total);
      svg.appendChild(n);
    }
  });
  box.appendChild(svg);
  $("#chart-note").textContent = t.chartNote(cols.length);
  $("#k-targets").textContent = NF.format(r.plan.targets);
  $("#k-overdue").textContent = NF.format(r.stats.overdue);
  $("#k-never").textContent = NF.format(r.stats.never);
  $("#k-rooms").textContent = NF.format(r.stats.rooms);
  $("#plan-note").textContent = t.planNote(r);
}

function renderRooms(r) {
  const tb = $("#rooms-table tbody");
  tb.innerHTML = "";
  const list = r.plan.byRoom;
  if (!list.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    $("#rooms-note").textContent = t.roomsNote(0);
    return;
  }
  for (const room of list) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = room.room;
    const a = document.createElement("td");
    a.textContent = NF.format(room.overdue);
    const b = document.createElement("td");
    b.textContent = NF.format(room.due);
    const c = document.createElement("td");
    c.textContent = NF.format(room.total);
    tr.append(th, a, b, c);
    tb.appendChild(tr);
  }
  $("#rooms-note").textContent = t.roomsNote(list.length);
}

function renderRecords(r) {
  const tb = $("#records-table tbody");
  tb.innerHTML = "";
  const list = r.rows.filter((x) => rowFilter === "all" || x.key === rowFilter);
  if (!list.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 4;
    td.textContent = t.tableEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of list) {
    const tr = document.createElement("tr");
    if (row.key === "overdue") tr.className = "is-miss";
    const id = document.createElement("th");
    id.scope = "row";
    id.className = "mono";
    id.textContent = row.id || "—";
    const kind = document.createElement("td");
    const kindLabel = KIND_LABEL[row.kind][EN ? "en" : "ko"];
    kind.textContent = row.grade ? `${kindLabel} · ${EN ? `grade ${row.grade}` : `${row.grade}등급`}` : kindLabel;
    const next = document.createElement("td");
    next.className = "mono";
    next.textContent = row.next ? `${row.next}${EN ? (row.nextKind === "check" ? " · stock" : " · condition") : (row.nextKind === "check" ? " · 정수" : " · 상태")}` : "—";
    const v = document.createElement("td");
    const chip = document.createElement("span");
    chip.className = "vc-chip";
    chip.textContent = t.verdict[row.key];
    if (row.key === "overdue") chip.dataset.k = "many";
    else if (row.key === "unknown" || row.key === "never") chip.dataset.k = "inactive";
    v.appendChild(chip);
    tr.append(id, kind, next, v);
    tb.appendChild(tr);
  }
}

function lost(score, max) {
  return Math.round((max - score) * 10) / 10;
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = SIGNALS.map((s) => ({ s, lost: lost(r.signals[s.key].score, s.max) })).sort((a, b) => b.lost - a.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost: v }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = t.names[s.key];
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(v);
    const ev = document.createElement("p");
    ev.className = "fixcard__ev";
    ev.textContent = t.ev[s.key](r.signals[s.key]);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, ev, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const li = document.createElement("li");
    const body = findingBody(f).split("\n").join(EN ? "; " : " · ");
    li.textContent = `${findingTitle(f.code, EN ? "en" : "ko")} (${t.names[f.signal]}) — ${body}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#table-text").value = "";
    state = null;
    renderEmpty();
    $("#table-text").focus();
  });
  $("#sample-defect").addEventListener("click", () => useSample("defect"));
  $("#sample-defect-2").addEventListener("click", () => useSample("defect"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  $("#ref-year").addEventListener("change", run);

  $("#file-table").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#table-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((x) => x.trim()).length);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg[data-sev]").forEach((b) => {
    b.addEventListener("click", () => {
      sevFilter = b.dataset.sev;
      $$(".seg[data-sev]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg[data-row]").forEach((b) => {
    b.addEventListener("click", () => {
      rowFilter = b.dataset.row;
      $$(".seg[data-row]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderRecords(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${t.mdTitle} (${state.plan.year})\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("cadence-plan.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("cadence-plan.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("defect");
