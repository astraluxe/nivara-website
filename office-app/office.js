// The isometric office (paper and ink), redrawn 18 Oct 2026 after the owner's reference picture "AI Digital Office
// Command Center.png": ONE connected building on one floor slab - a 4 x 4 plan of rooms joined by corridors, the
// departments around the edge, the collaboration space (the council's meeting room) in the middle, reception and the
// coffee corner at the front. Rooms have tall back / left walls with their sign, boards and windows, low half walls
// at the front, and furniture drawn as solids in painter's order.
//
// People are the office's real workers: every seat is one scheduled job (up to SEATS per room, the jobs that matter
// most first - running, failed, important), the department's head stands by the door. Everything that moves comes
// from /api/state: a worker types and its screen scrolls only while its job really runs, a check mark appears when a
// running job finishes well, a red cross when its last run failed, a held department's people are greyed out. Rooms
// with no jobs have empty desks. Nothing is invented: shared spaces (reception, coffee, lounge) have furniture only.
//
// Structure is rebuilt only when the plan changes (departments, seats); every poll just toggles classes.

const NS = "http://www.w3.org/2000/svg";
const XL = "http://www.w3.org/1999/xlink";
const C = Math.cos(Math.PI / 6), S = 0.5;          // azimuth 45, elevation 30 -> classic 2:1 isometric
const P = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const pts = (list) => list.map(([x, y, z]) => P(x, y, z || 0).map(f1).join(",")).join(" ");

const CW = 216, CD = 180, G = 28, H = 64, LOW = 12, T = 5, SLAB = 12, M = 26, SEATS = 6;
const STATE_CLASS = { "needs you": "st-needs", working: "st-working", failed: "st-failed", done: "st-done",
                      idle: "st-idle", held: "st-held" };
// where each known department sits (column = x, row = y; (0,0) is the far corner, (3,3) the front corner)
const PREF = { research: [0, 0], hq: [1, 0], tenders: [2, 0], engineering: [3, 0], trading: [3, 1], operations: [3, 2],
               call_center: [3, 3], content: [0, 3], commercial: [0, 2], marketing: [0, 1], accounts: [2, 3],
               // 22 Oct 2026 (the owner: "add new rooms, don't cramp the others"): a new front row - the building
               // grows by one row of full-size rooms joined to the same corridors; every existing room keeps its place
               sales: [0, 4], mail: [1, 4], local: [2, 4], projects: [3, 4], legal: [0, 5], skull: [1, 5],
               purchase: [2, 5], client_desk: [3, 5], delivery: [0, 6], hardware: [1, 6],
               media: [2, 6], appfoundry: [3, 6], chief: [0, 7], gamestudio: [1, 7] };   // 28 Nov 2026: AppFoundry + the Chief of Staff   // 11 Nov 2026: the Media room (SKULL's pixel look)
const RING = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [0, 3], [0, 2], [0, 1]];
// 19 Oct 2026: Accounts took the coffee corner's place at the front; the coffee counter is in the collaboration lounge
const SHARED = [{ c: 1, r: 3, kind: "reception" }];

// ---------------------------------------------------------------- drawing primitives
function el(tag, attrs = {}, parent = null) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, String(v));
  if (parent) parent.appendChild(e);
  return e;
}
function txt(parent, x, y, text, cls, anchor = "middle") {
  const t = el("text", { x: f1(x), y: f1(y), class: cls, "text-anchor": anchor }, parent);
  t.textContent = text;
  return t;
}
// a solid box: the +x face, the +y face and the top (the three faces a 45/30 camera sees)
function box(parent, x, y, z, w, d, h, cls = "") {
  const g = el("g", { class: cls }, parent);
  el("polygon", { class: "sx", points: pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]]) }, g);
  el("polygon", { class: "sy", points: pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]]) }, g);
  el("polygon", { class: "top", points: pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]]) }, g);
  return g;
}
function quad(parent, a, cls) { return el("polygon", { class: cls, points: pts(a) }, parent); }
// an ellipse lying flat at height z (rx along x, ry along y), as a polygon
function flatEllipse(parent, cx, cy, z, rx, ry, cls, n = 40) {
  const a = [];
  for (let k = 0; k < n; k++) { const t = k / n * 2 * Math.PI; a.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry, z]); }
  return el("polygon", { class: cls, points: pts(a) }, parent);
}
// a round / oval table top with a visible rim
function ovalTop(parent, cx, cy, z, rx, ry, th = 2.5) {
  flatEllipse(parent, cx, cy, z - th, rx, ry, "sc-rim");
  flatEllipse(parent, cx, cy, z, rx, ry, "sc-table-top");
}
function use(parent, id, x, y, z = 0, cls = "") {
  const [sx, sy] = P(x, y, z);
  const u = el("use", { href: `#${id}`, x: f1(sx), y: f1(sy), class: cls }, parent);
  u.setAttributeNS(XL, "xlink:href", `#${id}`);
  return u;
}
// a group drawn ON a wall face: the back wall's face (plane y = const, u along +x) or a left wall's face (plane
// x = const, u along +y); local v = -z, so a rect from v = -z2 to -z1 sits between heights z1 and z2
function onWallY(parent, x, y, cls = "") {
  const [X, Y] = P(x, y, 0);
  return el("g", { class: cls, transform: `matrix(${C.toFixed(4)} ${S} 0 1 ${f1(X)} ${f1(Y)})` }, parent);
}
function onWallX(parent, x, y, cls = "") {
  const [X, Y] = P(x, y, 0);
  return el("g", { class: cls, transform: `matrix(${(-C).toFixed(4)} ${S} 0 1 ${f1(X)} ${f1(Y)})` }, parent);
}
// text lying on the floor (u along +x, v along +y)
function floorText(parent, x, y, text, cls) {
  const [X, Y] = P(x, y, 0);
  const t = el("text", { class: cls, "text-anchor": "start",
                         transform: `matrix(${C.toFixed(4)} ${S} ${(-C).toFixed(4)} ${S} ${f1(X)} ${f1(Y)})` }, parent);
  t.textContent = text;
  return t;
}
function hash(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
// a limb: a capsule between two screen points
function capsule(parent, x1, y1, x2, y2, r, cls) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * r, ny = dx / L * r;
  return el("path", { class: cls, d: `M${f1(x1 + nx)},${f1(y1 + ny)} L${f1(x2 + nx)},${f1(y2 + ny)} ` +
    `A${r},${r} 0 0 1 ${f1(x2 - nx)},${f1(y2 - ny)} L${f1(x1 - nx)},${f1(y1 - ny)} A${r},${r} 0 0 1 ${f1(x1 + nx)},${f1(y1 + ny)} Z` }, parent);
}

