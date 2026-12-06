// Small drawing kit for exam figures. Every helper returns an SVG fragment string that uses
// the page's classes: .ln (stroke), .sh (stroke + card fill), .tx (text), .dash, .fill (solid), .thick.
// Coordinates are SVG user units (y grows downward).
const f = n => +(+n).toFixed(1);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// "R_B", "T_{H}", "m^3", "σ_{max}" -> tspans with sub/superscripts
function rich(s, size) {
  s = String(s);
  let out = "", i = 0;
  const small = Math.round(size * 0.72);
  while (i < s.length) {
    const c = s[i];
    if ((c === "_" || c === "^") && i + 1 < s.length) {
      let t;
      if (s[i + 1] === "{") { const j = s.indexOf("}", i + 2); t = s.slice(i + 2, j); i = j + 1; }
      else { t = s[i + 1]; i += 2; }
      const dy = f((c === "_" ? 0.32 : -0.42) * size);
      out += `<tspan font-size="${small}" dy="${dy}">${esc(t)}</tspan><tspan dy="${-dy}">​</tspan>`;
    } else {
      let j = i;
      while (j < s.length && s[j] !== "_" && s[j] !== "^") j++;
      out += esc(s.slice(i, j));
      i = j;
    }
  }
  return out;
}

// text. o: { s: size, a: "start"|"middle"|"end", i: italic, b: bold, r: rotate deg }
function T(x, y, s, o = {}) {
  const size = o.s || 14;
  const a = o.a || "middle";
  const rot = o.r ? ` transform="rotate(${o.r} ${f(x)} ${f(y)})"` : "";
  return `<text class="tx" x="${f(x)}" y="${f(y)}" font-size="${size}" text-anchor="${a}"${o.i ? ' font-style="italic"' : ""}${o.b ? ' font-weight="700"' : ""}${rot}>${rich(s, size)}</text>`;
}
const L = (x1, y1, x2, y2, cls = "ln") => `<line class="${cls}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`;
const P = (pts, cls = "ln", closed = false) => `<path class="${cls}" d="M${pts.map(p => f(p[0]) + " " + f(p[1])).join("L")}${closed ? "Z" : ""}"/>`;
const D = (d, cls = "ln") => `<path class="${cls}" d="${d}"/>`;
const Rc = (x, y, w, h, cls = "sh") => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}"/>`;
const C = (cx, cy, r, cls = "sh") => `<circle class="${cls}" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>`;
const sw = (frag, w) => frag.replace(/^<(\w+) /, `<$1 style="stroke-width:${w}" `);

