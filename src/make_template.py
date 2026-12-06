"""Derive the 일반기계기사 page template from the 산업안전기사 기출 풀기 page.

Keeps its look, storage and play/mock logic; swaps the exam-specific parts and adds
math rendering (TeX between $...$ in the data, rendered at view time by an inlined temml).
Writes src/template.html with two placeholders: /*__TEMML__*/ and /*__ROUNDS__*/.
"""
import re, pathlib

ROOT = pathlib.Path(__file__).parent
src = (ROOT / "ref/safety.html").read_text(encoding="utf-8")

i = src.find("<script", 21000)
head = src[:i]
script = src[src.find(">", i) + 1: src.rfind("</script>")]
logic = script[script.find("/* ---------- static data ---------- */"):]


def rep(text, old, new, count=1):
    n = text.count(old)
    assert n == count, f"expected {count} of {old[:60]!r}, found {n}"
    return text.replace(old, new)


# ---------- head / markup ----------
head = rep(head, "<title>산업안전기사 기출 풀기</title>", "<title>일반기계기사 기출 풀기</title>")
head = rep(head, '<button class="brand" id="brand" type="button">산업안전기사<span class="brand-sub"> 기출 풀기</span></button>',
           '<button class="brand" id="brand" type="button">일반기계기사<span class="brand-sub"> 기출 풀기</span></button>')
head = rep(head, '<p class="crumb">산업안전기사 필기 · 2027 출제기준</p>',
           '<p class="crumb">일반기계기사 필기 · 공개 기출</p>')
goal_old = head[head.find('  <div class="goal">'):head.find('  <div class="resume" id="resume" hidden>')]
goal_new = """  <div class="goal">
    <b>필기 시험 구성</b>
    <ul>
      <li>5과목 · 100문항 · 150분, 과목마다 20문항 (CBT)</li>
      <li>과목마다 40점 미만이면 과락, 평균 60점 이상이면 합격</li>
      <li>4과목은 기계재료 10 + 유압기기 10, 5과목은 기계동력학 10 + 기계제작법 10문항</li>
    </ul>
  </div>
"""
head = rep(head, goal_old, goal_new)

math_css = """
/* math: TeX in the data is rendered to MathML by the inlined temml (Temml-Local.css, trimmed) */
math { font-family: "Cambria Math", "STIX Two Math", "STIXTwoMath-Regular", "NotoSansMath-Regular", math; font-style: normal; font-weight: normal; line-height: normal; font-size-adjust: none; text-indent: 0; text-transform: none; letter-spacing: normal; word-wrap: normal; direction: ltr; font-feature-settings: "dtls" off; font-size: 1.12em; }
math * { border-color: currentColor; }
math.tml-display { display: block; width: 100%; }
mfrac > :nth-child(2), msqrt, mover > :first-child { math-shift: compact; }
.tex { font-family: var(--font-body); color: var(--muted); }
.qtext math, .opt math { font-size: 1.15em; }
.opt .tx math { vertical-align: middle; }
.verdict math, .review math { font-size: 1.08em; }
.calc { display: block; margin: 4px 0 0; padding-left: 10px; border-left: 2px solid var(--line); }
.fig .lab { font-size: 13px; }
.fig .ln.thin, svg[role="img"] .ln.thin { stroke-width: 1; }
.fig .ln.bold, svg[role="img"] .ln.bold { stroke-width: 2.4; }
.fig .gray, svg[role="img"] .gray { fill: var(--line); stroke: currentColor; stroke-width: 1.2; }
.fig .tx, svg[role="img"] .tx { stroke: none; }
.figbox math { font-size: 1.05em; }
"""
head = rep(head, "@media (max-width: 480px) {", math_css + "\n@media (max-width: 480px) {")

# ---------- logic ----------
logic = rep(logic, """const SUBJ = {
  1: { name: "산업재해 예방 및 안전보건교육", short: "1과목 재료예방·교육" },""".replace("재료예방", "재해예방"), """const SUBJ = {
  1: { name: "재료역학", short: "1과목 재료역학" },""")
