// Ảnh xem trước family: dựng khối bằng chính bộ dựng InnoBIM (InnoFamilySolid + manifold), vẽ ra PNG, không cần mở phần mềm.
// Dùng: node scripts/xem-truoc.mjs [--type <tên type>] [--cat <mm>] [--out <thư mục>] <family.json|file.ifa|thư mục> [...]
//   Ghi 2 ảnh cạnh family.json:
//     preview.png    256x256, hình 3D (đúng cỡ ảnh mẫu của InnoBIM); dong-goi-ifa.mjs gói ảnh này vào .ifa (tiêu chí LD18).
//                    Kèm dấu nguồn (chunk tEXt "InnoBimNguon" = sha256 của family.json): kiem-ifa.mjs so để biết ảnh cũ.
//     xem-truoc.png  tờ xem nhanh: mặt bằng | mặt đứng trước | 3D, kèm kích thước bao; KHÔNG gói vào .ifa
//   --type: type để vẽ (mặc định type mặc định của family).
//   --cat: cao độ mặt cắt mặt bằng so với gốc family, mm (mặc định 1200; <= 0: nhìn từ trên, không cắt).
//          Chỉ cắt khi mặt cắt nằm trong chiều cao khối; phần bị cắt tô đậm.
//   File .ifa (vd. thư viện bản cài): phải có --out; ghi <Ten>.preview.png và <Ten>.xem-truoc.png vào đó.
//   Không ghi vào bản cài InnoBIM hay C:\ProgramData\InnoPro.
// Màu: xanh nhạt = vật liệu kính; nét xanh dương = ký hiệu 2D của family (cung mở cửa, tam giác mở...); nét đen = cạnh khối.
// Biến môi trường INNOBIM_VIEWER: như kiem-ifa.mjs.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import zlib from "node:zlib";
import { pathToFileURL } from "node:url";
import { bamNguon, DAU_NGUON } from "./kiem-lod350.mjs";

const VIEWER = process.env.INNOBIM_VIEWER ||
  path.join(os.homedir(), "AppData/Local/InnoBIM/current/viewer/js");
for (const f of ["family/family-expr.js", "solid/solid-profile.js", "family/family-core.js", "family/family-zip.js",
  "family/family-grid.js", "family/family-nest.js", "family/family-stair.js", "family/family-roof.js", "family/family-curtain.js",
  "solid/solid-core.js", "family/family-solid.js"])
  vm.runInThisContext(fs.readFileSync(path.join(VIEWER, f), "utf8"), { filename: f });
const { InnoFamily, InnoFamilyZip, InnoSolid, InnoFamilySolid } = globalThis;
if (!InnoFamily || !InnoSolid || !InnoFamilySolid) { console.error("Không nạp được bộ dựng InnoBIM từ " + VIEWER); process.exit(2); }
{ // InnoSolid.load() dùng import() động, không chạy trong vm: tự nạp manifold rồi attach
  const ns = await import(pathToFileURL(path.join(VIEWER, "vendor/manifold/manifold.js")).href);
  InnoSolid.attach(await (ns.default || ns)());
}
const tplDir = path.join(VIEWER, "family/templates");
for (const f of fs.readdirSync(tplDir).filter(n => n.endsWith(".json")))
  InnoFamily.addTemplate(JSON.parse(fs.readFileSync(path.join(tplDir, f), "utf8")));

// --- tham số dòng lệnh
const argv = process.argv.slice(2);
let typeName, cutMm = 1200, outDir = null;
const inputs = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--type") typeName = argv[++i];
  else if (a === "--cat") cutMm = Number(argv[++i]);
  else if (a === "--out") outDir = argv[++i];
  else if (a.startsWith("--")) { console.error("Tham số lạ: " + a); process.exit(2); }
  else inputs.push(a);
}
if (!inputs.length || !Number.isFinite(cutMm) || (argv.includes("--out") && !outDir) || (argv.includes("--type") && !typeName)) {
  console.error("Dùng: node scripts/xem-truoc.mjs [--type <tên type>] [--cat <mm>] [--out <thư mục>] <family.json|file.ifa|thư mục> ...");
  process.exit(2);
}