// ---------------------------------------------------------------- people
// A small friendly office worker. pose: "sit" (on a chair whose seat is at floor point x,y) or "stand". back: seen
// from behind (sitting facing a screen). Returns {g, arms}: arms are drawn in their own group so the caller can put
// them on top of the desk (hands on the keyboard).
const HAIR = 6;
const FIG = 1.16;
function person(parent, x, y, seed, { pose = "sit", back = false, z = 0, armsParent = null } = {}) {
  const [px, py] = P(x, y, z);
  const zoomT = `translate(${f1(px)} ${f1(py)}) scale(${FIG}) translate(${f1(-px)} ${f1(-py)})`;
  const g = el("g", { class: `fig tone-${seed % 3}`, transform: zoomT }, parent);
  const sit = pose === "sit";
  const hip = sit ? py - 12 : py - 19;
  const sh = hip - (sit ? 15 : 16);
  if (!sit) {                                       // legs and shoes
    capsule(g, px - 3, hip, px - 3.4, py - 2, 2.3, "sc-leg");
    capsule(g, px + 3, hip, px + 3.4, py - 2, 2.3, "sc-leg");
    el("ellipse", { class: "sc-shoe", cx: f1(px - 3.8), cy: f1(py - 1), rx: 3, ry: 1.6 }, g);
    el("ellipse", { class: "sc-shoe", cx: f1(px + 3.8), cy: f1(py - 1), rx: 3, ry: 1.6 }, g);
  }
  // torso: a soft rounded shirt
  el("path", { class: "sc-body", d: `M${f1(px - 8)},${f1(hip + 1)} L${f1(px - 8.4)},${f1(sh + 6)} Q${f1(px - 8.4)},${f1(sh)} ` +
    `${f1(px - 3)},${f1(sh)} L${f1(px + 3)},${f1(sh)} Q${f1(px + 8.4)},${f1(sh)} ${f1(px + 8.4)},${f1(sh + 6)} L${f1(px + 8)},${f1(hip + 1)} Z` }, g);
  if (!back) {
    el("path", { class: "sc-collar", d: `M${f1(px - 3.2)},${f1(sh + 0.3)} L${f1(px)},${f1(sh + 4.2)} L${f1(px + 3.2)},${f1(sh + 0.3)}` }, g);
    if (seed % 5 === 1) el("path", { class: "sc-tie", d: `M${f1(px)},${f1(sh + 4)} l-1.4,3 l1.4,5 l1.4,-5 z` }, g);
    if (seed % 7 === 3) el("rect", { class: "sc-badge-id", x: f1(px + 2.6), y: f1(sh + 6), width: 3.4, height: 4.4, rx: .6 }, g);
  }
  // arms
  const ag = el("g", { class: "sc-arms" }, armsParent || g);
  if (armsParent) ag.setAttribute("transform", zoomT);
  if (sit && !back) {
    capsule(ag, px - 7.6, sh + 3, px - 6.2, hip - 1, 2.1, "sc-arm sc-arm-l");
    capsule(ag, px + 7.6, sh + 3, px + 6.2, hip - 1, 2.1, "sc-arm sc-arm-r");
    el("circle", { class: "sc-hand sc-arm-l", cx: f1(px - 5.6), cy: f1(hip), r: 1.9 }, ag);
    el("circle", { class: "sc-hand sc-arm-r", cx: f1(px + 5.6), cy: f1(hip), r: 1.9 }, ag);
  } else if (sit && back) {
    capsule(ag, px - 7.8, sh + 3, px - 9, hip - 3, 2.1, "sc-arm");
    capsule(ag, px + 7.8, sh + 3, px + 9, hip - 3, 2.1, "sc-arm");
  } else {
    capsule(ag, px - 8, sh + 3, px - 9.4, hip + 1, 2.1, "sc-arm");
    const up = el("g", { class: "sc-arm-up" }, ag);
    capsule(up, px + 8, sh + 3, px + 9.4, hip + 1, 2.1, "sc-arm");
    el("circle", { class: "sc-hand", cx: f1(px + 9.6), cy: f1(hip + 2), r: 1.9 }, up);
    el("circle", { class: "sc-hand", cx: f1(px - 9.6), cy: f1(hip + 2), r: 1.9 }, ag);
  }
  // head
  const hx = px, hy = sh - 8.2, r = 8;
  const hv = seed % HAIR;
  if (hv === 2 && !back) {                          // long hair falls behind the head
    el("path", { class: "sc-hair", d: `M${f1(hx - 8.6)},${f1(hy + 8)} Q${f1(hx - 10.5)},${f1(hy - 10)} ${f1(hx)},${f1(hy - 9.6)} ` +
      `Q${f1(hx + 10.5)},${f1(hy - 10)} ${f1(hx + 8.6)},${f1(hy + 8)} Z` }, g);
  }
  el("circle", { class: "sc-head", cx: f1(hx), cy: f1(hy), r }, g);
  if (back) {
    el("path", { class: "sc-hair", d: `M${f1(hx - 8.2)},${f1(hy + 2.5)} A8.2,8.2 0 1 1 ${f1(hx + 8.2)},${f1(hy + 2.5)} ` +
      `Q${f1(hx)},${f1(hy + (hv === 2 ? 9 : 5))} ${f1(hx - 8.2)},${f1(hy + 2.5)} Z` }, g);
    if (hv === 3) el("circle", { class: "sc-hair", cx: f1(hx), cy: f1(hy - 8.6), r: 3 }, g);
  } else {
    const hair = [
      `M${f1(hx - 8)},${f1(hy - 0.5)} Q${f1(hx - 8.4)},${f1(hy - 9.2)} ${f1(hx)},${f1(hy - 9)} Q${f1(hx + 8.4)},${f1(hy - 9.2)} ${f1(hx + 8)},${f1(hy - 0.5)} ` +
        `Q${f1(hx + 5)},${f1(hy - 5.4)} ${f1(hx)},${f1(hy - 4.6)} Q${f1(hx - 5)},${f1(hy - 5.4)} ${f1(hx - 8)},${f1(hy - 0.5)} Z`,
      `M${f1(hx - 8.3)},${f1(hy + 1)} Q${f1(hx - 9)},${f1(hy - 9.6)} ${f1(hx + 1)},${f1(hy - 9.2)} Q${f1(hx + 9)},${f1(hy - 8.4)} ${f1(hx + 8.3)},${f1(hy)} ` +
        `Q${f1(hx + 5)},${f1(hy - 6)} ${f1(hx - 1.5)},${f1(hy - 5)} Q${f1(hx - 5.6)},${f1(hy - 4)} ${f1(hx - 8.3)},${f1(hy + 1)} Z`,
      `M${f1(hx - 8.4)},${f1(hy + 1)} Q${f1(hx - 9.4)},${f1(hy - 9.8)} ${f1(hx)},${f1(hy - 9.4)} Q${f1(hx + 9.4)},${f1(hy - 9.8)} ${f1(hx + 8.4)},${f1(hy + 1)} ` +
        `Q${f1(hx + 6)},${f1(hy - 4)} ${f1(hx + 1)},${f1(hy - 5.6)} Q${f1(hx - 3)},${f1(hy - 3)} ${f1(hx - 8.4)},${f1(hy + 1)} Z`,
      `M${f1(hx - 8)},${f1(hy - 1)} Q${f1(hx - 8.2)},${f1(hy - 9)} ${f1(hx)},${f1(hy - 9)} Q${f1(hx + 8.2)},${f1(hy - 9)} ${f1(hx + 8)},${f1(hy - 1)} ` +
        `Q${f1(hx + 4)},${f1(hy - 6)} ${f1(hx)},${f1(hy - 5.6)} Q${f1(hx - 4)},${f1(hy - 6)} ${f1(hx - 8)},${f1(hy - 1)} Z`,
      // curly: a crown of small bumps
      (() => { let d = `M${f1(hx - 8.4)},${f1(hy + 0.5)}`; for (let k = 0; k <= 6; k++) { const a = Math.PI + k * Math.PI / 6;
        d += ` A2.6,2.6 0 0 1 ${f1(hx + Math.cos(a) * 8.6)},${f1(hy - 1 + Math.sin(a) * 8.6)}`; }
        return d + ` Q${f1(hx)},${f1(hy - 5)} ${f1(hx - 8.4)},${f1(hy + 0.5)} Z`; })(),
      `M${f1(hx - 7.6)},${f1(hy - 2.6)} Q${f1(hx - 6)},${f1(hy - 8.6)} ${f1(hx)},${f1(hy - 8.4)} Q${f1(hx + 6)},${f1(hy - 8.6)} ${f1(hx + 7.6)},${f1(hy - 2.6)} ` +
        `Q${f1(hx)},${f1(hy - 6.4)} ${f1(hx - 7.6)},${f1(hy - 2.6)} Z`,
    ][hv];
    el("path", { class: "sc-hair", d: hair }, g);
    if (hv === 3) el("circle", { class: "sc-hair", cx: f1(hx), cy: f1(hy - 9.6), r: 3.2 }, g);
    el("ellipse", { class: "sc-eye", cx: f1(hx - 2.9), cy: f1(hy + 1), rx: 1, ry: 1.3 }, g);
    el("ellipse", { class: "sc-eye", cx: f1(hx + 2.9), cy: f1(hy + 1), rx: 1, ry: 1.3 }, g);
    if (seed % 4 === 1) {
      el("circle", { class: "sc-glass-l", cx: f1(hx - 2.9), cy: f1(hy + 1), r: 2.4 }, g);
      el("circle", { class: "sc-glass-l", cx: f1(hx + 2.9), cy: f1(hy + 1), r: 2.4 }, g);
      el("path", { class: "sc-smile", d: `M${f1(hx - 0.5)},${f1(hy + 0.6)} L${f1(hx + 0.5)},${f1(hy + 0.6)}` }, g);
    }
    el("path", { class: "sc-smile", d: `M${f1(hx - 2.3)},${f1(hy + 4)} Q${f1(hx)},${f1(hy + 5.8)} ${f1(hx + 2.3)},${f1(hy + 4)}` }, g);
  }
  // the "working" dots above the head (shown only while the job really runs)
  const pu = el("g", { class: "sc-pulse" }, g);
  for (const [dx, dy] of [[-4, -12], [0, -14], [4, -12]]) el("circle", { cx: f1(hx + dx), cy: f1(hy + dy), r: 1.3 }, pu);
  return { g, arms: ag, top: [hx, hy - r] };
}
function checkMark(parent, x, y, cls = "check") {
  const g = el("g", { class: cls }, parent);
  el("circle", { cx: f1(x), cy: f1(y), r: 7, class: "sc-badge" }, g);
  el("path", { d: `M${f1(x - 3.2)},${f1(y)} l2.2,2.5 l4.2,-4.6`, fill: "none" }, g);
  return g;
}
function xMark(parent, x, y, cls = "xmark") {
  const g = el("g", { class: cls }, parent);
  el("circle", { cx: f1(x), cy: f1(y), r: 7, class: "sc-badge" }, g);
  el("path", { d: `M${f1(x - 3)},${f1(y - 3)} l6,6 M${f1(x + 3)},${f1(y - 3)} l-6,6`, fill: "none" }, g);
  return g;
}