logic = rep(logic, """  2: { name: "인간공학 및 위험성 평가·관리", short: "2과목 인간공학" },
  3: { name: "기계·기구 및 설비 안전관리", short: "3과목 기계" },
  4: { name: "전기 및 화학설비 안전관리", short: "4과목 전기·화학" },
  5: { name: "건설공사 안전관리", short: "5과목 건설" }
};""", """  2: { name: "기계열역학", short: "2과목 열역학" },
  3: { name: "기계유체역학", short: "3과목 유체역학" },
  4: { name: "기계재료 및 유압기기", short: "4과목 재료·유압" },
  5: { name: "기계제작법 및 기계동력학", short: "5과목 제작법·동력학" }
};
const PART = { m: "기계재료", h: "유압기기", d: "기계동력학", p: "기계제작법" };""")
logic = rep(logic, """const subjOf = n => n <= 20 ? 1 : n <= 40 ? 2 : n <= 60 ? 3 : n <= 100 ? 4 : 5;
const partOf = n => n > 60 && n <= 80 ? "e" : n > 80 && n <= 100 ? "c" : "";""",
"""const subjOf = n => n <= 20 ? 1 : n <= 40 ? 2 : n <= 60 ? 3 : n <= 80 ? 4 : 5;
// order inside 4과목 / 5과목 can differ by round: R.p4 "mh" (기계재료 first) or "hm", R.p5 "dp" (동력학 first) or "pd"
const partOf = (n, R) => {
  if (n > 60 && n <= 80) { const o = R.p4 || "mh"; return n <= 70 ? o[0] : o[1]; }
  if (n > 80 && n <= 100) { const o = R.p5 || "dp"; return n <= 90 ? o[0] : o[1]; }
  return "";
};""")
logic = rep(logic, "const it = Object.assign({}, x, { id, rid: R.id, rlabel: R.label, s: subjOf(x.n), p: partOf(x.n) });",
            "const it = Object.assign({}, x, { id, rid: R.id, rlabel: R.label, s: subjOf(x.n), p: x.p || partOf(x.n, R) });")
logic = rep(logic, """const chipFor = it => it.s === 4 ? (it.p === "e" ? "4과목 · 전기" : "4과목 · 화학") : SUBJ[it.s].short;""",
            """const chipFor = it => it.p ? `${it.s}과목 · ${PART[it.p]}` : SUBJ[it.s].short;

/* ---------- math ---------- */
// data strings carry TeX between $...$; render to MathML once and cache. Without temml the TeX shows as text.
const MC = new Map();
const esc = s => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function M(s) {
  if (s == null) return "";
  s = String(s);
  if (s.indexOf("$") < 0) return s;
  let out = MC.get(s);
  if (out != null) return out;
  out = s.replace(/\\$([^$]+)\\$/g, (_, tex) => {
    try { if (window.temml) return temml.renderToString("\\\\displaystyle " + tex, { throwOnError: false }); } catch (e) {}
    return `<span class="tex">${esc(tex)}</span>`;
  });
  if (window.temml) MC.set(s, out);
  return out;
}""")
logic = rep(logic, 'const LS = { h: "sanan-quiz-h-v1", m: "sanan-quiz-mock-v1", s: "sanan-quiz-session-v1", t: "sanan-quiz-tab-v1" };',
            'const LS = { h: "ilgi-quiz-h-v1", m: "ilgi-quiz-mock-v1", s: "ilgi-quiz-session-v1", t: "ilgi-quiz-tab-v1" };')
logic = rep(logic, 'try { localStorage.setItem("sanan-quiz-probe", "1"); localStorage.removeItem("sanan-quiz-probe"); lsOK = true; } catch (e) {}',
            'try { localStorage.setItem("ilgi-quiz-probe", "1"); localStorage.removeItem("ilgi-quiz-probe"); lsOK = true; } catch (e) {}')
logic = rep(logic, 'const bySubj = (ids, s, p) => ids.filter(id => Q[id].s === s && (!p || Q[id].p === p));',
            'const bySubj = (ids, s, p) => ids.filter(id => Q[id].s === s && (!p || Q[id].p === p));\nconst SPLIT = { 4: ["m", "h"], 5: ["d", "p"] };')