const norm = p => path.resolve(p).toLowerCase().replace(/[\\/]+$/, "") + path.sep;
const FORBIDDEN = [path.join(os.homedir(), "AppData/Local/InnoBIM"), "C:/ProgramData/InnoPro",
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "InnoBIM")].filter(Boolean).map(norm);
const forbidden = p => FORBIDDEN.some(f => norm(p).startsWith(f));

function collect(p, out) {
  if (fs.statSync(p).isDirectory()) {
    for (const n of fs.readdirSync(p)) if (n !== "assets" && n !== "node_modules" && !n.startsWith(".")) collect(path.join(p, n), out);
  } else if (path.basename(p).toLowerCase() === "family.json" || /\.ifa$/i.test(p)) out.push(path.resolve(p));
  return out;
}

// ═══ Vẽ: bộ đệm màu + độ sâu, chiếu song song ═══
const SS = 2; // vẽ gấp đôi rồi thu nhỏ để khử răng cưa
const BG = [236, 238, 241], EDGE = [45, 48, 54], CUT = [20, 20, 22], POCHE = [92, 96, 104], SYM = [30, 90, 200], GRID = [205, 208, 213];

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// Hướng nhìn. Hệ trục family: X phải, Y ra sau, Z lên. D: hướng từ vật tới mắt (độ sâu lớn = gần mắt).
function camera(E) {
  const D = unit(E), f = [-D[0], -D[1], -D[2]];
  const R = unit(cross(f, [0, 0, 1])), U = cross(R, f);
  return { R, U, D };
}
const VIEWS = {
  plan: { R: [1, 0, 0], U: [0, 1, 0], D: [0, 0, 1] },
  front: { R: [1, 0, 0], U: [0, 0, 1], D: [0, -1, 0] },
  iso: camera([Math.sin(35 * Math.PI / 180), -Math.cos(35 * Math.PI / 180), Math.tan(28 * Math.PI / 180)]),
};
const LIGHT = unit([-0.35, -0.75, 0.95]);

function canvas(w, h) {
  const c = new Uint8Array(w * h * 3);
  for (let i = 0; i < w * h; i++) c.set(BG, i * 3);
  return { w, h, c, z: new Float32Array(w * h).fill(-Infinity) };
}

// Khớp khung: tỉ lệ + tâm theo hình chiếu của các điểm
function fit(V, pts, w, h, top, margin) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of pts) { const x = dot(p, V.R), y = dot(p, V.U); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!isFinite(x0)) { x0 = y0 = -1; x1 = y1 = 1; }
  const aw = w - 2 * margin, ah = h - top - 2 * margin;
  const s = Math.min(aw / Math.max(x1 - x0, 1e-6), ah / Math.max(y1 - y0, 1e-6));
  const cx = w / 2, cy = top + margin + ah / 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  return p => [cx + (dot(p, V.R) - mx) * s, cy - (dot(p, V.U) - my) * s, dot(p, V.D)];
}

function triangle(cv, a, b, c, col, cutZ) {
  const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  if (Math.abs(area) < 1e-12) return;
  const xa = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), xb = Math.min(cv.w - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
  const ya = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), yb = Math.min(cv.h - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
    const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -1e-9 || w1 < -1e-9 || w2 < -1e-9) continue;
    if (cutZ != null && w0 * a[3] + w1 * b[3] + w2 * c[3] > cutZ) continue;
    const d = w0 * a[2] + w1 * b[2] + w2 * c[2], i = y * cv.w + x;
    if (d > cv.z[i]) { cv.z[i] = d; cv.c.set(col, i * 3); }
  }
}

// Nét dày `wd` px; eps: dung sai độ sâu (null = vẽ đè, không xét che khuất)
function line(cv, p, q, col, wd, eps) {
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.5)), r = (wd - 1) / 2;
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t, d = p[2] + (q[2] - p[2]) * t;
    const xi = Math.floor(x), yi = Math.floor(y);
    if (eps != null) { // thấy khi có điểm trong ô 3x3 không gần mắt hơn nét
      let zmin = Infinity;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = xi + dx, Y = yi + dy;
        zmin = Math.min(zmin, X >= 0 && Y >= 0 && X < cv.w && Y < cv.h ? cv.z[Y * cv.w + X] : -Infinity);
      }
      if (d + eps < zmin) continue;
    }
    for (let Y = Math.floor(y - r); Y <= Math.floor(y + r); Y++) for (let X = Math.floor(x - r); X <= Math.floor(x + r); X++)
      if (X >= 0 && Y >= 0 && X < cv.w && Y < cv.h) cv.c.set(col, (Y * cv.w + X) * 3);
  }
}

