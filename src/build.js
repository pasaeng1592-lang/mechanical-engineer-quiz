// Build dist/index.html from src/template.html + data/*.txt (+ figs/*.js).
//
// data/<id>.txt format
//   @round id=2022-04-24 label=2022.04.24 note=2회 [p4=mh] [p5=dp]
//   @key  <100 digits, spaces allowed>          answer key from the source page
//   @rate <100 numbers, '-' when missing>        정답률 from the source page
//   @skip 10,75                                   numbers left out (optional)
//   # <n> [out] [a=<k> fix] [rev=<label>]         question header
//   question text (several lines join with a space; <br> for a break)
//   - option 1 ... - option 4                     four options
//   > explanation lines (join with <br>)
// TeX goes between $...$. {fig:KEY} inserts figs/<id>.js export KEY inline (question, option or explanation).
// A figure exported under the question number is shown above the options.
const fs = require("fs"), path = require("path");
const temml = require("temml");

const ROOT = __dirname;
const only = process.argv.includes("--check");
const files = fs.readdirSync(path.join(ROOT, "data")).filter(f => /^\d{4}-\d{2}-\d{2}\.txt$/.test(f)).sort();
const problems = [];
const warn = (where, msg) => problems.push(`${where}: ${msg}`);

function checkTex(where, s) {
  const re = /\$([^$]+)\$/g; let m;
  if ((s.match(/\$/g) || []).length % 2) warn(where, "odd number of $");
  while ((m = re.exec(s))) {
    try { temml.renderToString(m[1], { throwOnError: true }); }
    catch (e) { warn(where, `TeX error in ${JSON.stringify(m[1])}: ${String(e.message).slice(0, 120)}`); }
  }
  const outside = s.replace(re, "");
  if (/<(?!\/?(b|br|i|u|sub|sup|span|small)\b)/.test(outside.replace(/<svg[\s\S]*?<\/svg>/g, ""))) warn(where, "raw < outside math");
}