// ---------------------------------------------------------------- furniture symbols (drawn once, used many times)
function defs(svg) {
  const d = el("defs", {}, svg);
  const p = el("pattern", { id: "hatch", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, d);
  el("line", { class: "hatch-line", x1: 0, y1: 0, x2: 0, y2: 6 }, p);
  const sym = (id) => el("symbol", { id, overflow: "visible" }, d);
  // desk: a top on two panel legs and a modesty panel (the worker's knees go behind it)
  let g = sym("sc-desk");
  box(g, 0, 0, 0, 2.2, 24, 12, "sc-panel"); box(g, 47.8, 0, 0, 2.2, 24, 12, "sc-panel");
  box(g, 2.2, 10, 3, 45.6, 1.4, 9, "sc-panel");
  box(g, 0, 0, 12, 50, 24, 2.2, "sc-desktop");
  // ergonomic chair, back toward -y (the worker faces +y, toward us) and toward +y (the worker faces away)
  for (const [id, back] of [["sc-chair", -1], ["sc-chair-r", 1]]) {
    g = sym(id);
    el("path", { class: "sc-chair-base", d: (() => {
      const [cx, cy] = P(7, 7, 0); let s = "";
      for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5 + .3; s += `M${f1(cx)},${f1(cy)} l${f1(Math.cos(a) * 8)},${f1(Math.sin(a) * 4)} `; }
      return s; })() }, g);
    box(g, 6, 6, 0, 2, 2, 9, "sc-post");
    if (back > 0) { box(g, 0, 0, 9, 14, 14, 2.6, "sc-seat"); box(g, 0, 14, 11, 14, 2.4, 15, "sc-back"); }
    else { box(g, 0, -2.4, 11, 14, 2.4, 15, "sc-back"); box(g, 0, 0, 9, 14, 14, 2.6, "sc-seat"); }
  }
  // plain chairs (meeting / cafe), back toward each side
  for (const [id, side] of [["sc-mc-n", "n"], ["sc-mc-s", "s"], ["sc-mc-w", "w"], ["sc-mc-e", "e"]]) {
    g = sym(id);
    box(g, 0, 0, 0, 1.6, 1.6, 9, "sc-leg-box"); box(g, 10.4, 0, 0, 1.6, 1.6, 9, "sc-leg-box");
    box(g, 0, 10.4, 0, 1.6, 1.6, 9, "sc-leg-box"); box(g, 10.4, 10.4, 0, 1.6, 1.6, 9, "sc-leg-box");
    if (side === "n") box(g, 0, -1.6, 11, 12, 1.6, 11, "sc-back");
    if (side === "w") box(g, -1.6, 0, 11, 1.6, 12, 11, "sc-back");
    box(g, 0, 0, 9, 12, 12, 2, "sc-seat");
    if (side === "s") box(g, 0, 12, 11, 12, 1.6, 11, "sc-back");
    if (side === "e") box(g, 12, 0, 11, 1.6, 12, 11, "sc-back");
  }
  // potted plant (desk / floor) and a tall floor plant
  g = sym("sc-plant");
  box(g, 0, 0, 0, 10, 10, 11, "sc-pot");
  { const [lx, ly] = P(5, 5, 11);
    for (const dd of [`q-10,-6 -9,-20 q7,7 9,20 z`, `q10,-7 8,-22 q-7,8 -8,22 z`, `q-1,-14 2,-26 q3,12 -2,26 z`,
                      `q-13,-1 -17,-10 q10,0 17,10 z`, `q13,-2 16,-11 q-10,0 -16,11 z`]) el("path", { class: "sc-leaf", d: `M${f1(lx)},${f1(ly)} ${dd}` }, g);
  }
  g = sym("sc-bigplant");
  box(g, 0, 0, 0, 16, 16, 17, "sc-pot");
  { const [lx, ly] = P(8, 8, 17);
    const leaves = [[-22, -18, -16, -40], [20, -20, 14, -44], [-3, -30, 4, -58], [-26, -2, -30, -18], [26, -4, 30, -20],
                    [-12, -26, -8, -50], [12, -28, 10, -52]];
    for (const [ax, ay, bx, by] of leaves) {
      el("path", { class: "sc-leaf", d: `M${f1(lx)},${f1(ly)} q${ax},${ay} ${bx},${by} q${f1(-bx * .2)},${f1(-by * .55)} ${-bx},${-by} z` }, g);
      el("path", { class: "sc-vein", d: `M${f1(lx)},${f1(ly)} l${f1(bx * .8)},${f1(by * .8)}` }, g);
    }
  }
  // bookshelf against a left wall (books on its +x face)
  g = sym("sc-shelf");
  box(g, 0, 0, 0, 12, 52, 48, "sc-shelf-box");
  for (const z of [12, 24, 36]) el("polyline", { class: "sc-line", points: pts([[12, 0, z], [12, 52, z]]) }, g);
  for (const [z0, z1] of [[0, 12], [12, 24], [24, 36], [36, 48]]) {
    for (let y = 3; y < 49; y += 3 + ((y * 7 + z0) % 4)) {
      const tall = z1 - 2 - ((y + z0) % 3);
      el("polygon", { class: "sc-book", points: pts([[12, y, z0 + 0.5], [12, y + 2.4, z0 + 0.5], [12, y + 2.4, tall], [12, y, tall]]) }, g);
    }
  }
  // bookshelf against a back wall (books on its +y face)
  g = sym("sc-shelf-y");
  box(g, 0, 0, 0, 52, 12, 48, "sc-shelf-box");
  for (const z of [12, 24, 36]) el("polyline", { class: "sc-line", points: pts([[0, 12, z], [52, 12, z]]) }, g);
  for (const [z0, z1] of [[0, 12], [12, 24], [24, 36], [36, 48]]) {
    for (let x = 3; x < 49; x += 3 + ((x * 5 + z0) % 4)) {
      const tall = z1 - 2 - ((x + z0) % 3);
      el("polygon", { class: "sc-book", points: pts([[x, 12, z0 + 0.5], [x + 2.4, 12, z0 + 0.5], [x + 2.4, 12, tall], [x, 12, tall]]) }, g);
    }
  }
  // filing cabinet (drawers on its +y face)
  g = sym("sc-cabinet");
  box(g, 0, 0, 0, 30, 14, 30, "sc-cab-box");
  for (const z of [10, 20]) el("polyline", { class: "sc-line", points: pts([[0, 14, z], [30, 14, z]]) }, g);
  for (const z of [5, 15, 25]) el("polyline", { class: "sc-line", points: pts([[12, 14, z], [18, 14, z]]) }, g);
  // low storage with doors (+y face)
  g = sym("sc-storage");
  box(g, 0, 0, 0, 56, 14, 20, "sc-cab-box");
  el("polyline", { class: "sc-line", points: pts([[28, 14, 0], [28, 14, 20]]) }, g);
  for (const x of [24, 32]) el("polyline", { class: "sc-line", points: pts([[x, 14, 8], [x, 14, 13]]) }, g);
  // server rack (+y face with blinking-free LED rows)
  g = sym("sc-rack");
  box(g, 0, 0, 0, 22, 18, 50, "sc-cab-box");
  for (let z = 6; z < 48; z += 6) el("polyline", { class: "sc-line", points: pts([[2, 18, z], [20, 18, z]]) }, g);
  // sofas: back toward -y (faces us) and back toward -x (against a left wall)
  g = sym("sc-sofa");
  box(g, -5, -7, 0, 5, 30, 15, "sc-sofa-arm");
  box(g, 0, -7, 0, 60, 7, 22, "sc-sofa-back");
  box(g, 0, 0, 0, 60, 23, 10, "sc-sofa-seat");
  el("polyline", { class: "sc-line", points: pts([[30, 0, 10], [30, 23, 10]]) }, g);
  box(g, 60, -7, 0, 5, 30, 15, "sc-sofa-arm");
  g = sym("sc-sofa-x");
  box(g, -7, -5, 0, 30, 5, 15, "sc-sofa-arm");
  box(g, -7, 0, 0, 7, 60, 22, "sc-sofa-back");
  box(g, 0, 0, 0, 23, 60, 10, "sc-sofa-seat");
  el("polyline", { class: "sc-line", points: pts([[0, 30, 10], [23, 30, 10]]) }, g);
  box(g, -7, 60, 0, 30, 5, 15, "sc-sofa-arm");
  // armchair facing +y
  g = sym("sc-armchair");
  box(g, -4, -6, 0, 4, 26, 13, "sc-sofa-arm");
  box(g, 0, -6, 0, 24, 6, 20, "sc-sofa-back");
  box(g, 0, 0, 0, 24, 20, 9, "sc-sofa-seat");
  box(g, 24, -6, 0, 4, 26, 13, "sc-sofa-arm");
  // low coffee table
  g = sym("sc-lowtable");
  box(g, 0, 0, 0, 2, 2, 8, "sc-leg-box"); box(g, 30, 0, 0, 2, 2, 8, "sc-leg-box");
  box(g, 0, 16, 0, 2, 2, 8, "sc-leg-box"); box(g, 30, 16, 0, 2, 2, 8, "sc-leg-box");
  box(g, 0, 0, 8, 32, 18, 2, "sc-desktop");
  // small round cafe table
  g = sym("sc-cafetable");
  box(g, -1.5, -1.5, 0, 3, 3, 14, "sc-post");
  ovalTop(g, 0, 0, 14, 11, 11, 1.8);
  // bar stool
  g = sym("sc-stool");
  box(g, -1, -1, 0, 2, 2, 15, "sc-post");
  ovalTop(g, 0, 0, 15, 5.5, 5.5, 1.6);
  // coffee machine
  g = sym("sc-machine");
  box(g, 0, 0, 0, 15, 13, 22, "sc-cab-box");
  box(g, 3, 13, 7, 9, 2.4, 3, "sc-stand");
  box(g, 5, 13.5, 0.5, 4, 4, 5, "sc-cup");
  // water cooler, fridge
  g = sym("sc-cooler");
  box(g, 0, 0, 0, 11, 11, 24, "sc-cab-box");
  box(g, 2.5, 2.5, 24, 6, 6, 11, "sc-bottle");
  g = sym("sc-fridge");
  box(g, 0, 0, 0, 22, 18, 50, "sc-cab-box");
  el("polyline", { class: "sc-line", points: pts([[0, 18, 32], [22, 18, 32]]) }, g);
  el("polyline", { class: "sc-line", points: pts([[18, 18, 36], [18, 18, 46]]) }, g);
  el("polyline", { class: "sc-line", points: pts([[18, 18, 20], [18, 18, 28]]) }, g);
  // floor lamp
  g = sym("sc-lamp");
  flatEllipse(g, 0, 0, 0, 6, 6, "sc-table-foot");
  box(g, -0.8, -0.8, 0, 1.6, 1.6, 40, "sc-post");
  box(g, -6, -6, 40, 12, 12, 9, "sc-shade");
  // camera on a tripod (content), parcel boxes (e-commerce), document stacks
  g = sym("sc-tripod");
  el("path", { class: "sc-line", d: (() => { const [a, b] = P(0, 0, 30); const l = [P(-9, 0, 0), P(6, -6, 0), P(5, 8, 0)];
    return l.map(([x, y]) => `M${f1(a)},${f1(b)} L${f1(x)},${f1(y)}`).join(" "); })() }, g);
  box(g, -6, -4, 30, 12, 8, 8, "sc-cab-box");
  box(g, 6, -2, 32, 4, 4, 4, "sc-stand");
  g = sym("sc-parcels");
  box(g, 0, 0, 0, 16, 14, 11, "sc-box"); box(g, 18, 2, 0, 12, 12, 9, "sc-box"); box(g, 3, 2, 11, 12, 11, 9, "sc-box");
  g = sym("sc-docs");
  box(g, 0, 0, 0, 9, 12, 1.5, "sc-paper"); box(g, 0.5, 0.4, 1.5, 9, 12, 1.5, "sc-paper"); box(g, 0, 0.8, 3, 9, 12, 1.5, "sc-paper");
  // Page CSS does not reach inside <use> copies, so the symbols carry inheritable paint: top / +x faces take the
  // <use>'s fill, +y faces its `color` (the shade), lines its stroke - set once in scene.css on `.scene use`.
  for (const s of d.querySelectorAll("symbol *")) {
    const c = s.getAttribute("class") || "";
    if (s.tagName === "g" || s.tagName === "symbol") continue;
    s.setAttribute("stroke", "inherit");
    if (/\b(sc-line|sc-chair-base|sc-vein)\b/.test(c) || s.tagName === "polyline") s.setAttribute("fill", "none");
    else if (/\b(sy|sc-rim|sc-book)\b/.test(c)) s.setAttribute("fill", "currentColor");
    else s.setAttribute("fill", "inherit");
  }
  return d;
}

