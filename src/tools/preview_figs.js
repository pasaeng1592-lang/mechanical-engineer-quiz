// node tools/preview_figs.js <id>  -> preview/<id>-figs.html (all figures of a round, page CSS, light + dark)
const fs = require("fs"), path = require("path");
const id = process.argv[2];
const figs = require(path.join(__dirname, "..", "figs", id + ".js"));
const tpl = fs.readFileSync(path.join(__dirname, "..", "src/template.html"), "utf8");
const css = tpl.match(/<style>\n\/\* Same look[\s\S]*?<\/style>/)[0];
const cells = Object.entries(figs).map(([k, v]) => `<div class="cell"><b>${k}</b><div class="fig">${v}</div></div>`).join("");
const html = `<!doctype html><html><head><meta charset="utf-8">${css}<style>
body{margin:0;padding:8px;background:var(--paper)} .grid{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}
.cell{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:4px 6px;max-width:420px} .cell b{color:#c00}
</style></head><body><div class="grid">${cells}</div></body></html>`;
fs.mkdirSync(path.join(__dirname, "..", "preview"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "preview", id + "-figs.html"), html);
console.log("ok", Object.keys(figs).length);