// filled arrow head with its tip at (x, y), pointing along angle (radians, SVG coords)
function head(x, y, ang, size = 8) {
  const a1 = ang + Math.PI - 0.38, a2 = ang + Math.PI + 0.38;
  return `<path class="fill" d="M${f(x)} ${f(y)}L${f(x + size * Math.cos(a1))} ${f(y + size * Math.sin(a1))}L${f(x + size * Math.cos(a2))} ${f(y + size * Math.sin(a2))}Z"/>`;
}
// arrow from (x1,y1) to (x2,y2). o: { both, size, cls }
function A(x1, y1, x2, y2, o = {}) {
  const ang = Math.atan2(y2 - y1, x2 - x1), s = o.size || 8;
  let out = L(x1, y1, x2, y2, o.cls || "ln") + head(x2, y2, ang, s);
  if (o.both) out += head(x1, y1, ang + Math.PI, s);
  return out;
}
// dimension line with arrows at both ends and a label beside its middle.
// o: { side: 1|-1 (which side the label sits), gap: label distance, s: font size, i: italic, ext: [a, b] extension-line lengths }
function dim(x1, y1, x2, y2, label, o = {}) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const side = o.side || -1, gap = o.gap || 9;
  let out = A(x1, y1, x2, y2, { both: true, size: 7 });
  if (o.ext) {
    const [ea, eb] = o.ext;
    out += L(x1 - nx * ea, y1 - ny * ea, x1 + nx * 4 * Math.sign(ea || 1), y1 + ny * 4 * Math.sign(ea || 1), "ln thin");
    out += L(x2 - nx * eb, y2 - ny * eb, x2 + nx * 4 * Math.sign(eb || 1), y2 + ny * 4 * Math.sign(eb || 1), "ln thin");
  }
  if (label !== undefined && label !== "") {
    const mx = (x1 + x2) / 2 + nx * gap * side, my = (y1 + y2) / 2 + ny * gap * side;
    const vertical = Math.abs(Math.cos(ang)) < 0.3;
    out += T(mx + (vertical ? 0 : 0), my + (vertical ? 4 : (side * ny > 0 ? 10 : 0)), label, { s: o.s || 13, i: o.i, a: vertical ? (side * nx > 0 ? "start" : "end") : "middle" });
  }
  return out;
}
// hatched boundary along (x1,y1)->(x2,y2); hatch on the left of the direction when side=1
function hatch(x1, y1, x2, y2, o = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const side = o.side || 1, gap = o.gap || 7, h = o.len || 7;
  const nx = uy * side, ny = -ux * side;
  let out = L(x1, y1, x2, y2, o.cls || "ln");
  for (let t = gap / 2; t < len; t += gap) {
    const px = x1 + ux * t, py = y1 + uy * t;
    out += L(px, py, px + nx * h - ux * h * 0.8, py + ny * h - uy * h * 0.8, "ln thin");
  }
  return out;
}
// fixed wall: vertical line at x from y1 to y2, hatch to the left (dir=-1) or right (dir=1)
const wallV = (x, y1, y2, dir = -1) => sw(L(x, y1, x, y2), 2.2) + hatch(x, y2, x, y1, { side: -dir, len: 8 }).replace(/^<line[^>]*>/, "");
// horizontal ground/ceiling: hatch below (dir=1) or above (dir=-1)
const wallH = (x1, x2, y, dir = 1) => sw(L(x1, y, x2, y), 2.2) + hatch(x1, y, x2, y, { side: -dir, len: 8 }).replace(/^<line[^>]*>/, "");
// pin support with its apex at (x, y)
const pin = (x, y, s = 11) => P([[x, y], [x - s, y + s * 1.4], [x + s, y + s * 1.4]], "sh", true) + hatch(x - s - 5, y + s * 1.4, x + s + 5, y + s * 1.4, { side: -1, len: 6, gap: 6 }).replace(/^<line/, '<line style="stroke-width:1.5"');
// roller support with its apex at (x, y)
const roller = (x, y, s = 11) => P([[x, y], [x - s, y + s * 1.2], [x + s, y + s * 1.2]], "sh", true) + C(x - s * 0.5, y + s * 1.2 + 3.5, 3.2) + C(x + s * 0.5, y + s * 1.2 + 3.5, 3.2) +
  hatch(x - s - 5, y + s * 1.2 + 7, x + s + 5, y + s * 1.2 + 7, { side: -1, len: 6, gap: 6 });
// uniformly distributed load: arrows from yTop down to yBeam between x1 and x2
function udl(x1, x2, yTop, yBeam, n, o = {}) {
  let out = L(x1, yTop, x2, yTop);
  for (let k = 0; k <= n; k++) { const x = x1 + (x2 - x1) * k / n; out += A(x, yTop, x, yBeam, { size: o.size || 6 }); }
  return out;
}
// zigzag spring from (x1,y1) to (x2,y2)
function spring(x1, y1, x2, y2, o = {}) {
  const n = o.n || 6, w = o.w || 7, lead = o.lead || 8;
  const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
  const pts = [[x1, y1], [x1 + ux * lead, y1 + uy * lead]];
  const body = len - 2 * lead;
  for (let k = 0; k < 2 * n; k++) {
    const t = lead + body * (k + 0.5) / (2 * n), s = k % 2 ? -w : w;
    pts.push([x1 + ux * t + nx * s, y1 + uy * t + ny * s]);
  }
  pts.push([x2 - ux * lead, y2 - uy * lead], [x2, y2]);
  return P(pts);
}
// arc of radius r around (cx, cy) from a1 to a2 degrees, counterclockwise with y up (math convention)
function arc(cx, cy, r, a1, a2, cls = "ln") {
  const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
  const [sx, sy] = p(a1), [ex, ey] = p(a2);
  const large = Math.abs(a2 - a1) > 180 ? 1 : 0, sweep = a2 > a1 ? 0 : 1;
  return `<path class="${cls}" d="M${f(sx)} ${f(sy)}A${f(r)} ${f(r)} 0 ${large} ${sweep} ${f(ex)} ${f(ey)}"/>`;
}
// wrapper. label is read by screen readers.
const svg = (w, h, body, label = "문제 그림") =>
  `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${esc(label)}">${Array.isArray(body) ? body.join("") : body}</svg>`;

module.exports = { f, esc, rich, T, L, P, D, Rc, C, sw, head, A, dim, hatch, wallV, wallH, pin, roller, udl, spring, arc, svg };
