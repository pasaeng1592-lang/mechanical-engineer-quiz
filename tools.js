/* 국가기술자격 CBT 공용 부가기능: 북마크 · 형광펜 · 시험 타이머 · 계산기를 화면 아래 구석의 "부가기능" 탭에 모은다.
   calc.js가 이 파일을 불러온다. 각 사이트 index.html의 전역(S, Q, CUR_SITE_ID, CUR_KEY, renderQ …)을 그대로 쓴다. */
(function () {
  "use strict";

  if (window.CBTTools) return;

  const CSS = `
#calcBtn { display: none !important; }
#play { padding-bottom: 160px; }
.ct-dock {
  position: fixed; z-index: 40; right: 16px;
  bottom: calc(80px + env(safe-area-inset-bottom, 0px));
  display: flex; flex-direction: column; align-items: flex-end; gap: 8px;
  font-family: var(--font-body); pointer-events: none;
}
.ct-dock > * { pointer-events: auto; }
body.ct-left .ct-dock { right: auto; left: 16px; align-items: flex-start; }
body.ct-left .calc-panel { right: auto; left: 16px; }
.ct-dock [hidden] { display: none !important; }
.ct-fab {
  display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 8px 15px;
  border: 1px solid var(--accent); border-radius: 999px; background: var(--card); color: var(--accent);
  font-size: 14px; font-weight: 700; box-shadow: 0 6px 18px rgba(0, 0, 0, .18);
}
.ct-fab:hover, .ct-fab[aria-expanded="true"] { background: var(--accent); color: var(--card); }
.ct-tray {
  width: 236px; padding: 8px; display: grid; gap: 4px;
  background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .22);
}
.ct-item {
  display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; align-items: center; gap: 8px;
  min-height: 44px; padding: 6px 10px; border: 0; border-radius: 9px; background: none;
  text-align: left; font-size: 14.5px; font-weight: 600; line-height: 1.35;
}
.ct-item:hover { background: var(--accent-soft); }
.ct-item small { font-size: 12px; font-weight: 700; color: var(--muted); font-variant-numeric: tabular-nums; }
.ct-item[aria-pressed="true"] small { color: var(--accent); }
.ct-side { border-top: 1px solid var(--line); border-radius: 0 0 9px 9px; font-weight: 500; font-size: 13px; color: var(--muted); }
.ct-pen {
  display: flex; align-items: center; gap: 5px; padding: 6px 8px;
  background: var(--card); border: 1px solid var(--line); border-radius: 999px; box-shadow: 0 6px 18px rgba(0, 0, 0, .18);
}
.ct-color { width: 32px; height: 32px; padding: 0; border-radius: 50%; border: 1px solid var(--line); background: var(--ct-c); }
.ct-color[aria-pressed="true"] { outline: 2.5px solid var(--ink); outline-offset: 1px; }
.ct-penbtn { min-height: 32px; padding: 2px 9px; border: 1px solid var(--line); border-radius: 999px; background: var(--card); font-size: 12.5px; font-weight: 700; white-space: nowrap; }
.ct-penbtn:hover { border-color: var(--accent); color: var(--accent); }
.ct-penbtn[aria-pressed="true"] { background: var(--ink); color: var(--card); border-color: var(--ink); }

.ct-timer {
  width: 236px; padding: 12px; display: grid; gap: 8px;
  background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .22);
}
.ct-th { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
.ct-tbadge { font-size: 12px; font-weight: 700; color: var(--accent); background: var(--accent-soft); padding: 2px 8px; border-radius: 999px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ct-tclose { min-width: 28px; min-height: 28px; padding: 0 8px; border: 1px solid var(--line); border-radius: 999px; background: none; color: var(--muted); font-size: 12px; font-weight: 600; }
.ct-tclose:hover { border-color: var(--accent); color: var(--accent); }
.ct-tdisp { text-align: center; font-size: 32px; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: 0.03em; line-height: 1.15; padding: 4px 0; }
.ct-tdisp.low, .ct-fab.low { color: #d9480f; border-color: #d9480f; }
.ct-tdisp.done { color: #c92a2a; }
.ct-tmsg { min-height: 16px; text-align: center; font-size: 12px; font-weight: 600; color: var(--muted); }
.ct-tmsg.done { color: #c92a2a; }
.ct-trow { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.ct-tquick { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 4px; }
.ct-tbtn { min-height: 36px; padding: 4px 8px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); font-size: 13px; font-weight: 700; }
.ct-tbtn:hover { border-color: var(--accent); color: var(--accent); }
.ct-tbtn.pri { background: var(--accent); border-color: var(--accent); color: var(--card); }
.ct-tbtn.pri:hover { opacity: .92; color: var(--card); }
.ct-tquick .ct-tbtn { min-height: 30px; padding: 2px 4px; font-size: 11.5px; font-weight: 600; }

:root { --ct-y: rgba(255, 221, 51, .55); --ct-g: rgba(92, 214, 125, .45); --ct-p: rgba(255, 122, 182, .42); --ct-b: rgba(92, 176, 255, .42); }
mark.ct-hl { color: inherit; background: var(--ct-c); border-radius: 2px; padding: 0; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.ct-atom { background: var(--ct-c) !important; box-shadow: 0 0 0 3px var(--ct-c); border-radius: 2px; }
.ct-y { --ct-c: var(--ct-y); } .ct-g { --ct-c: var(--ct-g); } .ct-p { --ct-c: var(--ct-p); } .ct-b { --ct-c: var(--ct-b); }
.ct-live { position: absolute; z-index: 4; pointer-events: none; background: var(--ct-c); border-radius: 2px; }
.ct-live.ct-erase { background: rgba(120, 130, 145, .4); }

body.ct-penning #qcard { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; touch-action: pan-y; }
body.ct-penning #qtext, body.ct-penning #qfig, body.ct-penning #opts li, body.ct-penning #explain .exp { cursor: text; touch-action: pan-y; }
/* 펜을 켠 동안에는 보기 위를 그어도 답이 눌리지 않게 하고, 짧게 누른 것만 답 선택으로 넘긴다 */
body.ct-penning #opts .opt { pointer-events: none; }
body.ct-penning #qcard img { -webkit-user-drag: none; }

.ct-star { margin-left: auto; }
button.chip.ct-star { min-height: 32px; }
.ct-star[aria-pressed="true"] { background: var(--accent-soft); color: var(--accent); border-color: transparent; }
.dot.ct-bm { position: relative; }
.dot.ct-bm::after { content: ""; position: absolute; top: -2px; right: -2px; width: 11px; height: 11px; border-radius: 50%; background: #f0a800; border: 2px solid var(--card); }

.ct-list { list-style: none; margin: 12px 0 0; padding: 0; display: grid; gap: 6px; }
.ct-list li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 6px; align-items: center; border: 1px solid var(--line); border-radius: 10px; background: var(--card); padding-right: 8px; }
.ct-open { min-width: 0; padding: 9px 4px 9px 12px; border: 0; background: none; text-align: left; border-radius: 10px; }
.ct-open:disabled { cursor: default; color: inherit; }
.ct-open b { display: block; font-size: 12.5px; color: var(--accent); }
.ct-open span { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 14.5px; line-height: 1.5; }
.ct-open img { max-height: 1.6em; width: auto; vertical-align: middle; background: #fff; }
.ct-del { min-width: 40px; min-height: 40px; border: 0; border-radius: 8px; background: none; color: var(--muted); }
.ct-del:hover { background: var(--bad-soft); color: var(--bad); }

@media (max-width: 520px) {
  .ct-dock { right: 10px; }
  body.ct-left .ct-dock { left: 10px; }
}
/* 넓은 화면에서는 본문을 가리지 않게 옆 여백에 세로로 세운다 */
@media (min-width: 1000px) and (min-height: 560px) {
  .ct-pen { flex-direction: column; border-radius: 22px; padding: 10px 8px; }
}
/* PC에서 계산기와 펜을 같이 쓸 때 겹치지 않게 계산기가 열린 동안 부가기능 탭을 반대쪽으로 보낸다 */
@media (min-width: 821px) {
  body:has(#calcPanel:not([hidden])) .ct-dock { right: auto; left: 16px; align-items: flex-start; }
  body.ct-left:has(#calcPanel:not([hidden])) .ct-dock { left: auto; right: 16px; align-items: flex-end; }
}
`;

  const $ = id => document.getElementById(id);
  const COLORS = [["y", "노랑"], ["g", "초록"], ["p", "분홍"], ["b", "파랑"]];
  const PREF = "cbt-tools-pref-v1";

  /* ---------- 저장: 여섯 사이트가 같은 주소(origin)를 쓰므로 사이트·종목별로 키를 나눈다 ---------- */
  let memory = {};
  function readJSON(k) {
    try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : memory[k] || null; } catch (e) { return memory[k] || null; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); delete memory[k]; }
    catch (e) { memory[k] = v; }
  }
  const storeKey = () => "cbt-tools-v1-" + CUR_SITE_ID + (typeof CUR_KEY === "string" ? "-" + CUR_KEY : "");
  function load() {
    const d = readJSON(storeKey()) || {};
    return {
      b: d.b && typeof d.b === "object" ? d.b : {},
      h: d.h && typeof d.h === "object" ? d.h : {},
      t: d.t && typeof d.t === "object" ? d.t : null
    };
  }
  /* 다른 탭에서 바꾼 내용을 덮어쓰지 않도록 매번 다시 읽고 고친다 */
  function change(fn) { const d = load(); fn(d); writeJSON(storeKey(), d); }

  const pref = Object.assign({ side: "right", color: "y" }, readJSON(PREF) || {});
  const savePref = () => writeJSON(PREF, pref);

  const playing = () => typeof S !== "undefined" && S && !$("play").hidden;
  const curId = () => (playing() ? S.list[S.i] : null);
  const toHtml = s => (typeof M === "function" ? M(s) : String(s == null ? "" : s));

  /* ---------- 시험 타이머 (종목별 실제 시험 시간 기준) ---------- */
  const SITE_EXAM = {
    safety: { min: 150, name: "산업안전기사" },
    hazmat: { min: 90, name: "위험물산업기사" }
  };
  let timerTickId = 0;

  function examInfo() {
    if (typeof CERT !== "undefined" && CERT && Number(CERT.mockMin) > 0) {
      return { min: Number(CERT.mockMin), name: CERT.name || "" };
    }
    return SITE_EXAM[CUR_SITE_ID] || { min: 60, name: "" };
  }
  const fmtSec = sec => {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };
  function readTimer() {
    const defSec = examInfo().min * 60;
    const raw = load().t;
    if (!raw) return { totalSec: defSec, leftSec: defSec, running: false, endAt: 0 };
    const totalSec = Number(raw.totalSec) > 0 ? Math.round(raw.totalSec) : defSec;
    let leftSec = Number(raw.leftSec) >= 0 ? Math.round(raw.leftSec) : totalSec;
    let running = !!raw.running;
    let endAt = Number(raw.endAt) || 0;
    if (running && endAt > 0) {
      leftSec = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      if (leftSec <= 0) {
        running = false; endAt = 0;
        change(d => { d.t = { totalSec, leftSec: 0, running: false, endAt: 0 }; });
        beepTimer();
      }
    }
    return { totalSec, leftSec, running, endAt };
  }
  function saveTimer(t) {
    change(d => { d.t = { totalSec: t.totalSec, leftSec: t.leftSec, running: !!t.running, endAt: t.endAt || 0 }; });
  }
  function beepTimer() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      [0, 0.22, 0.44].forEach(off => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = 880;
        g.gain.setValueAtTime(0.08, ctx.currentTime + off);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + off + 0.16);
        o.connect(g); g.connect(ctx.destination);
        o.start(ctx.currentTime + off); o.stop(ctx.currentTime + off + 0.17);
      });
    } catch (e) {}
  }
  function ensureTimerInterval(running) {
    if (running && !timerTickId) {
      timerTickId = setInterval(syncTimerUI, 500);
    } else if (!running && timerTickId) {
      clearInterval(timerTickId);
      timerTickId = 0;
    }
  }
  function toggleTimerRun() {
    const t = readTimer();
    if (t.running) {
      saveTimer({ totalSec: t.totalSec, leftSec: t.leftSec, running: false, endAt: 0 });
    } else {
      const base = t.leftSec > 0 ? t.leftSec : t.totalSec;
      saveTimer({ totalSec: t.totalSec, leftSec: base, running: true, endAt: Date.now() + base * 1000 });
    }
    syncTimerUI();
  }
  function resetTimer(min) {
    const info = examInfo();
    const sec = Math.max(60, Math.min(300 * 60, Math.round((min || info.min) * 60)));
    saveTimer({ totalSec: sec, leftSec: sec, running: false, endAt: 0 });
    syncTimerUI();
  }
  function adjustTimer(deltaMin) {
    const t = readTimer();
    const nextLeft = Math.max(60, Math.min(300 * 60, t.leftSec + deltaMin * 60));
    const nextTotal = Math.max(t.totalSec, nextLeft);
    saveTimer({
      totalSec: nextTotal,
      leftSec: nextLeft,
      running: t.running,
      endAt: t.running ? Date.now() + nextLeft * 1000 : 0
    });
    syncTimerUI();
  }
  function setTimerBox(open) {
    if (!$("ctTimerBox")) return;
    $("ctTimerBox").hidden = !open;
    if (open) setTray(false);
    syncTimerUI();
  }
  function syncTimerUI() {
    if (!$("ctTimerBox")) return;
    const info = examInfo();
    const t = readTimer();
    ensureTimerInterval(t.running);

    const low = t.leftSec > 0 && t.leftSec < 600 && (t.running || t.leftSec < t.totalSec);
    const done = t.leftSec === 0;
    $("ctTLabel").textContent = `${info.name ? info.name + " · " : ""}${info.min}분`;
    $("ctTFull").textContent = `실전 ${info.min}분`;
    $("ctTDisp").textContent = fmtSec(t.leftSec);
    $("ctTDisp").classList.toggle("low", low);
    $("ctTDisp").classList.toggle("done", done);
    $("ctTStart").textContent = t.running ? "일시정지" : (done ? "다시 시작" : (t.leftSec < t.totalSec ? "계속" : "시작"));

    const msg = $("ctTMsg");
    msg.classList.toggle("done", done);
    msg.textContent = done ? "시험 시간이 종료되었어요!" : (t.running ? "측정 중…" : (t.leftSec < t.totalSec ? "일시정지됨" : `실전 기준 ${info.min}분`));

    if ($("ctTimerBtn")) {
      const active = t.running || t.leftSec < t.totalSec;
      $("ctTimerBtn").setAttribute("aria-pressed", String(!$("ctTimerBox").hidden || t.running));
      $("ctTimerBtn").querySelector("small").textContent = active ? fmtSec(t.leftSec) : `${info.min}분 · T`;
    }
    const fab = $("ctFab");
    if (fab) {
      const showClockOnFab = $("ctTimerBox").hidden && (t.running || (t.leftSec > 0 && t.leftSec < t.totalSec) || done);
      fab.classList.toggle("low", showClockOnFab && (low || done));
      fab.innerHTML = showClockOnFab
        ? `<span aria-hidden="true">⏱️</span>${fmtSec(t.leftSec)}`
        : `<span aria-hidden="true">🧰</span>부가기능`;
    }
  }

  /* ---------- 북마크 ---------- */
  const marked = id => !!load().b[id];
  const bookmarkIds = () => {
    const b = load().b;
    return Object.keys(b).filter(id => Q[id]).sort((x, y) => b[y] - b[x]);
  };
  function toggleBookmark(id) {
    if (!id) return;
    change(d => { if (d.b[id]) delete d.b[id]; else d.b[id] = Date.now(); });
    syncStar(); markGrid(); syncTray();
  }
  function syncStar() {
    const id = curId(), meta = $("qmeta");
    if (!id || !meta) return;
    let b = $("ctStar");
    if (!b) {
      b = document.createElement("button");
      b.id = "ctStar"; b.type = "button"; b.className = "chip ct-star";
      b.title = "이 문제 북마크 (단축키 B)";
      b.onclick = () => toggleBookmark(curId());
      meta.appendChild(b);
    }
    const on = marked(id);
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "★ 북마크됨" : "☆ 북마크";
  }
  function markGrid() {
    if (!playing()) return;
    const b = load().b;
    for (const dot of document.querySelectorAll("#grid .dot")) dot.classList.toggle("ct-bm", !!b[S.list[+dot.dataset.k]]);
  }
  function renderList() {
    const ids = bookmarkIds(), mock = playing() && S.kind === "mock";
    $("ctListTitle").textContent = `북마크 ${ids.length}문제`;
    $("ctListNote").textContent = mock
      ? "모의고사를 푸는 중에는 목록만 볼 수 있어요. 제출한 뒤에 북마크 문제로 이동하세요."
      : ids.length ? "문제를 누르면 북마크한 문제만 모아서 그 문제부터 풀어요."
      : "아직 북마크한 문제가 없어요. 문제 위쪽의 ☆ 북마크를 누르면 여기에 모여요.";
    $("ctListAll").hidden = mock || !ids.length;
    const ul = $("ctList");
    ul.innerHTML = "";
    ids.forEach((id, k) => {
      const it = Q[id], li = document.createElement("li");
      li.innerHTML = `<button class="ct-open" type="button"${mock ? " disabled" : ""}><b></b><span></span></button><button class="ct-del" type="button">✕</button>`;
      li.querySelector("b").textContent = `${it.rlabel} · ${it.n}번`;
      li.querySelector("span").innerHTML = toHtml(it.q);
      li.querySelector(".ct-open").onclick = () => playBookmarks(k);
      const del = li.querySelector(".ct-del");
      del.setAttribute("aria-label", `${it.rlabel} ${it.n}번 북마크 해제`);
      del.onclick = () => { toggleBookmark(id); renderList(); $("ctListClose").focus(); };
      ul.appendChild(li);
    });
  }
  function playBookmarks(i) {
    const ids = bookmarkIds();
    if (!ids.length) return;
    closeList();
    startSession("practice", "북마크", "북마크한 문제", ids, i);
  }
  function openList() { setTray(false); renderList(); $("ctListModal").hidden = false; $("ctListClose").focus(); }
  function closeList() { $("ctListModal").hidden = true; $("ctFab").focus({ preventScroll: true }); }

  /* ---------- 형광펜 ----------
     칠한 범위는 [부분, 시작, 끝, 색, 글자]로 저장한다. 부분은 q 문제 · f 자료 · o1~o4 보기 · e 해설.
     위치는 글자 단위로 세고 수식(math)과 그림(img)은 한 글자로 친다. 글자가 달라졌으면(문제 수정) 칠하지 않는다. */
  let pen = false, eraser = false, drag = null;

  function parts() {
    const out = [];
    if ($("qtext")) out.push({ key: "q", el: $("qtext"), hit: $("qtext") });
    if ($("qfig") && !$("qfig").hidden) out.push({ key: "f", el: $("qfig"), hit: $("qfig") });
    document.querySelectorAll("#opts .opt").forEach(b => {
      const tx = b.querySelector(".tx");
      if (tx) out.push({ key: "o" + b.dataset.c, el: tx, hit: b, opt: b });
    });
    const ex = document.querySelector("#explain:not([hidden]) .exp");
    if (ex) out.push({ key: "e", el: ex, hit: ex });
    return out;
  }
  function unitsOf(root) {
    const out = [];
    (function walk(node) {
      for (const c of node.childNodes) {
        if (c.nodeType === 3) for (let i = 0; i < c.data.length; i++) out.push({ n: c, i });
        else if (c.nodeType === 1) {
          const t = c.tagName.toLowerCase();
          if (t === "math" || t === "img") out.push({ el: c });
          else if (t !== "svg" && t !== "style") walk(c);
        }
      }
    })(root);
    return out;
  }
  const textOf = (units, a, b) => units.slice(a, b).map(u => (u.el ? "□" : u.n.data[u.i])).join("");

  function clearMarks(root) {
    for (const m of root.querySelectorAll("mark.ct-hl")) {
      const p = m.parentNode;
      m.replaceWith(...m.childNodes);
      p.normalize();
    }
    for (const a of root.querySelectorAll(".ct-atom")) a.classList.remove("ct-atom", "ct-y", "ct-g", "ct-p", "ct-b");
  }
  function paintPart(p, list) {
    clearMarks(p.el);
    const mine = list.filter(h => h[0] === p.key);
    if (!mine.length) return;
    const units = unitsOf(p.el), color = [];
    for (const [, a, b, c, t] of mine) if (textOf(units, a, b) === t) for (let i = a; i < b; i++) color[i] = c;
    /* 뒤에서부터 감싸야 앞쪽 글자 위치가 그대로 남는다 */
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i], c = color[i];
      if (!c) continue;
      if (u.el) { u.el.classList.add("ct-atom", "ct-" + c); continue; }
      let j = i;
      while (j > 0 && units[j - 1].n === u.n && color[j - 1] === c) j--;
      if (u.i + 1 < u.n.data.length) u.n.splitText(u.i + 1);
      const mid = units[j].i ? u.n.splitText(units[j].i) : u.n;
      const m = document.createElement("mark");
      m.className = "ct-hl ct-" + c;
      mid.replaceWith(m);
      m.appendChild(mid);
      i = j;
    }
  }
  function paint() {
    const id = curId();
    if (!id) return;
    const list = load().h[id] || [];
    for (const p of parts()) paintPart(p, list);
  }
  function saveRange(id, p, a, b, c) {
    const units = unitsOf(p.el);
    change(d => {
      const next = [];
      for (const h of d.h[id] || []) {
        if (h[0] !== p.key || h[2] <= a || h[1] >= b) { next.push(h); continue; }
        if (h[1] < a) next.push([h[0], h[1], a, h[3], h[4].slice(0, a - h[1])]);
        if (h[2] > b) next.push([h[0], b, h[2], h[3], h[4].slice(b - h[1])]);
      }
      if (c) next.push([p.key, a, b, c, textOf(units, a, b)]);
      if (next.length) d.h[id] = next; else delete d.h[id];
    });
    paint();
  }
  function clearQuestion() {
    const id = curId();
    if (!id) return;
    change(d => { delete d.h[id]; });
    paint();
  }

  /* 글자마다 화면 위치를 재서 가장 가까운 글자를 찾는다. 버튼(보기) 안에서도, 모든 브라우저에서 똑같이 동작한다. */
  function measure(units) {
    const r = document.createRange(), sx = window.scrollX, sy = window.scrollY;
    return units.map(u => {
      let b;
      if (u.el) b = u.el.getBoundingClientRect();
      else { r.setStart(u.n, u.i); r.setEnd(u.n, u.i + 1); const rs = r.getClientRects(); b = rs[rs.length - 1]; }
      return b && b.width > 0 ? { l: b.left + sx, r: b.right + sx, t: b.top + sy, b: b.bottom + sy } : null;
    });
  }
  function nearest(rects, x, y) {
    let best = -1, score = Infinity;
    rects.forEach((r, i) => {
      if (!r) return;
      const dx = x < r.l ? r.l - x : x > r.r ? x - r.r : 0;
      const dy = y < r.t ? r.t - y : y > r.b ? y - r.b : 0;
      const s = dy * 1000 + dx;
      if (s < score) { score = s; best = i; }
    });
    return best;
  }
  function drawLive() {
    dropLive();
    const a = Math.min(drag.from, drag.to), b = Math.max(drag.from, drag.to), runs = [];
    for (let i = a; i <= b; i++) {
      const r = drag.rects[i], last = runs[runs.length - 1];
      if (!r) continue;
      if (last && Math.abs(last.t - r.t) < 2 && Math.abs(last.b - r.b) < 2 && r.l - last.r < 2 && r.l >= last.l) last.r = Math.max(last.r, r.r);
      else runs.push(Object.assign({}, r));
    }
    const host = document.body.getBoundingClientRect();
    const fixed = getComputedStyle(document.body).position !== "static";
    const ox = fixed ? host.left + window.scrollX : 0, oy = fixed ? host.top + window.scrollY : 0;
    for (const r of runs) {
      const d = document.createElement("div");
      d.className = "ct-live " + (eraser ? "ct-erase" : "ct-" + pref.color);
      d.style.cssText = `left:${r.l - ox}px;top:${r.t - oy}px;width:${r.r - r.l}px;height:${r.b - r.t}px`;
      document.body.appendChild(d);
    }
  }
  function dropLive() { document.querySelectorAll(".ct-live").forEach(x => x.remove()); }
  function endDrag() { drag = null; dropLive(); }

  function bindPen() {
    const card = $("qcard");
    card.addEventListener("pointerdown", e => {
      if (!pen || drag || e.button || !e.isPrimary || !playing()) return;
      if (e.target.closest("button, a")) return;
      const p = parts().find(x => {
        const r = x.hit.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (!p) return;
      const rects = measure(unitsOf(p.el));
      const from = nearest(rects, e.pageX, e.pageY);
      drag = { id: curId(), pid: e.pointerId, p, rects, from, to: from, x: e.clientX, y: e.clientY, moved: false };
      if (e.pointerType === "mouse") e.preventDefault();
    });
    document.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.pid) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      drag.moved = true;
      if (drag.from < 0) return;
      drag.to = nearest(drag.rects, e.pageX, e.pageY);
      drawLive();
    });
    document.addEventListener("pointerup", e => {
      if (!drag || e.pointerId !== drag.pid) return;
      const d = drag;
      endDrag();
      if (!pen || curId() !== d.id || !d.p.el.isConnected) return;
      if (d.moved) {
        if (d.from >= 0) saveRange(d.id, d.p, Math.min(d.from, d.to), Math.max(d.from, d.to) + 1, eraser ? "" : pref.color);
      } else if (eraser) {
        const h = (load().h[d.id] || []).find(x => x[0] === d.p.key && x[1] <= d.from && d.from < x[2]);
        if (h) saveRange(d.id, d.p, h[1], h[2], "");
      } else if (d.p.opt) d.p.opt.click();
    });
    document.addEventListener("pointercancel", e => { if (drag && e.pointerId === drag.pid) endDrag(); });
  }
  function setPen(on) {
    pen = !!on && !!curId();
    if (!pen) { eraser = false; endDrag(); }
    document.body.classList.toggle("ct-penning", pen);
    syncTray();
  }

  /* ---------- 부가기능 탭 ---------- */
  function buildUI() {
    const st = document.createElement("style");
    st.id = "cbt-tools-css";
    st.textContent = CSS;
    document.head.appendChild(st);

    const navIn = document.querySelector(".navbar .in");
    if (navIn) navIn.classList.remove("has-calc");

    const dock = document.createElement("div");
    dock.className = "ct-dock";
    dock.id = "ctDock";
    dock.innerHTML =
      `<div class="ct-tray" id="ctTray" role="group" aria-label="부가기능" hidden>` +
        `<button class="ct-item" id="ctBm" type="button"><span aria-hidden="true">🔖</span><span>이 문제 북마크</span><small></small></button>` +
        `<button class="ct-item" id="ctBmList" type="button"><span aria-hidden="true">📑</span><span>북마크 모아보기</span><small></small></button>` +
        `<button class="ct-item" id="ctPenBtn" type="button"><span aria-hidden="true">🖍️</span><span>형광펜</span><small></small></button>` +
        `<button class="ct-item" id="ctTimerBtn" type="button"><span aria-hidden="true">⏱️</span><span>시험 타이머</span><small></small></button>` +
        `<button class="ct-item" id="ctCalc" type="button"><span aria-hidden="true">🧮</span><span>공학용 계산기</span><small></small></button>` +
        `<button class="ct-item ct-side" id="ctSide" type="button"><span aria-hidden="true">↔</span><span></span></button>` +
      `</div>` +
      `<div class="ct-timer" id="ctTimerBox" role="group" aria-label="시험 타이머" hidden>` +
        `<div class="ct-th"><span class="ct-tbadge" id="ctTLabel"></span><button class="ct-tclose" id="ctTClose" type="button">접기</button></div>` +
        `<div class="ct-tdisp" id="ctTDisp">00:00</div>` +
        `<div class="ct-tmsg" id="ctTMsg"></div>` +
        `<div class="ct-trow"><button class="ct-tbtn pri" id="ctTStart" type="button">시작</button><button class="ct-tbtn" id="ctTReset" type="button">초기화</button></div>` +
        `<div class="ct-tquick"><button class="ct-tbtn" id="ctTFull" type="button"></button><button class="ct-tbtn" id="ctT30" type="button">30분</button><button class="ct-tbtn" id="ctTMinus" type="button">-5분</button><button class="ct-tbtn" id="ctTPlus" type="button">+5분</button></div>` +
      `</div>` +
      `<div class="ct-pen" id="ctPen" role="group" aria-label="형광펜 도구" hidden>` +
        COLORS.map(([k, n]) => `<button class="ct-color ct-${k}" type="button" data-color="${k}" aria-label="${n} 형광펜" title="${n}"></button>`).join("") +
        `<button class="ct-penbtn" id="ctErase" type="button" title="그은 곳만 지우기">지우개</button>` +
        `<button class="ct-penbtn" id="ctClear" type="button" title="이 문제의 형광펜 모두 지우기">모두 지움</button>` +
        `<button class="ct-penbtn" id="ctPenOff" type="button" aria-label="형광펜 끄기">끄기</button>` +
      `</div>` +
      `<button class="ct-fab" id="ctFab" type="button" aria-expanded="false" aria-controls="ctTray"><span aria-hidden="true">🧰</span>부가기능</button>`;
    document.body.appendChild(dock);

    const modal = document.createElement("div");
    modal.className = "modal-bg";
    modal.id = "ctListModal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "ctListTitle");
    modal.innerHTML =
      `<div class="modal"><div class="modal-head"><h3 id="ctListTitle"></h3><button class="modal-close" id="ctListClose" type="button">닫기</button></div>` +
      `<p class="modal-meta" id="ctListNote"></p><button class="btn" id="ctListAll" type="button">북마크한 문제 처음부터 풀기</button><ul class="ct-list" id="ctList"></ul></div>`;
    document.body.appendChild(modal);

    $("ctFab").onclick = () => setTray($("ctTray").hidden);
    $("ctBm").onclick = () => toggleBookmark(curId());
    $("ctBmList").onclick = openList;
    $("ctPenBtn").onclick = () => { setPen(!pen); setTray(false); };
    $("ctTimerBtn").onclick = () => setTimerBox(true);
    $("ctTClose").onclick = () => setTimerBox(false);
    $("ctTStart").onclick = toggleTimerRun;
    $("ctTReset").onclick = () => resetTimer();
    $("ctTFull").onclick = () => resetTimer(examInfo().min);
    $("ctT30").onclick = () => resetTimer(30);
    $("ctTMinus").onclick = () => adjustTimer(-5);
    $("ctTPlus").onclick = () => adjustTimer(5);
    $("ctCalc").onclick = () => { setTray(false); if (window.CBTCalc) window.CBTCalc.toggle(); };
    $("ctSide").onclick = () => { pref.side = pref.side === "left" ? "right" : "left"; savePref(); syncTray(); };
    $("ctErase").onclick = () => { eraser = !eraser; syncTray(); };
    $("ctClear").onclick = clearQuestion;
    $("ctPenOff").onclick = () => setPen(false);
    $("ctPen").addEventListener("click", e => {
      const b = e.target.closest("[data-color]");
      if (b) { pref.color = b.dataset.color; eraser = false; savePref(); syncTray(); }
    });
    $("ctListClose").onclick = closeList;
    $("ctListAll").onclick = () => playBookmarks(0);
    modal.addEventListener("click", e => { if (e.target === modal) closeList(); });
    document.addEventListener("pointerdown", e => { if (!$("ctTray").hidden && !e.target.closest("#ctDock")) setTray(false); });
  }
  function setTray(open) {
    $("ctTray").hidden = !open;
    $("ctFab").setAttribute("aria-expanded", String(open));
    if (open) {
      if ($("ctTimerBox")) $("ctTimerBox").hidden = true;
      syncTray();
    } else $("ctPen").hidden = !pen;
  }
  function syncTray() {
    const id = curId(), open = !$("ctTray").hidden;
    document.body.classList.toggle("ct-left", pref.side === "left");
    const put = (btn, on, label) => { $(btn).setAttribute("aria-pressed", String(on)); $(btn).querySelector("small").textContent = label; };
    $("ctBm").hidden = $("ctPenBtn").hidden = !id;
    if (id) { const on = marked(id); put("ctBm", on, on ? "★ 켜짐" : "B"); put("ctPenBtn", pen, pen ? "켜짐" : "H"); }
    $("ctBmList").querySelector("small").textContent = String(bookmarkIds().length);
    $("ctSide").lastElementChild.textContent = pref.side === "left" ? "오른쪽 아래로 옮기기" : "왼쪽 아래로 옮기기";
    $("ctPen").hidden = !pen || open;
    $("ctErase").setAttribute("aria-pressed", String(eraser));
    for (const b of document.querySelectorAll("#ctPen [data-color]")) b.setAttribute("aria-pressed", String(!eraser && b.dataset.color === pref.color));
    syncTimerUI();
  }

  /* ---------- 기존 화면에 연결 ---------- */
  function after(name, fn) {
    const orig = window[name];
    if (typeof orig !== "function") return;
    window[name] = function () { const r = orig.apply(this, arguments); fn(); return r; };
  }
  function bindKeys() {
    document.addEventListener("keydown", e => {
      if (!$("ctListModal").hidden) {
        /* 목록이 떠 있는 동안 뒤쪽 문제에 단축키가 먹지 않게 한다 */
        if (e.key === "Escape") { closeList(); e.preventDefault(); }
        e.stopPropagation();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      if (($("aiModal") && !$("aiModal").hidden) || ($("printSheet") && !$("printSheet").hidden)) return;
      if (e.key === "Escape") {
        if (!$("ctTray").hidden) { setTray(false); $("ctFab").focus(); }
        else if ($("ctTimerBox") && !$("ctTimerBox").hidden) { setTimerBox(false); $("ctFab").focus(); }
        else if (pen && (!$("calcPanel") || $("calcPanel").hidden)) setPen(false);
        return;
      }
      if (e.code === "KeyT") { setTimerBox($("ctTimerBox").hidden); return; }
      if (!curId()) return;
      if (e.code === "KeyB") toggleBookmark(curId());
      else if (e.code === "KeyH") setPen(!pen);
    }, true);
  }

  function init() {
    if (typeof renderQ !== "function" || typeof CUR_SITE_ID === "undefined" || !$("qcard") || !$("play")) return;
    buildUI();
    bindPen();
    bindKeys();
    after("renderQ", () => { endDrag(); syncStar(); paint(); syncTray(); });
    after("renderGrid", markGrid);
    after("showHome", () => { setPen(false); setTray(false); });
    after("showResult", () => { setPen(false); setTray(false); });
    after("loadCert", () => { syncTray(); syncTimerUI(); });
    if (playing()) { syncStar(); paint(); }
    syncTray();
  }

  window.CBTTools = { openBookmarks: openList, toggleTimer: () => setTimerBox($("ctTimerBox") && $("ctTimerBox").hidden) };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