// ---------------------------------------------------------------- wall boards (what each department pins up)
function board(g, x, y, kind, w = 62, pct = null) {
  const b = el("g", { transform: "translate(0 3)" }, onWallY(g, x, y, "sc-board"));
  el("rect", { x: 0, y: -40, width: w, height: 26, class: "sc-board-face" }, b);
  const L = (pp) => el("polyline", { class: "sc-ink", points: pp }, b);
  if (kind === "trading") {             // candles + a trend line
    for (let k = 0; k < 7; k++) { const u = 7 + k * 7.6, top = -34 + ((k * 5) % 9), len = 6 + (k % 3) * 2;
      el("line", { class: "sc-ink", x1: u + 1.5, y1: top - 2, x2: u + 1.5, y2: top + len + 2 }, b);
      el("rect", { class: k % 2 ? "sc-candle-d" : "sc-board-face", x: u, y: top, width: 3, height: len }, b); }
    L(`5,-18 18,-24 30,-21 44,-30 ${w - 6},-35`);
  } else if (kind === "research") {     // a small network
    const n = [[12, -30], [26, -20], [30, -34], [44, -26], [52, -34], [50, -19]];
    for (const [a, c] of [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [1, 2]]) el("line", { class: "sc-ink", x1: n[a][0], y1: n[a][1], x2: n[c][0], y2: n[c][1] }, b);
    for (const [u, v] of n) el("circle", { class: "sc-node", cx: u, cy: v, r: 2.2 }, b);
  } else if (kind === "engineering") {  // </> and code lines
    L("10,-33 5,-27 10,-21"); L("22,-33 27,-27 22,-21"); el("line", { class: "sc-ink", x1: 18, y1: -34, x2: 14, y2: -20 }, b);
    for (let k = 0; k < 4; k++) el("line", { class: "sc-ink", x1: 33, y1: -34 + k * 5, x2: 33 + 22 - (k % 2) * 8, y2: -34 + k * 5 }, b);
  } else if (kind === "marketing") {    // bars rising + an arrow
    for (let k = 0; k < 5; k++) el("rect", { class: "sc-board-face", x: 8 + k * 9, y: -18 - (4 + k * 3), width: 6, height: 4 + k * 3 }, b);
    L(`8,-26 22,-30 34,-29 52,-37`); L(`47,-37 52,-37 51,-32`);
  } else if (kind === "operations") {   // checklist
    for (let k = 0; k < 4; k++) { el("rect", { class: "sc-board-face", x: 7, y: -36 + k * 5.5, width: 3.6, height: 3.6 }, b);
      el("line", { class: "sc-ink", x1: 14, y1: -34.2 + k * 5.5, x2: 14 + 30 - (k % 2) * 9, y2: -34.2 + k * 5.5 }, b);
      if (k < 3) L(`7.6,-34.4 ${f1(8.8)},${f1(-33 + k * 5.5)} 10.4,${f1(-35.6 + k * 5.5)}`); }
  } else if (kind === "hq") {           // the sales funnel
    for (let k = 0; k < 4; k++) el("rect", { class: "sc-board-face", x: 10 + k * 5, y: -36 + k * 5, width: w - 20 - k * 10, height: 4 }, b);
  } else if (kind === "call") {         // waveform
    L(`5,-27 10,-27 13,-33 16,-21 19,-31 22,-24 25,-27 30,-27 33,-35 36,-19 39,-30 42,-27 ${w - 5},-27`);
  } else if (kind === "media") {        // 11 Nov 2026: the Media room in SKULL's pixel look - a pixel skull, a
    // stepped 10-block progress bar of the video being made (real progress), a blinking REC dot, a pixel playhead
    const SK = ["01111110", "11111111", "10011001", "10011001", "11100111", "01111110", "01011010"];
    SK.forEach((row, j) => [...row].forEach((c, i) => { if (c === "1")
      el("rect", { class: "sc-px", x: 5 + i * 2, y: -37 + j * 2, width: 2, height: 2 }, b); }));
    el("rect", { class: "sc-px-v", x: 7, y: -22, width: 12, height: 2 }, b);             // violet offset shadow
    el("rect", { class: "sc-board-face sc-px-frame", x: 24, y: -37, width: w - 28, height: 13 }, b);
    const done = pct == null ? 0 : Math.max(0, Math.min(10, Math.round(pct / 10)));
    for (let k = 0; k < 10; k++)
      el("rect", { class: k < done ? "sc-px-v" : "sc-px-off", x: 25.5 + k * 3.3, y: -22, width: 2.6, height: 3 }, b);
    el("rect", { class: "sc-px-head", x: 26, y: -35, width: 1.6, height: 9 }, b);       // playhead, moves in steps
    el("rect", { class: "sc-rec", x: w - 8, y: -36, width: 2.4, height: 2.4 }, b);      // REC
    for (let k = 0; k < 3; k++) el("rect", { class: "sc-px", x: 30 + k * 7, y: -31 + (k % 2) * 2, width: 5, height: 2 }, b);
  } else {                              // sticky notes + lines
    for (const [u, v] of [[6, -36], [19, -36], [6, -26], [19, -26]]) el("rect", { class: "sc-note", x: u, y: v, width: 10, height: 8 }, b);
    for (let k = 0; k < 3; k++) el("line", { class: "sc-ink", x1: 34, y1: -33 + k * 6, x2: w - 6 - (k % 2) * 6, y2: -33 + k * 6 }, b);
  }
  el("line", { class: "sc-ink", x1: 2, y1: -12.5, x2: w - 2, y2: -12.5 }, b);   // marker tray
  return b;
}
function windowsY(g, x, y, n, w = 26) {
  const wy = onWallY(g, x, y, "sc-window");
  for (let k = 0; k < n; k++) {
    const u = k * (w + 6);
    el("rect", { x: u, y: -39, width: w, height: 24, class: "sc-glass" }, wy);
    el("line", { x1: u + w / 2, y1: -39, x2: u + w / 2, y2: -15, class: "sc-line" }, wy);
    el("line", { x1: u, y1: -27, x2: u + w, y2: -27, class: "sc-line" }, wy);
    el("line", { x1: u + 3, y1: -36, x2: u + 8, y2: -31, class: "sc-shine" }, wy);
  }
}
function windowsX(g, x, y, n, w = 26) {
  const wx = onWallX(g, x, y, "sc-window");
  for (let k = 0; k < n; k++) {
    const u = k * (w + 6);
    el("rect", { x: u, y: -44, width: w, height: 26, class: "sc-glass" }, wx);
    el("line", { x1: u + w / 2, y1: -44, x2: u + w / 2, y2: -18, class: "sc-line" }, wx);
    el("line", { x1: u, y1: -31, x2: u + w, y2: -31, class: "sc-line" }, wx);
  }
}
function doorX(g, x, y) {                     // a door drawn on a left wall's face
  const dx = onWallX(g, x, y, "sc-doorface");
  el("rect", { x: 0, y: -42, width: 22, height: 42, class: "sc-door-leaf" }, dx);
  el("circle", { cx: 18, cy: -20, r: 1.2, class: "sc-knob" }, dx);
}
function clockY(g, x, y) {
  const wc = onWallY(g, x, y, "sc-clock");
  el("circle", { cx: 0, cy: -48, r: 5, class: "sc-board-face" }, wc);
  el("path", { d: "M0,-48 l0,-3.4 M0,-48 l2.6,1.4", class: "sc-ink" }, wc);
}

// ---------------------------------------------------------------- the building
export class OfficeFloor {
  constructor(svg, { onSelectDept, onSelectJob, onSelectView } = {}) {
    this.svg = svg;
    this.onSelectView = onSelectView || (() => {});
    this.onSelectDept = onSelectDept || (() => {});
    this.onSelectJob = onSelectJob || (() => {});
    this.sig = "";
    this.rooms = new Map();          // dept key -> {g, bbox, line, desks: Map(jobKey -> g), head, more}
    this.prev = new Map();           // dept key -> previous state (the one-off "done" tick)
    this.prevJob = new Map();        // job key -> {running, last_ok} of the previous poll (task transitions)
    this.selected = null;
    this.selectedJob = null;
    this.vb = { x: -400, y: -100, w: 1200, h: 800 };
    this.insets = { l: 0, r: 0, t: 0, b: 0 };   // screen px the panels cover (set by the page) - fit() avoids them
    this.content = null;
    svg.classList.add("scene");
    defs(svg);
    this.layer = el("g", { class: "layer" }, svg);
    this._interaction();
  }

  // the seats of a department: the jobs that matter most first (running, failed, important), then by name
  _seated(d) {
    const jobs = [...(d.jobs || [])];
    const rank = (j) => (j.running ? 0 : j.last_ok === false ? 1 : j.important ? 2 : 3);
    jobs.sort((a, b) => rank(a) - rank(b) || String(a.key).localeCompare(String(b.key)));
    return jobs.slice(0, SEATS);
  }
  _signature(depts) {
    return JSON.stringify(depts.map((d) => [d.key, d.label, this._seated(d).map((j) => j.key), (d.jobs || []).length]));
  }

  _plan(depts) {
    const council = depts.find((d) => d.key === "council");
    const free = RING.filter(([c, r]) => !Object.values(PREF).some(([pc, pr]) => pc === c && pr === r && depts.some((d) => PREF[d.key] && PREF[d.key][0] === c && PREF[d.key][1] === r)));
    const cells = [{ c: 1, r: 1, sc: 2, sr: 2, kind: "collab", d: council || null }, ...SHARED.map((s) => ({ ...s, sc: 1, sr: 1 }))];
    const taken = new Set();
    const extra = [];
    for (const d of depts) {
      if (d === council) continue;
      const p = PREF[d.key];
      if (p && !taken.has(p.join())) { taken.add(p.join()); cells.push({ c: p[0], r: p[1], sc: 1, sr: 1, kind: "dept", d }); }
      else extra.push(d);
    }
    for (const d of extra) {                       // departments the plan does not know yet: the next free ring slot
      const slot = RING.find((s) => !taken.has(s.join()));
      if (slot) { taken.add(slot.join()); cells.push({ c: slot[0], r: slot[1], sc: 1, sr: 1, kind: "dept", d }); }
      else { const n = cells.filter((c) => c.r >= 4).length; cells.push({ c: n % 4, r: 4 + Math.floor(n / 4), sc: 1, sr: 1, kind: "dept", d }); }
    }
    const decor = ["lounge", "library"];
    RING.filter((s) => !taken.has(s.join())).forEach(([c, r], k) => cells.push({ c, r, sc: 1, sr: 1, kind: decor[k % 2] }));
    void free;
    const rows = Math.max(4, ...cells.map((c) => c.r + c.sr));
    // the added rows are a whole wing: any cell no department uses there is a lounge / library, never a hole
    const used = new Set(cells.map((c) => `${c.c},${c.r}`));
    let k2 = 0;
    for (let r = 4; r < rows; r++) for (let c = 0; c < 4; c++) if (!used.has(`${c},${r}`)) cells.push({ c, r, sc: 1, sr: 1, kind: decor[k2++ % 2] });
    for (const c of cells) {
      c.x0 = c.c * (CW + G); c.y0 = c.r * (CD + G);
      c.x1 = c.x0 + c.sc * CW + (c.sc - 1) * G; c.y1 = c.y0 + c.sr * CD + (c.sr - 1) * G;
    }
    return { cells, W: 4 * CW + 3 * G, D: rows * CD + (rows - 1) * G };
  }

