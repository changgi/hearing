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
"01 — 대장": "01 — Register",
"02 — 판정": "02 — Verdict",
"03 — 처분별": "03 — By decision",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"11-05": "11-05",
"11-09": "11-09",
"11-12": "11-12",
"11-18": "11-18",
"12행 · 17열": "12 rows · 17 columns",
"75–90점": "75–90",
"75점 미만": "under 75",
"90점 미만": "under 90",
"90점 이상": "90 and above",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"Hearing — 이 처분": "Hearing — did this decision",
"Hearing — 이 처분, 말할 기회를 줬나": "Hearing — did this decision give them a chance to be heard",
"Hearing 홈": "Hearing home",
"Hearing 화면 — 행정처분 대장의 여덟 신호 판정": "Hearing — eight signals on a decision register",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「행정절차법」 제21조는 의무를 부과하거나 권익을 제한하는 처분을 할 때 처분의 제목·당사자·원인이 되는 사실과 내용·법적 근거·의견제출 방법과 기관·기한을 미리 알리도록 합니다. 같은 조 제3항은 의견제출에 필요한 기간을 10일 이상으로 고려해 정하도록 하고, 제4항은 긴급·자격 증명·의견청취 곤란의 경우에만 통지를 생략할 수 있게 하며, 제6항은 생략했다면 그 사유를 알리도록 합니다. 이 도구는 통지일이 처분일보다 앞서는지, 기한이 10일 이상인지, 기한이 끝나기 전에 처분했는지를 봅니다.": "Article 21 of the Administrative Procedures Act requires notice of the title, the party, the facts and content, the legal basis, and how, where and by when to comment, before a decision that imposes a duty or restricts rights. Article 21(3) requires the period needed for comments to be considered as ten days or more; Article 21(4) allows notice to be skipped only for urgency, proven disqualification, or an impractical hearing; Article 21(6) requires the reason to be given when it is skipped. This tool checks whether notice came before the decision, whether the deadline is ten days or more, and whether the decision came before the deadline passed.",
"가장 낮은 행": "lowest row",
"규칙": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own register",
"높음": "High",
"대상자": "Subject",
"대장": "Register",
"대장 파일 고르기": "Choose a register file",
"대장은 남지 않는다": "The register does not stay",
"막대 하나가 처분 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 처분부터 보면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one decision, and its length is that row's score. Looking at the lowest scores first lifts the whole register fastest. Rows under 90 are marked.",
"만든 사람": "Made by",
"말할 기회를 줬나": "give them a chance to be heard?",
"머리글 예 — 처분번호, 대상자, 처분일, 처분종류, 근거법령, 사전통지일, 의견제출기한, 의견제출, 의견반영, 처분방식, 이유기재, 불복안내, 처분기준, 집행일, 대장등록, 생략사유. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Case no, Subject, Issued on, Type, Basis, Notice on, Opinion due, Opinion, Reflected, Form, Reasons, Remedy notice, Standard, Executed on, Registered, Exemption. Slightly different column names are recognised, and missing columns are skipped.",
"머리글 한 줄과 처분 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 사전통지일·의견제출기한·집행일은 날짜로, 이유기재는 기재·일부·누락·예외, 불복안내는 기재·누락, 처분기준은 공표·미공표·해당없음, 대장등록은 완료·진행·미등록으로 적습니다. 사전통지를 생략했다면 생략사유를 적어 주세요 — 그 행은 통지 신호에서 제외합니다. 대장은 브라우저 안에서만 읽습니다.": "One header line, then one line per decision. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as it is. Put the notice date, comment deadline and execution date as dates; the reasons as stated, partial, missing or exempt; the remedy notice as stated or missing; the standard as published, not published or n/a; and the register as done, in progress or not registered. If notice was skipped, write the reason — that row is left out of the notice signal. The register is read inside the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문서 요건 흠": "paperwork defect",
"문장 복사": "Copy the text",
"문제 유형 필터": "Problem filter",
"미등록": "not entered",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"보고서": "Report",
"보통": "Medium",
"불복 미고지": "no remedy notice",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 대상자 이름 대신 처분번호만 적어도 판정할 수 있습니다. 표본은 모두 가상 기관(한빛시청)의 가상 대장이며, 실제 사람·업소와 관계가 없습니다.": "A pasted register is read inside the browser and nothing is stored when the check ends. The report and CSV are created only when you save them yourself. A case number alone can stand in for a subject name. Every sample is a fictional register of a fictional agency (Hanbit City) and has nothing to do with real people or businesses.",
"비우기": "Clear",
"사용 안내": "How to use",
"사전통지": "Prior notice",
"사전통지 흠": "notice defect",
"사전통지·의견청취·이유·불복 안내를 여덟 신호로. 대장은 전송되지 않습니다.": "Prior notice, hearing, reasons and remedy notice, on eight signals. The register is never sent.",
"생략": "skipped",
"숫자에 조건을 붙여": "Put the conditions under the number",
"심각도 필터": "Severity filter",
"어느 처분부터 다시 볼까": "Which decision to look at first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"의견기한": "Comment due",
"의견청취": "Right to be heard",
"이 대장은 절차를 남겼나": "Did this register leave a record of the procedure?",
"이 도구는 대장에 적힌 글자만 셉니다. 그 처분이 실제로 적법한지, 취소될 것인지, 당사자가 실제로 통지서를 받았는지는 판단하지 않습니다. 기관이 정한 처분 지침과 개별 법령의 특별 절차에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 과태료·징계처럼 다른 법이 절차를 정한 처분은 이 도구의 대상이 아닙니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the register says. It does not judge whether a decision was lawful, whether it would be quashed, or whether the party actually received the notice. An agency's own guidance and a special procedure in an individual law can lead to a different judgement, so a low score means “a person should look again”, not “this is wrong”. Fines and disciplinary actions, whose procedure other laws set, are outside this tool. This page is not an audit or legal advice.",
"이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the register in your browser. Please turn on JavaScript.",
"이 처분,": "Did this decision",
"이 처분, 말할 기회를 줬나": "Did this decision give them a chance to be heard?",
"이번에 고칠 세 가지": "Three things to fix now",
"이유 제시": "Reasons given",
"이유는 문서에, 불복은 기간까지": "Reasons in the document, remedies to the day",
"인쇄 · PDF": "Print · PDF",
"전송": "sent",
"전체": "All",
"절차 점수": "Procedure score",
"점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 처분만 분모로 셉니다. 사전통지와 의견청취는 통지 생략 사유를 적은 처분을 빼고 세고, 이유 제시는 예외(신청 전부 인정·단순반복·긴급)로 적은 처분을 뺍니다. 해당되는 처분 가운데 몇 건이 갖춰졌는지를 봅니다.": "The score is the sum of eight signals. Each signal counts only the decisions it applies to as its denominator: notice and hearing leave out decisions with a recorded exemption, and reasons leave out those marked exempt (application granted in full, simple or minor, urgent). What is measured is how many of those decisions have the step.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요. 이미 내린 처분은 고칠 수 없지만, 같은 자리가 다음 처분에서 되풀이되지 않게 하는 것이 이 목록의 목적입니다.": "Start with the signal that lost the most points. After fixing, put the same register back in and record how the score and the number of flagged rows moved. A decision already made cannot be undone, but this list is how the same gap stops repeating in the next one.",
"정든분식": "Jeongdeun Snacks",
"정상": "clear",
"제23조는 처분의 근거와 이유를 제시하도록 하고(신청 내용을 모두 인정하는 처분·단순반복이나 경미한 처분·긴급한 처분은 예외), 제24조는 문서로 처분하며 그 문서에 처분 행정청과 담당자의 소속·성명·연락처를 적도록 합니다. 제26조는 행정심판·행정소송을 제기할 수 있는지, 절차와 청구기간을 알리도록 합니다. 이의신청은 처분을 받은 날부터 30일(「행정기본법」 제36조), 행정심판·행정소송은 90일(「행정심판법」 제18조·「행정소송법」 제20조)입니다. 이 도구는 이유·방식·불복 안내가 처분서에 남았는지를 봅니다.": "Article 23 requires the basis and reasons to be given (with exceptions for granting an application in full, simple or minor decisions, and urgency). Article 24 requires a written decision, carrying the deciding agency and the officer's unit, name and contact. Article 26 requires telling the person whether review or litigation is available, its procedure and its period: 30 days for a request for review under Article 36 of the Framework Act on Administration, and 90 days for an appeal or suit under Article 18 of the Administrative Appeals Act and Article 20 of the Administrative Litigation Act. This tool checks whether the reasons, the form and the remedy notice remain in the decision letter.",
"주요 섹션": "Main sections",
"지적": "findings",
"지적 16건": "16 findings",
"집행·기록": "Execution & record",
"집행·등록 미비": "not executed",
"처분": "Decision",
"처분 대장 넣기로 바로 가기": "Skip to the decision register",
"처분 수": "decisions",
"처분마다 그 숫자가 나온 조건(처분 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 다시 볼 처분과 자리를 정리할 뿐입니다.": "Every number is written with the conditions it came from — how many decisions, which rule, and on what basis. This report does not evaluate anyone's work; it only lists the decisions and places to look at again.",
"처분마다 한 줄이면 됩니다": "One line per decision is enough",
"처분별": "By decision",
"처분일": "Decided",
"처분일·통지·의견기한": "Decided, notice, comment deadline",
"통지 없이 내린 처분, 기한을 주고도 그 전에 내린 처분, 이유가 빈 처분서를 행마다 짚습니다.": "A decision with no notice, one made before the comment period closed, a letter with empty reasons — caught row by row.",
"통지는 처분 전에, 기한은 10일 이상": "Notice before deciding, ten days to answer",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛시청 식품안전과 2026년 11월 처분 대장": "Sample · Hanbit City food safety division, November 2026 decision register",
"표본 — 절차가 빠진 대장": "Sample — a register missing steps",
"표본 — 절차를 갖춘 대장": "Sample — a register with every step",
"표본 처분": "sample decisions",
"표본 처분 대장 판정 요약": "Sample decision register verdict summary",
"푸른수산": "Blue Fishery",
"한빛분식": "Hanbit Snacks",
"할 일": "To do",
"행 평균": "row average",
"행별 점수": "Score by row",
"행정처분 대장": "Administrative decision register",
"행정처분 대장의 처분마다 사전통지·의견제출 기한(10일)·의견 반영·이유 제시·문서 방식·불복 안내·처분기준 공표·집행과 등록을 여덟 신호로 판정하고, 절차가 빠진 처분을 행 번호로 짚어 줍니다. 대장은 브라우저를 떠나지 않습니다.": "Judge every decision in a register on prior notice, the ten-day comment period, comments reflected, reasons given, written form, remedy notice, published standard, and execution and record in eight signals, and see which decisions skipped a step by row number. The register never leaves the browser.",
"행정처분 대장의 처분마다 사전통지·의견청취·이유 제시·처분 방식·불복 안내·처분기준·집행과 등록을 여덟 신호로 판정하고, 절차가 빠진 처분을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every decision in a register on prior notice, right to be heard, reasons, written form, remedy notice, published standard, and execution and record in eight signals, and points at the decisions that skipped a step. It neither stores nor sends the register anywhere.",
"행정처분 대장의 처분마다 사전통지와 의견제출 기한, 의견 반영, 이유 제시, 처분 방식, 불복 안내, 처분기준 공표, 집행과 등록을 여덟 신호로 판정합니다. 통지 없이 내린 처분, 기한을 주고도 그 전에 내린 처분, 이유가 빈 처분서, 불복 방법을 알리지 않은 처분을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every decision in a register, Hearing judges eight signals: prior notice and the comment deadline, comments reflected, reasons given, written form, remedy notice, published standard, and execution and record. A decision made without notice, one made before the comment period closed, a letter with empty reasons, and a decision that never told the person how to challenge it are listed with row numbers and an order to fix. The register is neither stored nor sent.",
"행정처분 절차 판정": "Decision procedure check",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Hearing — did this decision give them a chance to be heard";
  var META_EN = {"og:locale": "en_US", "og:title": "Did this decision give them a chance to be heard", "og:description": "Prior notice, hearing, reasons, remedy notice, on eight signals. The register is never sent.", "twitter:title": "Hearing — did this decision give them a chance to be heard", "twitter:description": "A decision with no notice, one made before the comment period closed, a letter with empty reasons — caught row by row.", "description": "Judge an administrative decision register on prior notice, the ten-day comment period, comments reflected, reasons given, written form, remedy notice, published standard, and execution and record in eight signals, and see which decisions skipped a step. The register never leaves the browser."};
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