# home texts
logic = rep(logic, """  els("tab-mock").innerHTML = `모의고사<small>100문항</small>`;""", """  els("tab-mock").innerHTML = `모의고사<small>100문항</small>`;""")
logic = rep(logic, """  let h = `<p class="pane-note">번호는 원래 시험(6과목 120문항) 번호예요. 옛 61~80번(전기)과 81~100번(화학)이 2027년 4과목, 101~120번이 5과목이에요.</p>`;""",
            """  let h = `<p class="pane-note">번호는 원래 시험 번호예요. 1~20 재료역학 · 21~40 열역학 · 41~60 유체역학 · 61~80 기계재료·유압기기 · 81~100 동력학·제작법.</p>`;
  if (!ROUNDS.length) h += `<div class="empty">아직 넣은 회차가 없어요.</div>`;""")
logic = rep(logic, """    const extra = s === 4 ? ` (전기 ${bySubj(ALL, 4, "e").length} · 화학 ${bySubj(ALL, 4, "c").length})` : "";""",
            """    const extra = SPLIT[s] ? ` (${SPLIT[s].map(p => `${PART[p]} ${bySubj(ALL, s, p).length}`).join(" · ")})` : "";""")
logic = rep(logic, """  h = `<div class="card" style="margin-top:12px"><h3>2027 모의고사</h3><p class="s">100문항 · 150분 · 과목당 20문항</p>` +
    `<p>넣은 회차에서 과목마다 20문항(4과목은 전기 10 + 화학 10)을 무작위로 뽑아요. 출제 제외 문제는 빼요. 끝까지 풀고 제출하면 과목별 점수와 과락을 보여 줘요.</p>` +""",
            """  h = `<div class="card" style="margin-top:12px"><h3>실전 모의고사</h3><p class="s">100문항 · 150분 · 과목당 20문항</p>` +
    `<p>넣은 회차에서 과목마다 20문항(4과목은 기계재료 10 + 유압기기 10, 5과목은 동력학 10 + 제작법 10)을 무작위로 뽑아요. 출제 제외 문제는 빼요. 끝까지 풀고 제출하면 과목별 점수와 과락을 보여 줘요.</p>` +""")
logic = rep(logic, """  els("foot").innerHTML = `<span>넣은 회차 ${ROUNDS.length}개 · ${ROUNDS[0].label} ~ ${ROUNDS[ROUNDS.length - 1].label}</span>` +
    `<span>문제는 외우기 좋게 바꿔 썼고, 법이 바뀐 문제는 지금 기준으로 고치고 표시를 달았어요. 그림은 원본을 보고 다시 그렸고, 로고·사진처럼 다시 그릴 수 없는 그림 문제만 뺐어요.</span>`;""",
            """  els("foot").innerHTML = (ROUNDS.length ? `<span>넣은 회차 ${ROUNDS.length}개 · ${ROUNDS[0].label} ~ ${ROUNDS[ROUNDS.length - 1].label}</span>` : "") +
    `<span>문제는 수치와 보기를 그대로 두고 문장만 다듬었고, 해설은 새로 썼어요. 그림은 원본을 보고 다시 그렸어요. 정답이 논란이 된 문제는 표시를 달았어요.</span>`;""")
logic = rep(logic, """function mockPoolSizes() {
  const ok = ALL.filter(id => !Q[id].out);
  return [1, 2, 3].map(s => `${s}과목 ${fmt(bySubj(ok, s).length)}`).join(" · ") +
    ` · 4과목 전기 ${fmt(bySubj(ok, 4, "e").length)}·화학 ${fmt(bySubj(ok, 4, "c").length)} · 5과목 ${fmt(bySubj(ok, 5).length)}`;
}""", """function mockPoolSizes() {
  const ok = ALL.filter(id => !Q[id].out);
  return [1, 2, 3, 4, 5].map(s => SPLIT[s] ? `${s}과목 ${SPLIT[s].map(p => `${PART[p]} ${fmt(bySubj(ok, s, p).length)}`).join("·")}` : `${s}과목 ${fmt(bySubj(ok, s).length)}`).join(" · ");
}""")
logic = rep(logic, """  else if (go === "mock") startSession("mock", "모의고사 · 100문항 150분", "2027 모의고사", buildMock());""",
            """  else if (go === "mock") startSession("mock", "모의고사 · 100문항 150분", "실전 모의고사", buildMock());""")