  _build(depts) {
    this.layer.replaceChildren();
    this.rooms.clear();
    const { cells, W, D } = this._plan(depts);
    // the floor slab: one building; the corridors are the slab's own floor between the rooms
    const slab = box(this.layer, -M, -M, -SLAB, W + 2 * M, D + 2 * M, SLAB, "sc-slab");
    void slab;
    const corr = el("g", { class: "sc-corridor" }, this.layer);
    for (let c = 1; c < 4; c++) {
      const x = c * (CW + G) - G / 2;
      el("polyline", { class: "sc-corr-line", points: pts([[x, -M + 10, 0], [x, D + M - 10, 0]]) }, corr);
    }
    const rows = Math.round((D + G) / (CD + G));
    for (let r = 1; r < rows; r++) {
      const y = r * (CD + G) - G / 2;
      el("polyline", { class: "sc-corr-line", points: pts([[-M + 10, y, 0], [W + M - 10, y, 0]]) }, corr);
    }
    // the entrance: a mat and an opening in the front edge of the slab, in front of reception
    const rc = cells.find((c) => c.kind === "reception");
    if (rc) quad(corr, [[rc.x0 + 70, D + 4, 0], [rc.x0 + 140, D + 4, 0], [rc.x0 + 140, D + M - 6, 0], [rc.x0 + 70, D + M - 6, 0]], "sc-mat");
    // paint back to front: rooms by their far corner, corridor plants between the rows they sit between
    const items = cells.map((c) => ({ k: c.c + c.r + (c.sc > 1 ? 0.5 : 0), c }));
    for (let c = 0; c < 3; c++) for (let r = 0; r < rows - 1; r++) {
      if ((c === 0 && r === 0) || (c === 1 && r === 1) || (c + r) % 2) continue;      // not inside the collab block, sparse
      items.push({ k: c + r + 1.5, plant: [(c + 1) * (CW + G) - G / 2 - 7, (r + 1) * (CD + G) - G / 2 - 7] });
    }
    items.push({ k: -1, plant: [-M + 8, -M + 8], big: true });
    items.push({ k: 99, plant: [W + M - 26, D + M - 26], big: true });
    items.push({ k: 98, plant: [-M + 6, D + M - 24], big: true });
    items.push({ k: 98, plant: [W + M - 24, -M + 6], big: true });
    items.sort((a, b) => a.k - b.k);
    for (const it of items) {
      if (it.plant) { use(this.layer, it.big ? "sc-bigplant" : "sc-plant", it.plant[0], it.plant[1]); continue; }
      const c = it.c;
      if (c.kind === "dept") this.rooms.set(c.d.key, this._room(c));
      else if (c.kind === "collab") { const r = this._collab(c); if (c.d) this.rooms.set(c.d.key, r); }
      else this._shared(c);
    }
    const corners = [P(-M, -M, H + 60), P(W + M, -M, H + 40), P(W + M, D + M, -SLAB), P(-M, D + M, -SLAB)];
    const xs = corners.map((p) => p[0]), ys = corners.map((p) => p[1]);
    this.content = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  }