const rounds = [];
for (const file of files) {
  const raw = fs.readFileSync(path.join(ROOT, "data", file), "utf8").replace(/\r/g, "");
  const id = file.slice(0, 10);
  const figPath = path.join(ROOT, "figs", id + ".js");
  const figs = fs.existsSync(figPath) ? require(figPath) : {};
  const usedFigs = new Set();
  const R = { id, label: "", note: "", skipped: [], qs: [] };
  let key = "", rate = [];
  let cur = null;
  const flush = () => { if (cur) R.qs.push(cur); cur = null; };
  const putFig = (s, where) => s.replace(/\{fig:([\w-]+)\}/g, (_, k) => {
    if (!figs[k]) { warn(where, `missing figure ${k}`); return ""; }
    usedFigs.add(k); return figs[k];
  });
  for (const line0 of raw.split("\n")) {
    const line = line0.trimEnd();
    if (!line.trim() || line.startsWith("//")) continue;
    if (line.startsWith("@round")) {
      for (const kv of line.slice(6).trim().split(/\s+/)) { const [k, v] = kv.split("="); R[k] = v; }
    } else if (line.startsWith("@key")) key = line.slice(4).replace(/\s+/g, "");
    else if (line.startsWith("@rate")) rate = line.slice(5).trim().split(/\s+/).map(v => v === "-" ? null : +v);
    else if (line.startsWith("@skip")) R.skipped = line.slice(5).split(",").map(v => +v.trim()).filter(Boolean);
    else if (/^# \d+/.test(line)) {
      flush();
      const parts = line.slice(2).trim().split(/\s+/);
      const n = +parts[0];
      cur = { n, q: "", o: [], ex: [] };
      for (const p of parts.slice(1)) {
        if (p === "out") cur.out = true;
        else if (p === "fix") cur.fix = true;
        else if (p.startsWith("a=")) cur.aOver = +p.slice(2);
        else if (p.startsWith("rev=")) cur.rev = p.slice(4).replace(/_/g, " ");
      }
    } else if (cur && line.startsWith("- ")) cur.o.push(line.slice(2).trim());
    else if (cur && line.startsWith(">")) cur.ex.push(line.replace(/^>\s?/, ""));
    else if (cur) { if (cur.o.length || cur.ex.length) warn(`${id} #${cur.n}`, "text after options"); cur.q += (cur.q ? " " : "") + line.trim(); }
    else warn(id, `stray line: ${line.slice(0, 40)}`);
  }
  flush();
  if (key.length !== 100 || /[^1-4]/.test(key)) warn(id, `key has ${key.length} digits`);
  if (rate.length !== 100) warn(id, `rate has ${rate.length} values`);
  const seen = new Set();
  const out = [];
  for (const q of R.qs) {
    const where = `${id} #${q.n}`;
    if (seen.has(q.n)) warn(where, "duplicate number");
    seen.add(q.n);
    if (q.o.length !== 4) warn(where, `${q.o.length} options`);
    const srcA = +key[q.n - 1];
    let a = srcA;
    if (q.aOver) { a = q.aOver; if (!q.fix) warn(where, "answer override without fix flag"); }
    // upright text subscripts such as σ_max, P_cr, k_eq
    const up = s => s.replace(/_\{(max|min|cr|eq|pl|in|out|avg|abs|allow|st)\}/g, "_{\\mathrm{$1}}");
    const item = { n: q.n, r: rate[q.n - 1] ?? undefined, q: up(putFig(q.q, where)), o: q.o.map(o => up(putFig(o, where))), a, ex: up(putFig(q.ex.join("<br>"), where)) };
    if (figs[q.n]) { item.fig = figs[q.n]; usedFigs.add(String(q.n)); }
    if (q.out) item.out = true;
    if (q.rev) item.rev = q.rev;
    if (q.fix) { item.rev = item.rev || "정답 바로잡음"; item.srcA = srcA; }
    for (const [k, v] of Object.entries({ q: item.q, ex: item.ex, ...Object.fromEntries(item.o.map((o, i) => ["o" + (i + 1), o])) })) checkTex(`${where} ${k}`, v.replace(/<svg[\s\S]*?<\/svg>/g, ""));
    if (!item.q) warn(where, "empty question");
    if (!item.ex) warn(where, "empty explanation");
    if (item.r == null) delete item.r;
    out.push(item);
  }
  for (let n = 1; n <= 100; n++) if (!seen.has(n) && !R.skipped.includes(n)) warn(id, `missing #${n}`);
  for (const k of Object.keys(figs)) if (!usedFigs.has(k)) warn(id, `unused figure ${k}`);
  out.sort((x, y) => x.n - y.n);
  const r = { id: R.id, label: R.label || id.replace(/-/g, "."), note: R.note || "", skipped: R.skipped, qs: out };
  if (R.p4) r.p4 = R.p4;
  if (R.p5) r.p5 = R.p5;
  rounds.push(r);
}

console.log(`rounds ${rounds.length}, questions ${rounds.reduce((s, r) => s + r.qs.length, 0)}`);
if (problems.length) { console.log(problems.join("\n")); if (!process.argv.includes("--force")) process.exit(1); }
if (only) process.exit(0);

const tpl = fs.readFileSync(path.join(ROOT, "src/template.html"), "utf8");
const temmlJs = fs.readFileSync(require.resolve("temml/dist/temml.min.js"), "utf8");
if (/<\/script/i.test(temmlJs)) throw new Error("temml contains </script");
const json = JSON.stringify(rounds).replace(/</g, "\\u003c");
const html = tpl.replace("/*__TEMML__*/", () => temmlJs).replace("/*__ROUNDS__*/", () => `const ROUNDS = ${json};`);
fs.mkdirSync(path.join(ROOT, "dist"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "dist/index.html"), html);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)} KB (data ${(json.length / 1024).toFixed(0)} KB)`);