logic = rep(logic, """    if (s === 4) {
      const e = shuffle(bySubj(ok, 4, "e")), c = shuffle(bySubj(ok, 4, "c"));""",
            """    if (SPLIT[s]) {
      const e = shuffle(bySubj(ok, s, SPLIT[s][0])), c = shuffle(bySubj(ok, s, SPLIT[s][1]));""")
logic = rep(logic, """  let h = `<p class="crumb">2027 모의고사 · ${list.length}문항</p><h1>${pass ? "합격선을 넘었어요" : "아직 합격선 아래예요"}</h1>` +""",
            """  let h = `<p class="crumb">실전 모의고사 · ${list.length}문항</p><h1>${pass ? "합격선을 넘었어요" : "아직 합격선 아래예요"}</h1>` +""")

# math in the play view, verdict and reviews
logic = rep(logic, """  els("qtext").innerHTML = it.q;""", """  els("qtext").innerHTML = M(it.q);""")
logic = rep(logic, """  if (it.fig) { fg.innerHTML = it.fig; fg.hidden = false; }""", """  if (it.fig) { fg.innerHTML = M(it.fig); fg.hidden = false; }""")
logic = rep(logic, """    oh += `<li><button class="${cls}" type="button" data-c="${c}" aria-pressed="${S.ans[id] === c}"${reveal ? " disabled" : ""}><span class="m" aria-hidden="true">${MARK[c]}</span><span class="tx">${o}</span>""",
            """    oh += `<li><button class="${cls}" type="button" data-c="${c}" aria-pressed="${S.ans[id] === c}"${reveal ? " disabled" : ""}><span class="m" aria-hidden="true">${MARK[c]}</span><span class="tx">${M(o)}</span>""")
logic = rep(logic, """      `<p class="ans">정답 ${MARK[it.a]} ${it.o[it.a - 1]}</p><p class="exp">${it.ex}</p>` +""",
            """      `<p class="ans">정답 ${MARK[it.a]} ${M(it.o[it.a - 1])}</p><p class="exp">${M(it.ex)}</p>` +""")
logic = rep(logic, """    return `<details><summary><span class="n">${it.n}번</span>${it.q}</summary><div class="body">` + (it.fig ? `<div class="fig">${it.fig}</div>` : "") +
      `<p class="ans">정답 ${MARK[it.a]} ${it.o[it.a - 1]}</p>` +
      `<p class="mine">${mine ? `내 답 ${MARK[mine]} ${it.o[mine - 1]}` : "안 풀었어요"}</p>` +
      `<p class="exp">${it.ex}</p><p class="src">${it.rlabel} ${it.n}번</p></div></details>`;""",
            """    return `<details><summary><span class="n">${it.n}번</span>${M(it.q)}</summary><div class="body">` + (it.fig ? `<div class="fig">${M(it.fig)}</div>` : "") +
      `<p class="ans">정답 ${MARK[it.a]} ${M(it.o[it.a - 1])}</p>` +
      `<p class="mine">${mine ? `내 답 ${MARK[mine]} ${M(it.o[mine - 1])}` : "안 풀었어요"}</p>` +
      `<p class="exp">${M(it.ex)}</p><p class="src">${it.rlabel} ${it.n}번</p></div></details>`;""")

# when temml arrives after the first paint (it is inlined, so normally before), re-render the open question
logic = rep(logic, """setTab(["round", "subj", "mock", "wrong"].includes(TAB) ? TAB : "round");""",
            """if (!window.temml) window.addEventListener("load", () => { MC.clear(); if (S && !els("play").hidden) renderQ(); });
setTab(["round", "subj", "mock", "wrong"].includes(TAB) ? TAB : "round");""")

assert "sanan" not in logic and "2027" not in logic, "leftover safety-page text"
assert "산업안전" not in head

out = head + "<script>\n/*__TEMML__*/\n</script>\n<script>\n/*__ROUNDS__*/\n" + logic + "</script>\n</body></html>"
(ROOT / "src").mkdir(exist_ok=True)
(ROOT / "src/template.html").write_text(out, encoding="utf-8")
print("template", len(out))