  // ---------------------------------------------------------------- room shell
  // tall back wall (along x at y0) and left wall (along y at x0); low half walls at the front (y1) and right (x1)
  // with openings to the corridor
  _shell(g, x0, y0, x1, y1, { frontGap = [0.36, 0.6], rightGap = [0.38, 0.62], tall = H } = {}) {
    const w = x1 - x0, d = y1 - y0;
    quad(g, [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], "floor");
    const tiles = el("g", { class: "sc-tiles" }, g);
    for (let x = x0 + 32; x < x1 - 4; x += 32) el("polyline", { class: "tile", points: pts([[x, y0, 0], [x, y1, 0]]) }, tiles);
    for (let y = y0 + 32; y < y1 - 4; y += 32) el("polyline", { class: "tile", points: pts([[x0, y, 0], [x1, y, 0]]) }, tiles);
    quad(g, [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], "hatch-floor");
    const bw = box(g, x0 - T, y0 - T, 0, w + T, T, tall, "wall");
    bw.querySelector(".sy").setAttribute("class", "wall-in-y");
    const lw = box(g, x0 - T, y0, 0, T, d, tall, "wall");
    lw.querySelector(".sx").setAttribute("class", "wall-in-x");
    el("polyline", { class: "sc-skirt", points: pts([[x0, y1 - 0.5, 0], [x0, y0, 0], [x1, y0, 0]]) }, g);
    return { w, d, front: () => {
      const fa = x0 + w * frontGap[0], fb = x0 + w * frontGap[1];
      for (const [a, b] of [[x0 - T, fa], [fb, x1]]) if (b > a) box(g, a, y1, 0, b - a, T, LOW, "wall low");
      const ra = y0 + d * rightGap[0], rb = y0 + d * rightGap[1];
      for (const [a, b] of [[y0 - T, ra], [rb, y1 + T]]) if (b > a) box(g, x1, a, 0, T, b - a, LOW, "wall low");
    } };
  }
  _sign(g, xc, y0, label, w = 150) {
    const s = onWallY(g, xc - w / 2, y0, "sc-sign");
    el("rect", { x: 0, y: -H + 3, width: w, height: 20, rx: 2, class: "sc-plate" }, s);
    const t = el("text", { x: w / 2, y: -H + 18, class: "room-title sc-sign-text", "text-anchor": "middle" }, s);
    t.textContent = label.toUpperCase();
    // 23 Oct 2026 (the owner: "the room heading is long and comes outside the board"): a long name is set smaller to
    // fit its plate, and never wider than the plate (about 10.5 px a letter at the normal size)
    const room = w - 14, est = label.length * 10.5;
    if (est > room) {
      const size = Math.max(8.5, 13.5 * room / est);
      t.style.fontSize = `${size.toFixed(1)}px`;
      t.style.letterSpacing = ".04em";
      t.setAttribute("y", String(-H + 13 + size / 2.2));
      if (label.length * 10.5 * size / 13.5 > room) {
        t.setAttribute("textLength", String(room));
        t.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
    }
    return t;
  }

  // ---------------------------------------------------------------- one workstation (one real job)
  _station(parent, x, y, j, { back = false, monitors = 1, headset = false } = {}) {
    const dg = el("g", { class: "desk", tabindex: 0, role: "button", "data-job": j.key, "aria-label": `${j.key}: ${j.what || ""}` }, parent);
    const seed = hash(j.key);
    el("ellipse", { class: "sc-sel-ring", cx: f1(P(x + 25, y + (back ? 34 : -10), 0)[0]), cy: f1(P(x + 25, y + (back ? 34 : -10), 0)[1]), rx: 22, ry: 11 }, dg);
    const scr = (mx) => {                              // one monitor; its screen faces the worker
      box(dg, mx + 5, back ? y + 3 : y + 11, 14.2, 2, 2, 3, "sc-stand-r");
      const m = box(dg, mx, back ? y + 1.6 : y + 9.6, 17, 14, 2.4, 11, "sc-monitor");
      void m;
      if (back) {                                      // we see the screen (its +y face)
        const sf = onWallY(dg, mx, y + 4, "sc-screen");
        el("rect", { x: 1.2, y: -26.6, width: 11.6, height: 8.6, class: "scr" }, sf);
        for (let k = 0; k < 3; k++) el("line", { class: "scr-line", x1: 2.6, y1: -24.4 + k * 2.4, x2: 2.6 + 8 - (k % 2) * 3, y2: -24.4 + k * 2.4 }, sf);
      } else {                                         // we see its back: a power light, dark while the job runs
        const [lx, ly] = P(mx + 11.5, y + 12, 19.4);
        el("circle", { class: "sc-led", cx: f1(lx), cy: f1(ly), r: 1.2 }, dg);
      }
    };
    const mons = monitors === 2 ? [x + 3, x + 33] : [x + 4];
    if (!back) {
      use(dg, "sc-chair", x + 18, y - 22);
      const p = person(dg, x + 25, y - 13, seed, { armsParent: null });
      p.arms.remove();
      use(dg, "sc-desk", x, y);
      for (const mx of mons) scr(mx);
      box(dg, x + 19, y + 3, 14.2, 13, 5, 0.8, "sc-kbd");
      box(dg, x + 36, y + 4, 14.2, 3.5, 3.5, 4, "sc-cup");
      dg.appendChild(p.arms);
      p.arms.setAttribute("transform", p.g.getAttribute("transform"));
      if (headset) this._headset(el("g", { transform: p.g.getAttribute("transform") }, dg), p.top);
    } else {
      use(dg, "sc-desk", x, y);
      for (const mx of mons) scr(mx);
      box(dg, x + 19, y + 15, 14.2, 13, 5, 0.8, "sc-kbd");
      if (seed % 3 === 0) use(dg, "sc-docs", x + 37, y + 8, 14.2);
      const p = person(dg, x + 25, y + 34, seed, { back: true });
      use(dg, "sc-chair-r", x + 18, y + 27);
      if (headset) this._headset(el("g", { transform: p.g.getAttribute("transform") }, dg), p.top);
    }
    // the job's marks (only the right one is shown, from real state)
    const [mx, my] = P(x + 25, y + (back ? 34 : -13), 62);
    xMark(dg, mx + 10, my);
    xMark(dg, mx + 10, my, "sc-xflash");
    checkMark(dg, mx + 10, my, "sc-done");
    const t = el("title", {}, dg);
    t.textContent = `${j.key} - ${j.what || ""}`;
    return dg;
  }
  _headset(g, [hx, hy]) {
    el("path", { class: "sc-headset", d: `M${f1(hx - 8.6)},${f1(hy + 9)} A8.8,8.8 0 0 1 ${f1(hx + 8.6)},${f1(hy + 9)}` }, g);
    el("rect", { class: "sc-hair", x: f1(hx - 10), y: f1(hy + 6.5), width: 3, height: 5, rx: 1 }, g);
    el("rect", { class: "sc-hair", x: f1(hx + 7), y: f1(hy + 6.5), width: 3, height: 5, rx: 1 }, g);
  }

  // ---------------------------------------------------------------- a department room
  _room(cell) {
    const { d, x0, y0, x1, y1 } = cell;
    const g = el("g", { class: "room", tabindex: 0, role: "button", "data-key": d.key, "data-dept": d.key,
                        "aria-label": `${d.label} department` }, this.layer);
    const sh = this._shell(g, x0, y0, x1, y1);
    const W = x1 - x0;
    const kind = { trading: "trading", research: "research", engineering: "engineering", marketing: "marketing",
                   operations: "operations", hq: "hq", call_center: "call", accounts: "marketing", content: "media", media: "media" }[d.key] || "notes";
    // back wall: board, the sign, windows, a clock; left wall: windows and a door
    // 11 Nov 2026: the Media room's board shows the real progress of the video being made ("55% - making the video")
    const pctM = kind === "media" ? Number((String(d.detail || "").match(/(\d{1,3})%/) || [])[1] ?? NaN) : NaN;
    board(g, x0 + 8, y0, kind, 62, Number.isFinite(pctM) ? pctM : null);
    windowsY(g, x1 - 64, y0, 2, 24);
    const title = this._sign(g, x0 + W / 2 + 6, y0, d.label || d.key);
    windowsX(g, x0, y0 + 26, 2);
    doorX(g, x0, y1 - 34);
    // furniture against the walls, by department
    const props = {
      research: () => { use(g, "sc-shelf", x0 + 1, y0 + 74); use(g, "sc-plant", x1 - 18, y0 + 6); },
      engineering: () => { use(g, "sc-rack", x1 - 30, y0 + 2); use(g, "sc-rack", x1 - 54, y0 + 2); },
      trading: () => { use(g, "sc-cabinet", x1 - 40, y0 + 2); use(g, "sc-plant", x1 - 16, y0 + 6); },
      tenders: () => { use(g, "sc-cabinet", x1 - 40, y0 + 2); use(g, "sc-cabinet", x1 - 72, y0 + 2); },
      operations: () => { use(g, "sc-storage", x1 - 62, y0 + 2); use(g, "sc-shelf", x0 + 1, y0 + 74); },
      hq: () => { use(g, "sc-cabinet", x1 - 40, y0 + 2); use(g, "sc-plant", x1 - 16, y0 + 6); },
      ecommerce: () => { use(g, "sc-storage", x1 - 62, y0 + 2); use(g, "sc-parcels", x1 - 40, y1 - 34); },
      content: () => { use(g, "sc-shelf-y", x1 - 60, y0 + 1); use(g, "sc-tripod", x1 - 30, y1 - 30); },
      media: () => { use(g, "sc-tripod", x1 - 30, y1 - 30); use(g, "sc-shelf-y", x1 - 60, y0 + 1); },
      call_center: () => { use(g, "sc-cabinet", x1 - 40, y0 + 2); use(g, "sc-plant", x1 - 16, y0 + 6); },
      marketing: () => { use(g, "sc-shelf-y", x1 - 60, y0 + 1); use(g, "sc-plant", x1 - 16, y0 + 50); },
      accounts: () => { use(g, "sc-cabinet", x1 - 40, y0 + 2); use(g, "sc-cabinet", x1 - 72, y0 + 2); use(g, "sc-docs", x1 - 30, y1 - 30); },
    }[d.key] || (() => { use(g, "sc-cabinet", x1 - 40, y0 + 2); });
    props();
    // workstations: back row faces us, front row faces its screens; one seat per real job
    const seated = this._seated(d);
    const desks = new Map();
    const xs = [x0 + 18, x0 + 82, x0 + 146];
    const dual = d.key === "trading" || d.key === "engineering";
    const headset = d.key === "call_center";
    if (!seated.length) {                          // no jobs: empty desks, nobody at them
      use(g, "sc-chair", xs[0] + 18, y0 + 54 - 22); use(g, "sc-desk", xs[0], y0 + 54);
      use(g, "sc-chair", xs[1] + 18, y0 + 54 - 22); use(g, "sc-desk", xs[1], y0 + 54);
      floorText(g, x0 + 24, y1 - 26, "no jobs scheduled", "sc-floor-label");
    }
    seated.forEach((j, k) => {
      const back = k >= 3;
      const dx = xs[k % 3], dy = back ? y0 + 100 : y0 + 54;
      desks.set(j.key, this._station(g, dx, dy, j, { back, monitors: dual ? 2 : 1, headset }));
    });
    if (seated.length && seated.length <= 3) { use(g, "sc-armchair", x0 + 110, y0 + 118); use(g, "sc-lowtable", x0 + 150, y0 + 122); }
    // the head of the department, standing by the door
    const head = el("g", { class: "head" }, g);
    person(head, x0 + 20, y1 - 18, hash(d.key + "head"), { pose: "stand" });
    use(g, "sc-plant", x1 - 22, y1 - 24);
    let more = null;
    if ((d.jobs || []).length > seated.length) more = floorText(g, x0 + 50, y1 - 8, `+${d.jobs.length - seated.length} more jobs`, "sc-floor-label more");
    if (d.state === "held") floorText(g, x0 + 140, y1 - 8, "ON HOLD", "sc-floor-label");
    sh.front();
    // the live line + flags above the sign (real state only)
    const [lx, ly] = P(x0 + W / 2 + 6, y0 - T, H);
    const line = txt(g, lx, ly - 10, "", "room-line");
    // the flag sits on the wall just past the sign's right end
    const [fx, fy] = P(x0 + W / 2 + 6 + 86, y0 - T, H - 13);
    const flag = el("g", { class: "flag" }, g);
    el("circle", { cx: f1(fx), cy: f1(fy), r: 8 }, flag);
    txt(flag, fx, fy + 4, "!", "");
    xMark(g, fx, fy);
    checkMark(g, fx, fy);
    el("polygon", { class: "outline", points: pts([[x0 - T, y0 - T, 0], [x1 + T, y0 - T, 0], [x1 + T, y1 + T, 0], [x0 - T, y1 + T, 0]]) }, g);
    const tt = el("title", {}, g);
    tt.textContent = d.label || d.key;
    return { g, bbox: this._bbox(x0, y0, x1, y1), title, line, desks, head, more, tt };
  }
  _bbox(x0, y0, x1, y1) {
    const cs = [P(x0 - T, y0 - T, H + 30), P(x1, y0 - T, H), P(x1, y1, 0), P(x0 - T, y1, 0), P(x0 - T, y1, H)];
    const xs = cs.map((c) => c[0]), ys = cs.map((c) => c[1]);
    return { x: Math.min(...xs) - 20, y: Math.min(...ys) - 10, w: Math.max(...xs) - Math.min(...xs) + 40, h: Math.max(...ys) - Math.min(...ys) + 20 };
  }

  // ---------------------------------------------------------------- the collaboration space (the council's room)
  _collab(cell) {
    const { d, x0, y0, x1, y1 } = cell;
    const g = el("g", { class: d ? "room sc-collab" : "sc-shared sc-collab", tabindex: d ? 0 : null, role: d ? "button" : null,
                        "data-key": d ? d.key : null, "data-dept": d ? d.key : null,
                        "aria-label": d ? `${d.label} - collaboration space` : "Collaboration space" }, this.layer);
    const sh = this._shell(g, x0, y0, x1, y1, { frontGap: [0.3, 0.42], rightGap: [0.44, 0.56] });
    const W = x1 - x0, D = y1 - y0;
    // a big whiteboard with notes and a chart, windows, the sign
    const wb = onWallY(g, x0 + 24, y0, "sc-board sc-link");
    wb.setAttribute("data-view", "graph"); wb.setAttribute("tabindex", "0"); wb.setAttribute("role", "button");
    wb.setAttribute("aria-label", "The office map - the knowledge graph");
    el("title", {}, wb).textContent = "The office map: how every department, job, store and channel connects (click)";
    el("rect", { x: 0, y: -44, width: 120, height: 32, class: "sc-board-face" }, wb);
    for (const [u, v] of [[8, -40], [22, -40], [36, -40], [8, -29], [22, -29]]) el("rect", { class: "sc-note", x: u, y: v, width: 11, height: 8 }, wb);
    el("polyline", { class: "sc-ink", points: "56,-18 68,-26 80,-22 94,-34 112,-38" }, wb);
    el("line", { class: "sc-ink", x1: 54, y1: -40, x2: 54, y2: -16 }, wb);
    el("line", { class: "sc-ink", x1: 54, y1: -16, x2: 114, y2: -16 }, wb);
    el("line", { class: "sc-ink", x1: 4, y1: -9, x2: 116, y2: -9 }, wb);
    windowsY(g, x0 + W - 150, y0, 3, 24);
    const title = this._sign(g, x0 + W / 2 - 10, y0, "Collaboration space", 200);
    windowsX(g, x0, y0 + 24, 3, 24);
    use(g, "sc-shelf", x0 + 1, y0 + 120);
    use(g, "sc-sofa-x", x0 + 8, y0 + 196);
    use(g, "sc-lowtable", x0 + 40, y0 + 212);
    use(g, "sc-bigplant", x1 - 34, y0 + 8);
    use(g, "sc-plant", x0 + 8, y0 + 98);
    use(g, "sc-cabinet", x1 - 74, y0 + 2);
    // the presenter (the council's head) at the whiteboard
    const head = el("g", { class: "head" }, g);
    person(head, x0 + 150, y0 + 24, hash((d ? d.key : "collab") + "head"), { pose: "stand" });
    // the meeting table with chairs on a rug; the council's real jobs sit at it
    const tx = x0 + 165, ty = y0 + 124, rx = 74, ry = 38;
    quad(g, [[tx - 120, ty - 72, 0], [tx + 120, ty - 72, 0], [tx + 120, ty + 72, 0], [tx - 120, ty + 72, 0]], "sc-rug");
    quad(g, [[tx - 114, ty - 66, 0], [tx + 114, ty - 66, 0], [tx + 114, ty + 66, 0], [tx - 114, ty + 66, 0]], "sc-rug-in");
    const seats = [];
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * 2 * Math.PI;
      seats.push({ a, x: tx + Math.cos(a) * (rx + 13), y: ty + Math.sin(a) * (ry + 13) });
    }
    const far = seats.filter((s) => Math.sin(s.a) < -0.1 || (Math.cos(s.a) < -0.8)), near = seats.filter((s) => !far.includes(s));
    const seated = d ? this._seated(d) : [];
    const desks = new Map();
    const chairOf = (s) => (Math.sin(s.a) < -0.5 ? "sc-mc-n" : Math.sin(s.a) > 0.5 ? "sc-mc-s" : Math.cos(s.a) < 0 ? "sc-mc-w" : "sc-mc-e");
    let n = 0;
    const seatAt = (s, front) => {
      const j = seated[n++];
      if (!j) { use(g, chairOf(s), s.x - 6, s.y - 6); return; }
      const dg = el("g", { class: "desk", tabindex: 0, role: "button", "data-job": j.key, "aria-label": `${j.key}: ${j.what || ""}` }, g);
      use(dg, chairOf(s), s.x - 6, s.y - 6);
      person(dg, s.x, s.y, hash(j.key), { back: !front });
      const [mx, my] = P(s.x, s.y, 58);
      xMark(dg, mx + 10, my); xMark(dg, mx + 10, my, "sc-xflash"); checkMark(dg, mx + 10, my, "sc-done");
      const t = el("title", {}, dg); t.textContent = `${j.key} - ${j.what || ""}`;
      desks.set(j.key, dg);
    };
    far.sort((a, b) => (a.x + a.y) - (b.x + b.y)).forEach((s) => seatAt(s, true));
    // the table: a post, a thick oval top, papers and a laptop on it
    box(g, tx - 3, ty - 3, 0, 6, 6, 13, "sc-post");
    flatEllipse(g, tx, ty, 0, 22, 12, "sc-table-foot");
    ovalTop(g, tx, ty, 15, rx, ry, 3);
    use(g, "sc-docs", tx - 30, ty - 10, 15);
    use(g, "sc-docs", tx + 22, ty + 4, 15);
    box(g, tx - 6, ty - 4, 15, 16, 11, 0.8, "sc-kbd");
    near.sort((a, b) => (a.x + a.y) - (b.x + b.y)).forEach((s) => seatAt(s, false));
    // the lounge corner: rug, sofa, armchairs, low table, lamp
    // the coffee corner (moved here when Accounts took its room): counter, machine, cups, two stools
    const kx = x0 + W - 150, ky = y0 + 150;
    box(g, kx, ky, 0, 110, 20, 22, "sc-counter");
    use(g, "sc-machine", kx + 8, ky + 3, 22); use(g, "sc-machine", kx + 28, ky + 3, 22);
    for (const cx of [56, 64, 72]) box(g, kx + cx, ky + 8, 22, 4, 4, 5, "sc-cup");
    { const fr = onWallY(g, kx, ky + 20, "sc-sign");
      const ct = el("text", { x: 55, y: -8.5, class: "sc-sign-text sc-counter-text", "text-anchor": "middle" }, fr); ct.textContent = "COFFEE"; }
    use(g, "sc-stool", kx + 30, ky + 38); use(g, "sc-stool", kx + 70, ky + 38);
    const lx = x0 + 290, ly = y0 + 226;
    quad(g, [[lx - 10, ly - 10, 0], [lx + 150, ly - 10, 0], [lx + 150, ly + 130, 0], [lx - 10, ly + 130, 0]], "sc-rug");
    quad(g, [[lx - 4, ly - 4, 0], [lx + 144, ly - 4, 0], [lx + 144, ly + 124, 0], [lx - 4, ly + 124, 0]], "sc-rug-in");
    use(g, "sc-lamp", lx + 6, ly + 6);
    use(g, "sc-sofa", lx + 34, ly + 10);
    use(g, "sc-lowtable", lx + 48, ly + 58);
    use(g, "sc-plant", lx + 60, ly + 58, 10);
    use(g, "sc-armchair", lx + 20, ly + 92);
    use(g, "sc-armchair", lx + 90, ly + 92);
    // THE STORAGE ROOM (18 Oct 2026): links, apps, accounts and connections - click it to open the storage room
    this._storage(g, x0 + 4, y0 + 268, x0 + 170, y1 - 4);
    let more = null;
    if (d && (d.jobs || []).length > seated.length) more = floorText(g, x0 + 180, y1 - 26, `+${d.jobs.length - seated.length} more jobs`, "sc-floor-label more");
    floorText(g, x0 + 196, y1 - 10, d ? `${(d.label || "council").toUpperCase()} MEETS HERE` : "", "sc-floor-label");
    sh.front();
    const [qx, qy] = P(x0 + W / 2 - 10, y0 - T, H);
    const line = txt(g, qx, qy - 10, "", "room-line");
    const flag = el("g", { class: "flag" }, g);
    const [gx, gy] = P(x0 + W / 2 - 10 + 112, y0 - T, H - 13);
    el("circle", { cx: f1(gx), cy: f1(gy), r: 8 }, flag);
    txt(flag, gx, gy + 4, "!", "");
    xMark(g, gx, gy);
    checkMark(g, gx, gy);
    el("polygon", { class: "outline", points: pts([[x0 - T, y0 - T, 0], [x1 + T, y0 - T, 0], [x1 + T, y1 + T, 0], [x0 - T, y1 + T, 0]]) }, g);
    const tt = el("title", {}, g);
    tt.textContent = d ? d.label : "Collaboration space";
    void D;
    return { g, bbox: this._bbox(x0, y0, x1, y1), title, line, desks, head, more, tt };
  }