// Chữ 5x7 (không dấu); chữ thường vẽ như chữ hoa
const FONT = {
  A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
  Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
  U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
  Y: [17, 17, 17, 10, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31],
  0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14],
  4: [2, 6, 10, 18, 31, 2, 2], 5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8],
  8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
  "-": [0, 0, 0, 31, 0, 0, 0], ".": [0, 0, 0, 0, 0, 12, 12], ",": [0, 0, 0, 0, 12, 4, 8], ":": [0, 12, 12, 0, 12, 12, 0],
  "(": [2, 4, 8, 8, 8, 4, 2], ")": [8, 4, 2, 2, 2, 4, 8], "/": [1, 1, 2, 4, 8, 16, 16], "_": [0, 0, 0, 0, 0, 0, 31],
  "=": [0, 0, 31, 0, 31, 0, 0], "+": [0, 4, 4, 31, 4, 4, 0], "x": [0, 0, 17, 10, 4, 10, 17],
};
const ascii = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
function text(img, W, x, y, s, sc, col) {
  for (const ch of ascii(s)) {
    const g = FONT[ch] || FONT[ch.toUpperCase()];
    if (g) for (let r = 0; r < 7; r++) for (let b = 0; b < 5; b++) if (g[r] >> (4 - b) & 1)
      for (let dy = 0; dy < sc; dy++) for (let dx = 0; dx < sc; dx++) {
        const X = x + b * sc + dx, Y = y + r * sc + dy;
        if (X >= 0 && X < W && Y >= 0 && Y * W * 3 < img.length) img.set(col, (Y * W + X) * 3);
      }
    x += 6 * sc;
  }
}

