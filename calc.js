/* 국가기술자격 CBT 문제풀이 전용 플로팅 공학용 계산기 (순수 Vanilla JS, 외부 의존성 없음) */
(function () {
  "use strict";

  if (window.CBTCalc) return;

  /* 북마크·형광펜·부가기능 탭(tools.js)을 함께 불러온다. 못 불러와도 계산기 버튼은 그대로 남는다. */
  if (document.currentScript) {
    const tools = document.createElement("script");
    tools.src = new URL("tools.js", document.currentScript.src).href;
    document.head.appendChild(tools);
  }

  /* ---------- 스타일 주입 (기존 교과서 테마 라이트/다크 변수 100% 공유) ---------- */
  const CALC_CSS = `
.navbar .in.has-calc { grid-template-columns: 1fr auto auto 1.35fr; }
@media (max-width: 480px) {
  .navbar .in.has-calc { grid-template-columns: .9fr auto auto 1.2fr; gap: 6px; }
  .navbar .in.has-calc .btn { padding-inline: 10px; font-size: 14px; }
}
.calc-panel {
  position: fixed;
  right: 16px;
  bottom: 76px;
  width: 344px;
  max-width: calc(100vw - 20px);
  z-index: 48;
  background: var(--card);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 14px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, .22);
  overflow: hidden;
  user-select: none;
  font-family: var(--font-body);
}
.calc-panel[hidden] { display: none !important; }
.calc-head {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 10px;
  background: var(--paper);
  border-bottom: 1px solid var(--line);
  cursor: move;
  touch-action: none;
}
.calc-title {
  font-family: var(--font-display);
  font-size: 14.5px;
  font-weight: 700;
  margin-right: auto;
  white-space: nowrap;
}
.calc-pill {
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--muted);
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.4;
}
.calc-pill:hover { border-color: var(--accent); color: var(--accent); }
.calc-pill[aria-pressed="true"] {
  background: var(--accent);
  color: var(--card);
  border-color: var(--accent);
}
.calc-x {
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  border-radius: 7px;
  padding: 2px 8px;
  font-size: 13px;
  font-weight: 700;
}
.calc-x:hover { border-color: var(--bad); color: var(--bad); }

.calc-disp {
  padding: 10px 12px 8px;
  background: var(--card);
  border-bottom: 1px solid var(--line);
  text-align: right;
}
.calc-expr {
  min-height: 22px;
  font-family: "JetBrains Mono", "D2Coding", "Consolas", monospace;
  font-size: 13.5px;
  color: var(--muted);
  word-break: break-all;
  line-height: 1.4;
  user-select: text;
}
.calc-res-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  margin-top: 2px;
}
.calc-mem-tag {
  font-size: 11px;
  font-weight: 700;
  color: var(--accent);
  white-space: nowrap;
}
.calc-res {
  font-family: "JetBrains Mono", "D2Coding", "Consolas", monospace;
  font-size: 24px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--ink);
  word-break: break-all;
  line-height: 1.25;
  margin-left: auto;
  user-select: text;
}
.calc-res.err { font-size: 15px; color: var(--bad); }

.calc-subbar {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 10px;
  background: var(--paper);
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}
.calc-subbtn {
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 11.5px;
  font-weight: 600;
}
.calc-subbtn:hover { border-color: var(--accent); color: var(--accent); }
.calc-subbtn[aria-pressed="true"] {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}
.calc-toast {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--good);
  font-weight: 700;
}

.calc-drawer {
  padding: 7px 10px;
  background: var(--paper);
  border-bottom: 1px solid var(--line);
  max-height: 128px;
  overflow-y: auto;
}
.calc-drawer[hidden] { display: none !important; }
.calc-consts {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.calc-const-btn {
  border: 1px solid var(--line);
  background: var(--card);
  color: var(--ink);
  border-radius: 6px;
  padding: 3px 7px;
  font-size: 11.5px;
  font-family: "JetBrains Mono", "Consolas", monospace;
}
.calc-const-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
.calc-hist-list { display: grid; gap: 4px; }
.calc-hist-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 8px;
  width: 100%;
  text-align: left;
  border: 1px solid var(--line);
  background: var(--card);
  border-radius: 6px;
  padding: 4px 8px;
  font-family: "JetBrains Mono", "Consolas", monospace;
  font-size: 12px;
}
.calc-hist-item:hover { border-color: var(--accent); }
.calc-hist-item span { color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.calc-hist-item b { color: var(--accent); white-space: nowrap; }

.calc-keys {
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 5px;
  background: var(--card);
}
.ck {
  border: 1px solid var(--line);
  background: var(--paper);
  color: var(--ink);
  border-radius: 8px;
  min-height: 37px;
  padding: 4px 2px;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.2;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background .1s, border-color .1s;
}
.ck:hover { border-color: var(--accent); }
.ck:active { transform: scale(.97); }
.ck.num { background: var(--card); font-size: 15px; font-weight: 700; }
.ck.op { background: var(--accent-soft); color: var(--accent); border-color: transparent; font-size: 15px; font-weight: 700; }
.ck.fn { font-size: 12.5px; }
.ck.shift[aria-pressed="true"] { background: var(--accent); color: var(--card); border-color: var(--accent); }
.ck.ac { background: var(--bad-soft); color: var(--bad); border-color: transparent; font-weight: 700; }
.ck.eq { background: var(--accent); color: var(--card); border-color: var(--accent); font-size: 16px; font-weight: 700; }

@media (max-width: 520px) {
  .calc-panel {
    left: 8px !important;
    right: 8px !important;
    top: auto !important;
    bottom: 70px !important;
    width: auto;
    max-width: none;
  }
  .calc-head { cursor: default; }
  .ck { min-height: 36px; font-size: 13px; }
}
`;

  /* ---------- 순수 재귀 하강 수식 파서 (안전·정확) ---------- */
  function factorial(n) {
    if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n) {
      throw new Error("팩토리얼은 0 이상의 정수만 가능합니다");
    }
    if (n > 170) throw new Error("값이 너무 큽니다");
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function tokenize(rawExpr) {
    let s = String(rawExpr || "")
      .replace(/\s+/g, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/[−–—]/g, "-")
      .replace(/π/g, "pi")
      .replace(/√/g, "sqrt")
      .replace(/∛/g, "cbrt");

    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if ((ch >= "0" && ch <= "9") || ch === ".") {
        let num = "";
        while (i < s.length && ((s[i] >= "0" && s[i] <= "9") || s[i] === ".")) {
          num += s[i++];
        }
        if (i < s.length && (s[i] === "E" || s[i] === "e")) {
          // 숫자 바로 뒤 E/e 지수표기 확인 (예: 9E9, 2E-6, 1.5e+3)
          let j = i + 1;
          let expPart = s[i];
          if (j < s.length && (s[j] === "+" || s[j] === "-")) expPart += s[j++];
          let digits = "";
          while (j < s.length && s[j] >= "0" && s[j] <= "9") digits += s[j++];
          if (digits.length > 0) {
            num += expPart + digits;
            i = j;
          }
        }
        const val = Number(num);
        if (Number.isNaN(val)) throw new Error("숫자 형식 오류");
        tokens.push({ t: "num", v: val });
        continue;
      }
      if ((ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z")) {
        let id = "";
        while (i < s.length && ((s[i] >= "a" && s[i] <= "z") || (s[i] >= "A" && s[i] <= "Z"))) {
          id += s[i++];
        }
        const low = id.toLowerCase();
        if (low === "pi" || low === "e" || low === "ans") {
          tokens.push({ t: "const", v: low });
        } else {
          tokens.push({ t: "fn", v: low });
        }
        continue;
      }
      if ("+-*/^()%!".includes(ch)) {
        tokens.push({ t: "op", v: ch });
        i++;
        continue;
      }
      throw new Error("알 수 없는 기호: " + ch);
    }

    /* 암묵적 곱셈 삽입 (예: 2pi, 2(3+4), (1+2)(3+4), 2sin(30), 2sqrt(3), 5Ans) */
    const out = [];
    for (let k = 0; k < tokens.length; k++) {
      const cur = tokens[k];
      if (out.length > 0) {
        const prev = out[out.length - 1];
        const prevEndsVal =
          prev.t === "num" ||
          prev.t === "const" ||
          (prev.t === "op" && (prev.v === ")" || prev.v === "!" || prev.v === "%"));
        const curStartsVal =
          cur.t === "num" ||
          cur.t === "const" ||
          cur.t === "fn" ||
          (cur.t === "op" && cur.v === "(");
        if (prevEndsVal && curStartsVal) {
          out.push({ t: "op", v: "*" });
        }
      }
      out.push(cur);
    }
    return out;
  }

  function evaluateExpression(rawExpr, degMode, ansVal) {
    const tokens = tokenize(rawExpr);
    if (!tokens.length) return 0;
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];
    const toRad = x => (degMode ? (x * Math.PI) / 180 : x);
    const fromRad = x => (degMode ? (x * 180) / Math.PI : x);

    function applyFn(name, x) {
      switch (name) {
        case "sin": return Math.sin(toRad(x));
        case "cos": return Math.cos(toRad(x));
        case "tan": {
          if (degMode && Math.abs(((x - 90) % 180 + 180) % 180) < 1e-12) {
            throw new Error("정의역 오류 (tan 90°)");
          }
          return Math.tan(toRad(x));
        }
        case "asin":
          if (x < -1 || x > 1) throw new Error("정의역 오류 (-1~1)");
          return fromRad(Math.asin(x));
        case "acos":
          if (x < -1 || x > 1) throw new Error("정의역 오류 (-1~1)");
          return fromRad(Math.acos(x));
        case "atan": return fromRad(Math.atan(x));
        case "log":
          if (x <= 0) throw new Error("로그 정의역 오류");
          return Math.log10(x);
        case "ln":
          if (x <= 0) throw new Error("로그 정의역 오류");
          return Math.log(x);
        case "sqrt":
          if (x < 0) throw new Error("음수 제곱근 오류");
          return Math.sqrt(x);
        case "cbrt": return Math.cbrt(x);
        case "abs": return Math.abs(x);
        case "exp": return Math.exp(x);
        default: throw new Error("지원하지 않는 함수: " + name);
      }
    }

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        const op = consume().v;
        const right = parseMulDiv();
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parseUnary();
      while (peek() && peek().t === "op" && (peek().v === "*" || peek().v === "/")) {
        const op = consume().v;
        const right = parseUnary();
        if (op === "/") {
          if (right === 0) throw new Error("0으로 나눌 수 없음");
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary() {
      if (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        const op = consume().v;
        const val = parseUnary();
        return op === "-" ? -val : val;
      }
      return parsePower();
    }

    function parsePower() {
      let base = parsePostfix();
      if (peek() && peek().t === "op" && peek().v === "^") {
        consume();
        const exp = parseUnary();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && peek().t === "op" && (peek().v === "!" || peek().v === "%")) {
        const op = consume().v;
        val = op === "!" ? factorial(val) : val / 100;
      }
      return val;
    }

    function parsePrimary() {
      const tk = peek();
      if (!tk) throw new Error("수식 오류");
      if (tk.t === "num") {
        consume();
        return tk.v;
      }
      if (tk.t === "const") {
        consume();
        if (tk.v === "pi") return Math.PI;
        if (tk.v === "e") return Math.E;
        if (tk.v === "ans") return Number.isFinite(ansVal) ? ansVal : 0;
      }
      if (tk.t === "fn") {
        const fname = consume().v;
        let arg;
        if (peek() && peek().t === "op" && peek().v === "(") {
          consume();
          arg = parseAddSub();
          if (peek() && peek().t === "op" && peek().v === ")") consume();
        } else {
          arg = parseUnary();
        }
        return applyFn(fname, arg);
      }
      if (tk.t === "op" && tk.v === "(") {
        consume();
        const val = parseAddSub();
        if (peek() && peek().t === "op" && peek().v === ")") consume();
        return val;
      }
      throw new Error("수식 오류");
    }

    const res = parseAddSub();
    if (pos < tokens.length) throw new Error("수식 오류");
    if (!Number.isFinite(res)) throw new Error("계산 범위 초과");
    return Math.abs(res) < 1e-14 ? 0 : Number(res.toPrecision(12));
  }

  function formatNumber(val, engMode) {
    if (!Number.isFinite(val)) return "오류";
    if (val === 0) return "0";
    if (engMode) {
      const exp = Math.floor(Math.log10(Math.abs(val)));
      const engExp = Math.floor(exp / 3) * 3;
      const mant = Number((val / Math.pow(10, engExp)).toPrecision(8));
      return engExp === 0 ? String(mant) : `${mant}×10^${engExp}`;
    }
    if (Math.abs(val) >= 1e11 || (Math.abs(val) > 0 && Math.abs(val) < 1e-6)) {
      return val.toExponential(6).replace(/\.?0+e/, "e");
    }
    return String(Number(val.toPrecision(12)));
  }

  /* ---------- UI 생성 및 상태 관리 ---------- */
  const CONSTS = [
    { label: "g=9.8", ins: "9.8" },
    { label: "√2", ins: "√(2)" },
    { label: "√3", ins: "√(3)" },
    { label: "R=8.314", ins: "8.314" },
    { label: "273.15", ins: "273.15" },
    { label: "k=9e9", ins: "9E9" },
    { label: "μ₀=4πe-7", ins: "(4π×1E-7)" },
    { label: "ε₀=8.854e-12", ins: "8.854E-12" }
  ];

  let expr = "";
  let lastAns = 0;
  let memVal = 0;
  let hasMem = false;
  let degMode = true;
  let shiftMode = false;
  let engMode = false;
  let justEvaluated = false;
  let history = [];
  let drawerMode = ""; // "", "const", "hist"

  function initUI() {
    if (!document.getElementById("cbt-calc-css")) {
      const st = document.createElement("style");
      st.id = "cbt-calc-css";
      st.textContent = CALC_CSS;
      document.head.appendChild(st);
    }

    const panel = document.createElement("section");
    panel.id = "calcPanel";
    panel.className = "calc-panel";
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "공학용 계산기");
    panel.innerHTML =
      `<div class="calc-head" id="calcDrag">` +
        `<span class="calc-title">🧮 공학용 계산기</span>` +
        `<button class="calc-pill" id="calcDeg" type="button" aria-pressed="true" title="각도 단위 전환 (DEG/RAD)">DEG</button>` +
        `<button class="calc-pill" id="calcEng" type="button" aria-pressed="false" title="공학 지수 표기 전환">ENG</button>` +
        `<button class="calc-x" id="calcClose" type="button" aria-label="계산기 닫기">✕</button>` +
      `</div>` +
      `<div class="calc-disp">` +
        `<div class="calc-expr" id="calcExpr">&nbsp;</div>` +
        `<div class="calc-res-row"><span class="calc-mem-tag" id="calcMemTag"></span><div class="calc-res" id="calcRes">0</div></div>` +
      `</div>` +
      `<div class="calc-subbar">` +
        `<button class="calc-subbtn" id="calcConstBtn" type="button" aria-pressed="false">상수</button>` +
        `<button class="calc-subbtn" id="calcHistBtn" type="button" aria-pressed="false">기록</button>` +
        `<button class="calc-subbtn" data-ck="mplus" type="button" title="현재 값을 메모리에 더하기">M+</button>` +
        `<button class="calc-subbtn" data-ck="mr" type="button" title="메모리 값 불러오기">MR</button>` +
        `<button class="calc-subbtn" data-ck="mc" type="button" title="메모리 초기화">MC</button>` +
        `<button class="calc-subbtn" id="calcCopyBtn" type="button">복사</button>` +
        `<span class="calc-toast" id="calcToast" aria-live="polite"></span>` +
      `</div>` +
      `<div class="calc-drawer" id="calcDrawer" hidden></div>` +
      `<div class="calc-keys" id="calcKeys"></div>`;
    document.body.appendChild(panel);

    const navIn = document.querySelector(".navbar .in");
    if (navIn) navIn.classList.add("has-calc");

    renderKeys();
    syncDisplay();
    bindEvents();
    bindDrag();
  }

  function renderKeys() {
    const s = shiftMode;
    const keys = [
      { l: "2nd", k: "shift", cls: "fn shift", pressed: s },
      { l: s ? "asin" : "sin", k: s ? "ins:asin(" : "ins:sin(", cls: "fn" },
      { l: s ? "acos" : "cos", k: s ? "ins:acos(" : "ins:cos(", cls: "fn" },
      { l: s ? "atan" : "tan", k: s ? "ins:atan(" : "ins:tan(", cls: "fn" },
      { l: s ? "10ˣ" : "log", k: s ? "ins:10^(" : "ins:log(", cls: "fn" },

      { l: s ? "eˣ" : "ln", k: s ? "ins:exp(" : "ins:ln(", cls: "fn" },
      { l: s ? "x³" : "x²", k: s ? "ins:^3" : "ins:^2", cls: "fn" },
      { l: "xʸ", k: "ins:^", cls: "fn" },
      { l: s ? "∛" : "√", k: s ? "ins:∛(" : "ins:√(", cls: "fn" },
      { l: s ? "|x|" : "1/x", k: s ? "ins:abs(" : "inv", cls: "fn" },

      { l: "(", k: "ins:(", cls: "fn" },
      { l: ")", k: "ins:)", cls: "fn" },
      { l: "π", k: "ins:π", cls: "fn" },
      { l: s ? "e" : "×10ˣ", k: s ? "ins:e" : "ins:E", cls: "fn" },
      { l: s ? "n!" : "%", k: s ? "ins:!" : "ins:%", cls: "fn" },

      { l: "7", k: "ins:7", cls: "num" },
      { l: "8", k: "ins:8", cls: "num" },
      { l: "9", k: "ins:9", cls: "num" },
      { l: "⌫", k: "bs", cls: "ac" },
      { l: "AC", k: "ac", cls: "ac" },

      { l: "4", k: "ins:4", cls: "num" },
      { l: "5", k: "ins:5", cls: "num" },
      { l: "6", k: "ins:6", cls: "num" },
      { l: "×", k: "ins:×", cls: "op" },
      { l: "÷", k: "ins:÷", cls: "op" },

      { l: "1", k: "ins:1", cls: "num" },
      { l: "2", k: "ins:2", cls: "num" },
      { l: "3", k: "ins:3", cls: "num" },
      { l: "+", k: "ins:+", cls: "op" },
      { l: "−", k: "ins:-", cls: "op" },

      { l: "0", k: "ins:0", cls: "num" },
      { l: ".", k: "ins:.", cls: "num" },
      { l: "±", k: "neg", cls: "fn" },
      { l: "Ans", k: "ins:Ans", cls: "fn" },
      { l: "=", k: "eq", cls: "eq" }
    ];
    const box = document.getElementById("calcKeys");
    box.innerHTML = keys
      .map(
        it =>
          `<button class="ck ${it.cls}" type="button" data-ck="${it.k}"${
            it.pressed !== undefined ? ` aria-pressed="${it.pressed}"` : ""
          }>${it.l}</button>`
      )
      .join("");
  }

  function renderDrawer() {
    const dr = document.getElementById("calcDrawer");
    const cb = document.getElementById("calcConstBtn");
    const hb = document.getElementById("calcHistBtn");
    cb.setAttribute("aria-pressed", String(drawerMode === "const"));
    hb.setAttribute("aria-pressed", String(drawerMode === "hist"));
    if (!drawerMode) {
      dr.hidden = true;
      dr.innerHTML = "";
      return;
    }
    dr.hidden = false;
    if (drawerMode === "const") {
      dr.innerHTML =
        `<div class="calc-consts">` +
        CONSTS.map(c => `<button class="calc-const-btn" type="button" data-ck="ins:${c.ins}">${c.label}</button>`).join("") +
        `</div>`;
    } else {
      if (!history.length) {
        dr.innerHTML = `<div style="font-size:12px;color:var(--muted);text-align:center;padding:6px 0">아직 계산 기록이 없어요.</div>`;
      } else {
        dr.innerHTML =
          `<div class="calc-hist-list">` +
          history
            .map(
              (h, idx) =>
                `<button class="calc-hist-item" type="button" data-chist="${idx}"><span>${h.expr}</span><b>= ${h.text}</b></button>`
            )
            .join("") +
          `</div>`;
      }
    }
  }

  function syncDisplay(errMsg) {
    const exEl = document.getElementById("calcExpr");
    const resEl = document.getElementById("calcRes");
    const memEl = document.getElementById("calcMemTag");
    exEl.textContent = expr || "\u00a0";
    memEl.textContent = hasMem ? `M=${formatNumber(memVal, false)}` : "";
    if (errMsg) {
      resEl.className = "calc-res err";
      resEl.textContent = errMsg;
      return;
    }
    resEl.className = "calc-res";
    if (!expr || justEvaluated) {
      resEl.textContent = formatNumber(lastAns, engMode);
      return;
    }
    try {
      const val = evaluateExpression(expr, degMode, lastAns);
      resEl.textContent = formatNumber(val, engMode);
    } catch (e) {
      resEl.textContent = "…";
    }
  }

  function showToast(msg) {
    const el = document.getElementById("calcToast");
    if (!el) return;
    el.textContent = msg;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ""; }, 1600);
  }

  function handleAction(act) {
    if (act === "shift") {
      shiftMode = !shiftMode;
      renderKeys();
      return;
    }
    if (act === "ac") {
      expr = "";
      justEvaluated = false;
      syncDisplay();
      return;
    }
    if (act === "bs") {
      if (justEvaluated) {
        expr = "";
        justEvaluated = false;
      } else if (expr.endsWith("Ans")) {
        expr = expr.slice(0, -3);
      } else {
        expr = expr.slice(0, -1);
      }
      syncDisplay();
      return;
    }
    if (act === "neg") {
      if (!expr && lastAns) {
        expr = String(-lastAns);
      } else if (expr.startsWith("-(") && expr.endsWith(")")) {
        expr = expr.slice(2, -1);
      } else if (expr.startsWith("-")) {
        expr = expr.slice(1);
      } else if (expr) {
        expr = "-(" + expr + ")";
      } else {
        expr = "-";
      }
      justEvaluated = false;
      syncDisplay();
      return;
    }
    if (act === "inv") {
      if (expr) expr = "1÷(" + expr + ")";
      else expr = "1÷(";
      justEvaluated = false;
      syncDisplay();
      return;
    }
    if (act === "mplus") {
      let v = lastAns;
      if (expr) {
        try { v = evaluateExpression(expr, degMode, lastAns); } catch (e) {}
      }
      memVal += v;
      hasMem = true;
      showToast("M+ 저장");
      syncDisplay();
      return;
    }
    if (act === "mr") {
      if (!hasMem) { showToast("메모리 비어있음"); return; }
      if (justEvaluated) { expr = ""; justEvaluated = false; }
      expr += formatNumber(memVal, false);
      syncDisplay();
      return;
    }
    if (act === "mc") {
      memVal = 0;
      hasMem = false;
      showToast("메모리 초기화");
      syncDisplay();
      return;
    }
    if (act === "eq") {
      if (!expr) return;
      try {
        // 닫히지 않은 괄호 자동 보정
        const openCnt = (expr.match(/\(/g) || []).length;
        const closeCnt = (expr.match(/\)/g) || []).length;
        const balanced = openCnt > closeCnt ? expr + ")".repeat(openCnt - closeCnt) : expr;
        const val = evaluateExpression(balanced, degMode, lastAns);
        lastAns = val;
        const txt = formatNumber(val, engMode);
        history.unshift({ expr: balanced, val, text: txt });
        history = history.slice(0, 12);
        expr = balanced;
        justEvaluated = true;
        syncDisplay();
        if (drawerMode === "hist") renderDrawer();
      } catch (e) {
        syncDisplay(e.message || "수식 오류");
      }
      return;
    }
    if (act.startsWith("ins:")) {
      const ins = act.slice(4);
      const isOperator = /^[+\-×÷^%!]$/.test(ins) || ins === "^2" || ins === "^3";
      if (justEvaluated) {
        expr = isOperator ? "Ans" + ins : ins;
        justEvaluated = false;
      } else {
        expr += ins;
      }
      if (shiftMode) {
        shiftMode = false;
        renderKeys();
      }
      syncDisplay();
    }
  }

  function openPanel() {
    const p = document.getElementById("calcPanel");
    if (!p) return;
    p.hidden = false;
    const btn = document.getElementById("calcBtn");
    if (btn) btn.setAttribute("aria-expanded", "true");
  }

  function closePanel() {
    const p = document.getElementById("calcPanel");
    if (!p || p.hidden) return;
    p.hidden = true;
    const btn = document.getElementById("calcBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function togglePanel() {
    const p = document.getElementById("calcPanel");
    if (!p) return;
    if (p.hidden) openPanel();
    else closePanel();
  }

  function bindEvents() {
    const panel = document.getElementById("calcPanel");
    panel.addEventListener("click", e => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.dataset.ck) {
        handleAction(btn.dataset.ck);
        return;
      }
      if (btn.dataset.chist != null) {
        const item = history[+btn.dataset.chist];
        if (item) {
          expr = String(item.val);
          justEvaluated = false;
          syncDisplay();
        }
      }
    });

    document.getElementById("calcClose").onclick = closePanel;
    document.getElementById("calcDeg").onclick = () => {
      degMode = !degMode;
      const b = document.getElementById("calcDeg");
      b.textContent = degMode ? "DEG" : "RAD";
      b.setAttribute("aria-pressed", String(degMode));
      syncDisplay();
    };
    document.getElementById("calcEng").onclick = () => {
      engMode = !engMode;
      document.getElementById("calcEng").setAttribute("aria-pressed", String(engMode));
      syncDisplay();
    };
    document.getElementById("calcConstBtn").onclick = () => {
      drawerMode = drawerMode === "const" ? "" : "const";
      renderDrawer();
    };
    document.getElementById("calcHistBtn").onclick = () => {
      drawerMode = drawerMode === "hist" ? "" : "hist";
      renderDrawer();
    };
    document.getElementById("calcCopyBtn").onclick = async () => {
      const txt = document.getElementById("calcRes").textContent;
      try {
        await navigator.clipboard.writeText(txt);
        showToast("복사 완료!");
      } catch (e) {
        showToast("복사 실패");
      }
    };

    const calcBtn = document.getElementById("calcBtn");
    if (calcBtn) calcBtn.onclick = togglePanel;

    /* 계산기가 열려 있을 때 PC 키보드 직접 입력 (문제풀이 1~4 단축키와 충돌 차단) */
    document.addEventListener(
      "keydown",
      e => {
        const p = document.getElementById("calcPanel");
        if (!p || p.hidden) return;
        const aiM = document.getElementById("aiModal");
        if (aiM && !aiM.hidden) return;
        if (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const k = e.key;
        if (k === "Escape") {
          closePanel();
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (/^[0-9.()^%!]$/.test(k)) {
          handleAction("ins:" + k);
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "+") {
          handleAction("ins:+");
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "-") {
          handleAction("ins:-");
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "*") {
          handleAction("ins:×");
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "/") {
          handleAction("ins:÷");
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "Enter" || k === "=") {
          handleAction("eq");
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "Backspace") {
          handleAction("bs");
          e.preventDefault();
          e.stopPropagation();
        } else if (k === "Delete") {
          handleAction("ac");
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );
  }

  /* PC 화면에서 헤더 드래그로 자유 이동 */
  function bindDrag() {
    const panel = document.getElementById("calcPanel");
    const head = document.getElementById("calcDrag");
    let dragging = false, startX = 0, startY = 0, initLeft = 0, initTop = 0;

    head.addEventListener("pointerdown", e => {
      if (window.innerWidth <= 520 || e.target.closest("button")) return;
      dragging = true;
      const rect = panel.getBoundingClientRect();
      panel.style.left = rect.left + "px";
      panel.style.top = rect.top + "px";
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      startX = e.clientX;
      startY = e.clientY;
      initLeft = rect.left;
      initTop = rect.top;
      head.setPointerCapture(e.pointerId);
    });
    head.addEventListener("pointermove", e => {
      if (!dragging) return;
      const nx = Math.max(8, Math.min(window.innerWidth - panel.offsetWidth - 8, initLeft + (e.clientX - startX)));
      const ny = Math.max(8, Math.min(window.innerHeight - panel.offsetHeight - 8, initTop + (e.clientY - startY)));
      panel.style.left = nx + "px";
      panel.style.top = ny + "px";
    });
    head.addEventListener("pointerup", () => { dragging = false; });
    head.addEventListener("pointercancel", () => { dragging = false; });
  }

  window.CBTCalc = {
    open: openPanel,
    close: closePanel,
    toggle: togglePanel,
    eval: evaluateExpression
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUI);
  } else {
    initUI();
  }
})();