  // a small walled room with shelves, boxes and a server cabinet; the whole room is one button (#/storage)
  _storage(parent, x0, y0, x1, y1) {
    const g = el("g", { class: "sc-storage sc-link", "data-view": "storage", tabindex: 0, role: "button",
                        "aria-label": "Storage room - links, apps, accounts and connection tests" }, parent);
    const Hs = H, w = x1 - x0;                       // full height: the sign sits above the 48-high shelves
    quad(g, [[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], "floor sc-store-floor");
    const bw = box(g, x0, y0 - T, 0, w, T, Hs, "wall");
    bw.querySelector(".sy").setAttribute("class", "wall-in-y");
    const s1 = onWallY(g, x0 + w / 2 - 50, y0, "sc-sign");
    el("rect", { x: 0, y: -Hs + 4, width: 100, height: 18, rx: 2, class: "sc-plate" }, s1);
    const t = el("text", { x: 50, y: -Hs + 17.5, class: "room-title sc-sign-text", "text-anchor": "middle" }, s1);
    t.textContent = "STORAGE";
    use(g, "sc-shelf-y", x0 + 6, y0 + 1);
    use(g, "sc-shelf-y", x0 + 62, y0 + 1);
    use(g, "sc-rack", x1 - 28, y0 + 2);
    use(g, "sc-parcels", x0 + 14, y0 + 44);
    use(g, "sc-cabinet", x0 + 70, y0 + 46);
    use(g, "sc-parcels", x1 - 44, y1 - 34);
    floorText(g, x0 + 10, y1 - 10, "STORAGE ROOM - click", "sc-floor-label");
    for (const [a, b] of [[x0, x0 + w * 0.42], [x0 + w * 0.7, x1]]) box(g, a, y1, 0, b - a, T, LOW, "wall low");
    box(g, x1, y0 - T, 0, T, y1 - y0 + 2 * T, LOW, "wall low");
    el("polygon", { class: "outline", points: pts([[x0, y0 - T, 0], [x1 + T, y0 - T, 0], [x1 + T, y1 + T, 0], [x0, y1 + T, 0]]) }, g);
    el("title", {}, g).textContent = "Storage room: every link, app, account and connection test (click)";
    return g;
  }

  // ---------------------------------------------------------------- shared spaces: furniture only, nobody invented
  _shared(cell) {
    const { kind, x0, y0, x1, y1 } = cell;
    const g = el("g", { class: `sc-shared sc-${kind}` }, this.layer);
    const sh = this._shell(g, x0, y0, x1, y1, kind === "reception" ? { frontGap: [0.3, 0.62] } : {});
    const W = x1 - x0;
    if (kind === "reception") {
      windowsY(g, x0 + 16, y0, 2);
      this._sign(g, x0 + W / 2 + 30, y0, "Adris", 90);
      windowsX(g, x0, y0 + 26, 2);
      use(g, "sc-sofa-x", x0 + 8, y0 + 92);
      use(g, "sc-lowtable", x0 + 40, y0 + 108);
      use(g, "sc-plant", x0 + 8, y0 + 8);
      use(g, "sc-bigplant", x1 - 30, y0 + 8);
      // the L-shaped counter with its lettering, a monitor and a bell on it, an empty chair behind it
      use(g, "sc-chair", x0 + 124, y0 + 42);
      box(g, x0 + 160, y0 + 34, 0, 20, 46, 22, "sc-counter");
      box(g, x0 + 88, y0 + 80, 0, 92, 20, 22, "sc-counter");
      box(g, x0 + 112, y0 + 72, 22, 14, 2.4, 11, "sc-monitor");
      box(g, x0 + 152, y0 + 85, 22, 4, 4, 2, "sc-cup");
      const fr = onWallY(g, x0 + 88, y0 + 100, "sc-sign");
      const t = el("text", { x: 46, y: -8.5, class: "sc-sign-text sc-counter-text", "text-anchor": "middle" }, fr);
      t.textContent = "RECEPTION";
      use(g, "sc-plant", x1 - 22, y1 - 26);
    } else if (kind === "coffee") {
      board(g, x1 - 76, y0, "notes", 60);
      windowsX(g, x0, y0 + 30, 2);
      box(g, x0 + 10, y0 + 4, 0, 130, 24, 22, "sc-counter");
      use(g, "sc-machine", x0 + 20, y0 + 6, 22);
      use(g, "sc-machine", x0 + 42, y0 + 6, 22);
      for (const cx of [72, 80, 88]) box(g, x0 + cx, y0 + 14, 22, 4, 4, 5, "sc-cup");
      box(g, x0 + 100, y0 + 10, 22, 26, 14, 2, "sc-tray");
      const fr = onWallY(g, x0 + 10, y0 + 28, "sc-sign");
      const t = el("text", { x: 65, y: -8.5, class: "sc-sign-text sc-counter-text", "text-anchor": "middle" }, fr);
      t.textContent = "COFFEE";
      use(g, "sc-fridge", x1 - 30, y0 + 2);
      for (const sx of [24, 54, 84, 114]) use(g, "sc-stool", x0 + sx, y0 + 46);
      for (const [tx, ty] of [[x0 + 60, y0 + 112], [x0 + 150, y0 + 104]]) {
        use(g, "sc-mc-w", tx - 30, ty - 6); use(g, "sc-mc-e", tx + 16, ty - 6);
        use(g, "sc-cafetable", tx, ty);
      }
      use(g, "sc-cooler", x0 + 8, y1 - 30);
      use(g, "sc-plant", x1 - 22, y1 - 26);
    } else if (kind === "lounge") {
      windowsY(g, x0 + 20, y0, 3);
      this._sign(g, x0 + W / 2, y0, "Lounge", 90);
      use(g, "sc-sofa", x0 + 50, y0 + 60);
      use(g, "sc-lowtable", x0 + 64, y0 + 104);
      use(g, "sc-armchair", x0 + 40, y0 + 140); use(g, "sc-armchair", x0 + 110, y0 + 140);
      use(g, "sc-bigplant", x1 - 30, y0 + 8); use(g, "sc-lamp", x0 + 14, y0 + 14);
    } else if (kind === "library") {
      this._sign(g, x0 + W / 2, y0, "Library", 90);
      use(g, "sc-shelf-y", x0 + 10, y0 + 1); use(g, "sc-shelf-y", x0 + 70, y0 + 1); use(g, "sc-shelf-y", x0 + 130, y0 + 1);
      use(g, "sc-armchair", x0 + 60, y0 + 110); use(g, "sc-lamp", x0 + 30, y0 + 100);
      use(g, "sc-bigplant", x1 - 30, y1 - 40);
    }
    sh.front();
  }

  // ---------------------------------------------------------------- live update
  update(state) {
    const depts = (state && state.departments) || [];
    const sig = this._signature(depts);
    const first = !this.content;
    if (sig !== this.sig) {
      this.sig = sig;
      this._build(depts);
      if (first) this.fit();
    }
    for (const d of depts) {
      const room = this.rooms.get(d.key);
      if (!room) continue;
      const cls = STATE_CLASS[d.state] || "st-unknown";
      const before = this.prev.get(d.key);
      const g = room.g;
      for (const c of Object.values(STATE_CLASS)) g.classList.toggle(c, c === cls);
      g.classList.toggle("selected", this.selected === d.key);
      if (before !== undefined && before !== d.state) {
        if (d.state === "done") { g.classList.remove("justdone"); void g.getBBox(); g.classList.add("justdone"); }
        if (d.state === "needs you") { g.classList.remove("pulse"); void g.getBBox(); g.classList.add("pulse"); }
      }
      this.prev.set(d.key, d.state);
      const stateWord = d.state || "unknown";
      room.line.textContent = (d.members && d.members.length ? `team of ${d.members.length}: ${d.members.join(", ")} · ` : "") +
        `${stateWord}${d.running ? " - " + d.running : ""} · ${d.jobs_total ?? "?"} jobs` +
        (d.jobs_failed_24h ? ` · ${d.jobs_failed_24h} failed 24h` : "");
      room.tt.textContent = `${d.label}: ${stateWord}${d.detail ? " - " + d.detail : ""}`;
      g.setAttribute("aria-label", `${d.label} department, ${stateWord}${d.detail ? ", " + d.detail : ""}`);
      let deskRunning = false;
      for (const j of d.jobs || []) {
        const dg = room.desks.get(j.key);
        const was = this.prevJob.get(j.key);
        this.prevJob.set(j.key, { running: !!j.running, last_ok: j.last_ok });
        if (!dg) continue;
        dg.classList.toggle("running", !!j.running);
        dg.classList.toggle("failed", j.last_ok === false);
        dg.classList.toggle("selected", this.selectedJob === j.key);
        if (j.running) deskRunning = true;
        if (was) {                                     // task transitions, only from real changes between two polls
          if (was.running && !j.running && j.last_ok === true) this._flash(dg, "justdone");
          if (was.last_ok !== false && j.last_ok === false) this._flash(dg, "justfailed");
        }
      }
      // the head gestures when the department works and no seated job explains it
      room.head.classList.toggle("running", d.state === "working" && !deskRunning);
    }
  }
  _flash(g, cls) {
    g.classList.remove(cls); void g.getBBox(); g.classList.add(cls);
    setTimeout(() => g.classList.remove(cls), 5000);
  }

  // ---------------------------------------------------------------- selection
  select(key, jobKey = null) {
    this.selected = key;
    this.selectedJob = jobKey;
    for (const [k, r] of this.rooms) {
      r.g.classList.toggle("selected", k === key);
      for (const [jk, dg] of r.desks) dg.classList.toggle("selected", jk === jobKey);
    }
  }
  roomOfJob(jobKey) {
    for (const [k, r] of this.rooms) if (r.desks.has(jobKey)) return k;
    return null;
  }

  // ---------------------------------------------------------------- camera
  _apply() {
    if (this._raf) return;                        // one viewBox write per frame, however many events arrive
    this._raf = requestAnimationFrame(() => {
      this._raf = 0;
      const v = this.vb;
      const ppu = (this.svg.getBoundingClientRect().width || 1200) / v.w;
      this.svg.classList.toggle("far", ppu < 0.95);
      this.svg.setAttribute("viewBox", `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
    });
  }
  _moving() {                                     // while panning / zooming: no animations, cheaper rendering
    const wrap = this.svg.parentElement;
    wrap.classList.add("moving");
    clearTimeout(this._mt);
    this._mt = setTimeout(() => wrap.classList.remove("moving"), 180);
  }
  // frame a world box inside the part of the screen the panels leave free
  _frameBox(b, pad = 20) {
    const r = this.svg.getBoundingClientRect();
    const Wp = r.width || 1200, Hp = r.height || 800;
    const I = this.insets;
    const aw = Math.max(200, Wp - I.l - I.r), ah = Math.max(160, Hp - I.t - I.b);
    const bw = b.w + pad * 2, bh = b.h + pad * 2;
    const s = Math.min(aw / bw, ah / bh);          // px per world unit
    const vw = Wp / s, vh = Hp / s;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;  // world centre -> the centre of the free area
    const fx = (I.l + aw / 2) / s, fy = (I.t + ah / 2) / s;
    this.vb = { x: cx - fx, y: cy - fy, w: vw, h: vh };
    this._apply();
  }
  fit() { if (this.content) this._frameBox(this.content, 10); }
  frame() {
    const r = this.selected && this.rooms.get(this.selected);
    if (r) this._frameBox(r.bbox, 20); else this.fit();
  }
  zoom(f, cx = null, cy = null) {
    const v = this.vb;
    const nx = cx ?? v.x + v.w / 2, ny = cy ?? v.y + v.h / 2;
    const w = Math.min(Math.max(v.w * f, 160), 9000), h = w * (v.h / v.w);
    const k = w / v.w;
    this.vb = { x: nx - (nx - v.x) * k, y: ny - (ny - v.y) * k, w, h };
    this._apply();
  }
  pan(dx, dy) {
    this.vb.x += dx * this.vb.w; this.vb.y += dy * this.vb.h;
    this._apply();
  }
  _toWorld(clientX, clientY) {
    const r = this.svg.getBoundingClientRect();
    return [this.vb.x + (clientX - r.left) / r.width * this.vb.w, this.vb.y + (clientY - r.top) / r.height * this.vb.h];
  }

  _interaction() {
    const svg = this.svg, wrap = svg.parentElement;
    let drag = null;
    // 23 Oct 2026 (the owner: "I can't zoom on the phone"): two fingers pinch-zoom around their midpoint
    const fingers = new Map();
    let pinch = null;
    const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const mid = () => { const [a, b] = [...fingers.values()]; return [(a.x + b.x) / 2, (a.y + b.y) / 2]; };
    svg.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") {
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size === 2) { drag = null; pinch = { d: spread() }; return; }
      }
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, vx: this.vb.x, vy: this.vb.y, moved: false, id: e.pointerId, r: svg.getBoundingClientRect() };
    });
    svg.addEventListener("pointermove", (e) => {
      if (fingers.has(e.pointerId)) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && fingers.size === 2) {
        const d = spread();
        if (d > 0 && Math.abs(d - pinch.d) > 2) {
          const [mx, my] = mid();
          const [wx, wy] = this._toWorld(mx, my);
          this._moving();
          this.zoom(pinch.d / d, wx, wy);             // fingers apart = closer in
          pinch.d = d;
        }
        return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      if (!drag.moved) { drag.moved = true; svg.setPointerCapture(drag.id); wrap.classList.add("dragging"); }
      const r = drag.r;
      this.vb.x = drag.vx - dx / r.width * this.vb.w;
      this.vb.y = drag.vy - dy / r.height * this.vb.h;
      this._moving();
      this._apply();
    });
    const lift = (e) => { fingers.delete(e.pointerId); if (fingers.size < 2) pinch = null; };
    svg.addEventListener("pointerup", lift);
    svg.addEventListener("pointercancel", lift);
    const end = (e) => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      wrap.classList.remove("dragging");
      if (moved) return;
      const t = e.target.closest ? e.target.closest(".sc-link, .desk, .room") : null;
      this._pick(t);
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", () => { drag = null; wrap.classList.remove("dragging"); });
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const [wx, wy] = this._toWorld(e.clientX, e.clientY);
      this._moving();
      this.zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, wx, wy);
    }, { passive: false });
    svg.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const t = e.target.closest ? e.target.closest(".sc-link, .desk, .room") : null;
      if (t) { e.preventDefault(); e.stopPropagation(); this._pick(t); }
    });
    window.addEventListener("resize", () => this._apply());
  }
  _pick(t) {
    if (!t) return;
    if (t.classList.contains("sc-link")) { this.onSelectView(t.getAttribute("data-view")); return; }
    if (t.classList.contains("desk")) {
      const room = t.closest(".room");
      this.onSelectJob(t.getAttribute("data-job"), room ? room.getAttribute("data-key") : null);
    } else {
      this.onSelectDept(t.getAttribute("data-key"));
    }
  }
}

// a worker's portrait for the agent inspector: the same drawing as on the floor, head and shoulders
export function avatar(seed) {
  const svg = el("svg", { viewBox: "-17 -49 34 38", class: "avatar iso scene", "aria-hidden": "true" });
  person(svg, 0, 0, seed);
  return svg;
}