// ═══ PNG (RGB 8 bit) ═══
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = b => { let c = -1; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length), td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  out.writeUInt32BE(data.length, 0); td.copy(out, 4); out.writeUInt32BE(crc32(td), 8 + data.length);
  return out;
}
// text: { từ khoá: chuỗi latin1 } ghi thành chunk tEXt
function png(w, h, rgb, text = {}) {
  const st = w * 3, raw = Buffer.alloc((st + 1) * h);
  for (let y = 0; y < h; y++) { // mỗi hàng chọn lọc None/Sub/Up cho tổng trị tuyệt đối nhỏ nhất
    const row = rgb.subarray(y * st, (y + 1) * st), up = y ? rgb.subarray((y - 1) * st, y * st) : null;
    let best = null, bf = 0, bs = Infinity;
    for (const f of [0, 1, 2]) {
      const o = Buffer.alloc(st); let s = 0;
      for (let i = 0; i < st; i++) {
        const v = (row[i] - (f === 1 ? (i >= 3 ? row[i - 3] : 0) : f === 2 ? (up ? up[i] : 0) : 0)) & 255;
        o[i] = v; s += v < 128 ? v : 256 - v;
      }
      if (s < bs) { bs = s; best = o; bf = f; }
    }
    raw[y * (st + 1)] = bf; best.copy(raw, y * (st + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    ...Object.entries(text).map(([k, v]) => chunk("tEXt", Buffer.from(k + "\0" + v, "latin1"))), chunk("IEND", Buffer.alloc(0))]);
}

// ═══ Màu theo vật liệu ═══
const PALETTE = [[186, 190, 196], [214, 196, 160], [176, 190, 168], [200, 176, 176], [180, 180, 206], [206, 200, 176]];
function colorOf(F, r) {
  const byId = new Map(), mats = [];
  const walk = (geo, pre) => {
    for (const s of geo?.solids || []) byId.set(pre + s.id, s);
    for (const n of geo?.nest || []) walk(n.geo, pre + n.id + ".");
  };
  walk(r.geo, "");
  return src => {
    const s = byId.get(src) || byId.get(String(src).split(".").pop());
    const mat = s?.mat ?? (String(src).startsWith("m:") ? String(src).slice(2) : null);
    const val = mat != null ? ascii(r.env?.[mat]?.v ?? "") + " " + ascii(mat) : "";
    if (/kinh|glass/i.test(val)) return [168, 206, 228];
    if (/\bgo\b|wood|go_|go-/i.test(val)) return [212, 184, 140];
    if (/gach|brick/i.test(val)) return [200, 140, 116];
    if (mat == null) return PALETTE[0];
    if (!mats.includes(mat)) mats.push(mat);
    return PALETTE[mats.indexOf(mat) % PALETTE.length];
  };
}

// ═══ Lưới tam giác → hình chiếu ═══
function trisOf(mesh, color) {
  const out = [], P = mesh.pos, I = mesh.idx;
  if (!P || !I) return out;
  const srcAt = [];
  for (const g of mesh.groups || []) for (let k = g.start; k < g.start + g.count; k += 3) srcAt[k / 3] = g.src;
  for (let t = 0; t < I.length / 3; t++) {
    const v = [0, 1, 2].map(j => { const i = I[t * 3 + j] * 3; return [P[i], P[i + 1], P[i + 2]]; });
    const n = cross(sub(v[1], v[0]), sub(v[2], v[0]));
    if (Math.hypot(...n) < 1e-14) continue;
    out.push({ v, n: unit(n), col: color(srcAt[t]) });
  }
  return out;
}

// Cạnh cần vẽ: cạnh gấp > 25°, cạnh biên; cạnh viền (bóng) tính theo hướng nhìn
function edgesOf(tris) {
  const key = p => p.map(x => Math.round(x * 1e5)).join(",");
  const map = new Map();
  tris.forEach((t, ti) => {
    for (let j = 0; j < 3; j++) {
      const a = t.v[j], b = t.v[(j + 1) % 3], ka = key(a), kb = key(b);
      if (ka === kb) continue;
      const k = ka < kb ? ka + "|" + kb : kb + "|" + ka;
      let e = map.get(k);
      if (!e) map.set(k, e = { a, b, t: [] });
      e.t.push(ti);
    }
  });
  const cosF = Math.cos(25 * Math.PI / 180);
  return [...map.values()].map(e => ({ a: e.a, b: e.b, n: e.t.map(i => tris[i].n),
    crease: e.t.length !== 2 || dot(tris[e.t[0]].n, tris[e.t[1]].n) < cosF }));
}

// Vẽ một khung nhìn vào cv (đã nhân SS). opt: { cutZ, lines: [[p,q]...] ký hiệu 2D, grid }
function drawView(cv, V, tris, edges, prj, diag, opt) {
  const eps = diag * 0.004; // dung sai độ sâu của nét
  const cutZ = opt.cutZ ?? null;
  if (opt.grid) { // lưới nền (vẽ trước, khối che lên)
    const { z, x0, x1, y0, y1, st } = opt.grid;
    for (let x = x0; x <= x1 + 1e-9; x += st) line(cv, prj([x, y0, z]), prj([x, y1, z]), GRID, SS, null);
    for (let y = y0; y <= y1 + 1e-9; y += st) line(cv, prj([x0, y, z]), prj([x1, y, z]), GRID, SS, null);
    cv.z.fill(-Infinity);
  }
  for (const t of tris) {
    const f = dot(t.n, V.D);
    let col;
    if (f >= 0) { const k = 0.52 + 0.48 * Math.max(0, dot(t.n, LIGHT)); col = t.col.map(c => Math.min(255, Math.round(c * k))); }
    else if (cutZ != null) col = POCHE;  // mặt sau thấy qua mặt cắt = phần bị cắt
    else continue;
    const [a, b, c] = t.v.map(p => [...prj(p), p[2]]);
    triangle(cv, a, b, c, col, cutZ);
  }
  for (const e of edges) {
    const sil = e.n.length === 2 && Math.sign(dot(e.n[0], V.D)) !== Math.sign(dot(e.n[1], V.D));
    if (!e.crease && !sil) continue;
    let a = e.a, b = e.b;
    if (cutZ != null) { // bỏ phần cạnh trên mặt cắt
      if (a[2] > cutZ && b[2] > cutZ) continue;
      if (a[2] > cutZ || b[2] > cutZ) { const t = (cutZ - a[2]) / (b[2] - a[2]), m = a.map((x, i) => x + (b[i] - x) * t); if (a[2] > cutZ) a = m; else b = m; }
    }
    line(cv, prj(a), prj(b), EDGE, SS, eps);
  }
  if (cutZ != null) for (const t of tris) { // đường cắt: giao tam giác với mặt Z = cutZ, nét đậm
    const pts = [];
    for (let j = 0; j < 3; j++) {
      const a = t.v[j], b = t.v[(j + 1) % 3];
      if ((a[2] - cutZ) * (b[2] - cutZ) < 0) { const s = (cutZ - a[2]) / (b[2] - a[2]); pts.push(a.map((x, i) => x + (b[i] - x) * s)); }
    }
    if (pts.length === 2) line(cv, prj(pts[0]), prj(pts[1]), CUT, 2 * SS, null);
  }
  for (const [p, q] of opt.lines || []) line(cv, prj(p), prj(q), SYM, SS, null);
}

function downsample(cv, dst, DW, ox, oy) {
  const w = cv.w / SS, h = cv.h / SS;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
    let s = 0;
    for (let dy = 0; dy < SS; dy++) for (let dx = 0; dx < SS; dx++) s += cv.c[((y * SS + dy) * cv.w + x * SS + dx) * 3 + k];
    dst[((oy + y) * DW + ox + x) * 3 + k] = Math.round(s / (SS * SS));
  }
}

