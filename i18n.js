/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 목록": "01 — List",
"02 — 점수": "02 — Score",
"03 — 발견": "03 — Findings",
"04 — 계획": "04 — Plan",
"05 — 할 일": "05 — To fix",
"06 — 보고서": "06 — Report",
"07 — 규칙": "07 — Rules",
"CSV 저장": "Save CSV",
"Cadence 홈": "Cadence home",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 기록물 전송 없음(no server)": "© 2026 Song Chang-gi · MIT License · no record sent (no server)",
"같은 규칙에 걸린 기록물은 한 건으로 묶고, 걸린 번호를 함께 적습니다. 심각도는 높음·보통·낮음 셋이며, 점수는 걸린 항목마다 깎입니다.": "Records hit by the same rule are grouped and their numbers listed together. Severity is high, medium or low, and each hit takes points off.",
"건수 · 판정": "Count · verdict",
"계산 불가": "Cannot compute",
"계산은 날짜로만": "Dates only",
"계산하기": "Compute",
"계획": "Plan",
"구분": "Kind",
"규칙": "Rules",
"기록": "Record",
"기록 없음": "No record",
"기록물": "Record",
"기록물 한 줄씩": "Record by record",
"기록물마다 계산한 다음 정수점검(남색)과 다음 상태검사(주홍)를 연도별로 세었습니다. 기한이 지난 기록물은 가장 왼쪽 해에 황갈색으로 서 있습니다.": "For every record, the next stock check (navy) and next condition inspection (vermilion) counted by year. Overdue records stand in the leftmost column in ochre.",
"기준연도": "Reference year",
"기한 지남": "Overdue",
"날짜": "Dates",
"남은 확인 목록": "Remaining checks",
"낮음": "Low",
"내 목록 넣기": "Use my list",
"년": "year",
"년 달력": "year calendar",
"높음": "High",
"다음": "Next",
"다음 점검": "Next inspection",
"다음 점검은": "When is",
"등급": "Grade",
"마지막 점검일에서 주기를 더해 다음 날짜를 냅니다. 오늘(2026-12-09)보다 앞이면 기한 지남, 기준연도 안이면 이번 연도로 나눕니다. 실제 상태·재질·서고 환경은 보지 않으며, 복원·탈산 같은 사후조치는 상태검사 결과를 사람이 보고 정합니다(제31조③).": "The next date is the last inspection plus the cycle. Before today (2026-12-09) means overdue; inside the reference year means this year. Actual condition, material and climate are not examined, and follow-up work such as restoration or deacidification is decided by a person from the inspection result (art. 31③).",
"만든 사람": "Built by",
"머리글은 ‘정수점검일’·‘상태검사일’처럼 적어 주세요. 날짜는 2024-05-12, 2024.5.12, 20240512 를 모두 읽습니다. 점검을 한 번도 하지 않았다면 그 칸을 비우거나 — 를 넣으세요. 유형은 종이·행정박물·영화필름·오디오·비디오·사진·전자로 읽습니다.": "Name the headers ‘Stock check’ and ‘Condition check’. Dates may be 2024-05-12, 2024.5.12 or 20240512. If a record has never been checked, leave the cell empty or put a dash. Types are read as paper, artefact, motion-picture film, audio, video, photo or electronic.",
"목록": "List",
"목록은 남지 않는다": "The list is not kept",
"무엇으로 계산하고, 무엇은 계산하지 않는가": "What is computed, and what is not",
"무엇을 먼저 열까": "What to open first",
"문장 복사": "Copy the lines",
"문장마다 그 숫자가 나온 조건(기록물 수·적용 주기·기준연도)을 함께 적습니다. 이 보고서는 기록물의 상태를 판정하지 않고, 점검 계획과 확인할 자리만 남깁니다.": "Every sentence carries the conditions it came from (record count, cycles applied, reference year). The report does not judge condition; it leaves a plan and the places to check.",
"바닥글 링크": "Footer links",
"바로 계산하기": "Compute the sample",
"발견": "Findings",
"발견 27곳": "27 to fix",
"발견한 것": "What was found",
"버전 v1.0.0 · 외부 CDN 0 · 정적 페이지": "Version v1.0.0 · 0 external CDNs · static page",
"번호": "Number",
"번호 · 제목 · 유형 · 등급 · 생산연도 · 정수점검일 · 상태검사일 · 서고 · 서가": "No. · Title · Type · Grade · Year · Stock check · Condition check · Room · Shelf",
"보고서": "Report",
"보존목록": "Preservation list",
"보존목록 넣기로 바로 가기": "Skip to the preservation list",
"보존목록에서 다음 정수점검·상태검사 연도를 계산해, 이번 연도에 열어야 할 기록물과 서고별 계획을 남기는 정적 페이지입니다. 기록물을 옮기거나 점검을 대신하지 않습니다.": "A static page that computes the next stock check and condition inspection from a preservation list and leaves this year's plan, room by room. It neither moves records nor performs inspections.",
"보존목록을 그대로 붙여넣으세요": "Paste the preservation list as it is",
"보통": "Medium",
"붙여넣은 표는 브라우저 안에서만 읽고, 계산이 끝나면 아무것도 저장하지 않습니다. 내려받는 CSV·Markdown 은 사용자가 직접 저장할 때만 만들어집니다. 표본의 기관·기록물·번호는 모두 가상입니다.": "The pasted table is read inside the browser and nothing is stored when the computation ends. CSV and Markdown files are made only when you save them. Every institution, record and number in the samples is invented.",
"비우기": "Clear",
"사용 안내": "How to use",
"상태검사": "Condition inspection",
"서고": "Room",
"서고별 이번 계획": "This year's plan by room",
"손볼 곳 27 · 기한 지남 12": "27 to fix · 12 overdue",
"숫자에 조건을 붙여": "Numbers with their conditions",
"신호": "signals",
"심각도 필터": "Severity filter",
"어긋난 곳만 모아": "Only what is out of line",
"언제인가": "the next inspection",
"엑셀이나 기록관리시스템에서 내려받은 표를 복사해 붙이면 됩니다. 머리글 이름으로 열을 찾으므로 순서는 달라도 됩니다. 읽는 것은 표의 칸뿐이고, 파일은 열지 않습니다.": "Copy the table you exported from a spreadsheet or the records system. Columns are found by header name, so their order may differ. Only the cells are read; files are never opened.",
"여덟 신호": "Eight signals",
"연도": "Year",
"연도별 점검 대상": "Targets by year",
"열 해의 점검 달력": "The ten-year inspection calendar",
"옛 장부 묶음 · 유형 불명": "Old ledger bundle · unknown type",
"유형": "Type",
"유형 · 등급": "Type · grade",
"이 도구는 법령의 주기를 대신 해석하지 않습니다. 별표가 개정되면 화면의 주기표도 고쳐야 하며, 기관이 정한 장기주기·보존환경 기준은 표에 함께 적어 주세요. 기록물이 3건보다 적으면 점수를 40 이하로 제한합니다.": "This tool does not interpret the rule for you. If the annex is amended, the table on this page must be amended too; record any long cycle or climate standard your institution set in the table. Fewer than three records caps the score at 40.",
"이 도구는 브라우저에서 목록을 계산합니다. JavaScript를 켜 주세요.": "This tool computes the list in your browser. Please turn on JavaScript.",
"이번 계획 대상": "In this plan",
"이번 연도": "This year",
"이번 주에 세 가지": "Three things this week",
"인쇄 · PDF": "Print · PDF",
"장기계획 철 · 등급 없음": "Long-term plan file · no grade",
"적용한 주기": "Cycles applied",
"전송": "sent",
"전체": "All",
"점 만점": "points",
"점검 점수": "Inspection score",
"점수": "Score",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못한 것(실제 상태, 서고 환경, 장이 따로 정한 주기)을 항상 함께 적습니다.": "The score sums eight signals. Apart from the score, the page always states what the tool did not see: actual condition, the storage climate, and any cycle the head of the institution set separately.",
"점수를 가장 많이 잃은 신호부터 정합니다. 확인이 끝나면 그 자리에 무엇을 적을지 함께 남깁니다.": "The signals that lost the most points come first. What to write in that cell is left beside each.",
"정수점검": "Stock check",
"정수점검 2년, 상태검사는 종이기록물·행정박물 1등급 30년·2등급 15년·3등급 10년, 영화필름 2년, 오디오·비디오 3년, 사진·필름 10년, 전자기록물등 보존매체 5년입니다(시행규칙 제31조·별표 14). 생산 후 70년이 경과한 기록물 중 영구기록물관리기관의 장이 정하는 기록물은 같은 주기의 2배 범위에서 따로 정할 수 있어, 표의 ‘장기주기’ 칸에 Y를 적으면 2배로 계산합니다.": "A stock check every two years; condition inspections at 30 years for paper and artefacts of grade 1, 15 for grade 2 and 10 for grade 3; motion-picture film 2, audio and video 3, photo and film 10, electronic records and preservation media 5 (Enforcement Rule art. 31 and Annex 14). For records more than 70 years old that the head of the permanent archives designates, the cycle may be set within twice that period, so a Y in the ‘long cycle’ column doubles it.",
"정수점검·상태검사 일정": "Stock check and condition-inspection schedule",
"정수점검은 2년마다, 상태검사는 매체와 등급마다 다릅니다. 보존목록을 그대로 붙여넣으면 기록물마다 다음 점검 연도를 계산해 이번 연도에 열어야 할 것, 기한이 지난 것, 점검 기록이 없는 것을 가리고, 서고·서가별로 묶어 이번 연도 계획 초안을 만듭니다. 목록은 어디로도 보내지 않습니다.": "A stock check comes every two years; condition inspections differ by medium and grade. Paste the preservation list as it is and Cadence computes the next inspection year for each record, marks what must be opened this year, what is overdue and what has no record at all, then groups the year's plan by room and shelf. The list goes nowhere.",
"주기": "Cycle",
"주기 규칙": "Cycle rules",
"주기는 법령에서": "The cycles come from the rule",
"주요 섹션": "Main sections",
"지남": "Late",
"판정": "Verdict",
"판정 필터": "Verdict filter",
"표 파일 열기": "Open a table file",
"표본 · 2026년 보존목록 16건": "Sample · 2026 preservation list, 16 records",
"표본 · 2026년 보존목록 16건 · 발견 30곳": "Sample · 2026 list, 16 records · 30 to fix",
"표본 — 손볼 곳이 많은 목록": "Sample — a list that needs work",
"표본 — 정리된 목록": "Sample — a tidy list",
"표본 보존목록의 점검 요약": "Inspection summary of the sample list",
"할 일": "To fix",
"합계": "Total",
"확인 필요": "Needs a check",
"회의록 · 종이 1급": "Minutes · paper, grade 1"
};
  var RULES = [];
  var TITLE_EN = "Cadence — when is the next stock check and condition inspection";
  var META_EN = {"description": "Paste a preservation list: Cadence computes the next stock check and condition inspection from the cycles of Enforcement Rule art. 31 and Annex 14, flags overdue items, missing records, unknown media and missing grades, and groups this year's plan by storage room. The list never leaves the browser.", "og:title": "When is the next stock check and condition inspection", "og:description": "Compute the next stock check and condition inspection for every record, flag overdue and missing ones, and group this year's plan by storage room.", "og:image:alt": "Cadence screen — next inspection date per record, a ten-year calendar and a check score", "twitter:title": "Cadence — when is the next inspection", "twitter:description": "A stock check every two years; condition inspections differ by medium and grade. Compute the dates from your preservation list. Inside the browser only."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