const niceStep = v => { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
const mm = m => Math.round(m * 1000);

// ═══ Một family ═══
function render(fam, F, r, nguon) {
  const b = InnoFamilySolid.build(F, r, { mesh: true });
  const color = colorOf(F, r);
  const tris = trisOf(b.mesh || {}, color);
  const pm = b.planMesh && !b.planMesh.empty ? trisOf(b.planMesh, () => PALETTE[0]) : null;
  const planTris = pm || tris;
  const geoLines = view => (r.geo.lines || []).filter(l => l.view === view)
    .flatMap(l => { const p = l.pts, s = []; for (let i = 0; i + 1 < p.length; i++) s.push([p[i], p[i + 1]]); if (l.closed && p.length > 2) s.push([p[p.length - 1], p[0]]); return s; });
  const linesPlan = geoLines("plan"), linesFront = geoLines("front");
  if (!tris.length && !linesPlan.length) throw Object.assign(new Error("không có khối hay nét nào để vẽ"), { code: "XT01" });

  const all = tris.flatMap(t => t.v);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; // một vòng: lưới lớn không tràn ngăn xếp
  for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
  const diag = all.length ? Math.hypot(...sub(hi, lo)) : 1;
  const cut = cutMm > 0 && all.length && cutMm / 1000 > lo[2] && cutMm / 1000 < hi[2] ? cutMm / 1000 : null;
  const edges = edgesOf(tris), planEdges = pm ? edgesOf(planTris) : edges;
  const isoGrid = () => {
    if (!all.length) return null;
    const st = niceStep(Math.max(hi[0] - lo[0], hi[1] - lo[1], 0.2) / 2), pad = st * 2;
    const f = v => Math.floor(v / st) * st, c = v => Math.ceil(v / st) * st;
    return { z: lo[2], st, x0: f(lo[0] - pad), x1: c(hi[0] + pad), y0: f(lo[1] - pad), y1: c(hi[1] + pad) };
  };

  // preview.png: 3D 256x256
  const P = 256, cvP = canvas(P * SS, P * SS);
  const ptsIso = all.length ? all : linesPlan.flat();
  drawView(cvP, VIEWS.iso, tris, edges, fit(VIEWS.iso, ptsIso, cvP.w, cvP.h, 0, 22 * SS), diag, { grid: isoGrid() });
  const prev = new Uint8Array(P * P * 3);
  downsample(cvP, prev, P, 0, 0);

  // xem-truoc.png: mặt bằng | mặt đứng | 3D
  const PW = 380, PH = 380, HEAD = 52, W = PW * 3, H = HEAD + PH;
  const sheet = new Uint8Array(W * H * 3).fill(255);
  const panels = [
    ["MAT BANG" + (cut != null ? ` (CAT +${mm(cut)})` : " (NHIN TREN)"), VIEWS.plan, planTris, planEdges, { cutZ: cut, lines: linesPlan }, [...planTris.flatMap(t => t.v), ...linesPlan.flat()]],
    ["MAT DUNG TRUOC", VIEWS.front, tris, edges, { lines: linesFront }, [...all, ...linesFront.flat()]],
    ["3D", VIEWS.iso, tris, edges, { grid: isoGrid() }, ptsIso],
  ];
  panels.forEach(([title, V, T, E, o, pts], k) => {
    const cv = canvas(PW * SS, PH * SS);
    drawView(cv, V, T, E, fit(V, pts, cv.w, cv.h, 22 * SS, 18 * SS), diag, o);
    downsample(cv, sheet, W, k * PW, HEAD);
    text(sheet, W, k * PW + 8, HEAD + 8, title, 2, [60, 64, 72]);
  });
  for (let y = HEAD; y < H; y++) for (const x of [PW - 1, 2 * PW - 1]) sheet.set([200, 203, 208], (y * W + x) * 3);
  const dims = all.length ? `BAO X ${mm(hi[0] - lo[0])} Y ${mm(hi[1] - lo[1])} Z ${mm(hi[2] - lo[2])} MM` : "";
  const tn = typeName ?? fam.types?.default ?? fam.types?.rows?.[0]?.[0];
  text(sheet, W, 8, 6, `${fam.name || ""}${tn != null ? "  TYPE " + tn : ""}`, 2, [20, 22, 26]);
  text(sheet, W, 8, 28, dims, 2, [90, 94, 102]);
  return { prev: png(P, P, prev, { [DAU_NGUON]: nguon }), sheet: png(W, H, sheet), tri: tris.length, dims };
}

// ═══ Chạy ═══
const files = [...new Set(inputs.flatMap(a => {
  if (!fs.existsSync(a)) { console.error("Không thấy: " + a); process.exit(2); }
  return collect(a, []);
}))];
if (!files.length) { console.error("Không tìm thấy family.json hay .ifa nào trong: " + inputs.join(", ")); process.exit(2); }

let bad = 0;
for (const file of files) {
  const label = path.relative(process.cwd(), file) || file;
  try {
    const isIfa = /\.ifa$/i.test(file);
    if (isIfa && !outDir) throw new Error("file .ifa cần --out <thư mục> để ghi ảnh");
    const ten = isIfa ? path.basename(file, path.extname(file)) : path.basename(path.dirname(file));
    const dir = outDir ? path.resolve(outDir) : path.dirname(file);
    const pre = isIfa || outDir ? ten + "." : "";
    const dPrev = path.join(dir, pre + "preview.png"), dSheet = path.join(dir, pre + "xem-truoc.png");
    if (forbidden(dPrev)) throw new Error("không ghi vào bản cài/thư viện dùng chung: " + dir);

    let txt;
    const ifa = isIfa ? await InnoFamilyZip.readIfa(new Uint8Array(fs.readFileSync(file))) : null;
    const fam = isIfa ? ifa.family
      : JSON.parse((txt = fs.readFileSync(file, "utf8")).charCodeAt(0) === 0xFEFF ? txt.slice(1) : txt);
    const F = InnoFamily.prepare(fam);
    const r = InnoFamily.evaluate(F, typeName ? { type: typeName } : {});
    const errs = (r.issues || []).filter(i => i.lv === "error");
    if (errs.length || !r.geo) throw new Error("bộ giá trị còn lỗi, không vẽ: " + (errs.map(i => i.code + " " + i.msg).join("; ") || "không dựng được hình"));
    const o = render(fam, F, r, bamNguon(isIfa ? ifa.json : txt));
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dPrev, o.prev);
    fs.writeFileSync(dSheet, o.sheet);
    console.log(`VẼ   ${label} -> ${path.relative(process.cwd(), dPrev)} (${o.prev.length} byte), ${path.relative(process.cwd(), dSheet)} (${o.sheet.length} byte)  ${o.dims}`);
  } catch (e) {
    bad++;
    console.log(`LỖI  ${label}  ${e.code || ""} ${e.message}`);
  }
}
console.log(`\nTổng: ${files.length} family, ${files.length - bad} đã vẽ, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
