// Hình giải thích bộ phận của một family cửa đi / cửa sổ: mặt đứng, mặt bằng cắt, chi tiết mặt cắt đứng, số chú thích, bảng chú thích.
// Hình là chính khối của family: dựng bằng bộ dựng InnoBIM (như xem-truoc.mjs, dùng chung scripts/ve-khoi.mjs), không vẽ lại bằng tay.
// Dùng: node scripts/ve-giai-thich.mjs [--type <tên>] [--out <đường dẫn không đuôi>] <family.json>
//       node scripts/ve-giai-thich.mjs --kiem [<ảnh.svg> ...]
//   Cần giai-thich.json cạnh family.json (bảng mã khối → số chú thích, dạng ở dưới). Mẫu: family/CuaDi/INB-CuaDi-Nhom-1Canh/giai-thich.json.
//   Bối cảnh ngoài family (tô nhạt): tường chủ dày theo MatTuongSau/MatTuongTruoc (không có: tham số chủ Tw quanh 0), bị chính các
//     khối rỗng cắt chủ của family khoét; sàn dưới cốt 0 khi "san": true (bị thân family khoét, vd đá ngưỡng).
//   Số trên hình: mỗi khung nhìn, mỗi số một lần, đặt ở điểm ảnh thấy được của khối có mã khớp (bộ đệm mã khi vẽ);
//     không thấy khối thì đặt trên nét ký hiệu 2D (lines) hay khối rỗng cắt chủ có mã khớp. Kích thước: giữa 2 mặt tham chiếu, số đo từ bộ dựng.
//   Ghi <out>.svg (ảnh khối nhúng + nét, chữ vector) và <out>.png (chụp SVG bằng Edge headless; biến môi trường EDGE = msedge.exe nếu cài chỗ khác).
//   <out>: --out, hoặc "out" trong giai-thich.json (đường dẫn từ gốc repo), hoặc <thư mục family>/giai-thich.
//   Dấu nguồn: sha256 của family.json + giai-thich.json ghi vào SVG (<metadata id="InnoBimNguon" data-nguon="<family.json>">) và PNG (tEXt).
//   --kiem: so dấu nguồn từng SVG (mặc định: mọi *.svg có dấu trong docs/quy-uoc-chung/hinh và family/**/giai-thich.svg) và PNG cùng tên;
//     ảnh cũ → "CŨ", exit 1.
//
// giai-thich.json (khoá lạ là lỗi; khoá bắt đầu bằng "_" là ghi chú, bỏ qua):
//   tieuDe, phuDe       chữ đầu trang
//   out                 xem trên
//   bat                 { tham số: giá trị } gán thêm khi tính (bật bool để thấy đủ bộ phận); chiều dài theo mm
//   san                 true: vẽ sàn dưới cốt 0
//   catZ, catX          mm: cao độ cắt mặt bằng (mặc định 1200, ngoài khối thì nhìn từ trên); vị trí X của mặt cắt đứng (mặc định 0)
//   chiTiet             [{ id, ten, quanh: <mặt tham chiếu trục z>, duoi, tren (mm) }]: khung chi tiết mặt cắt đứng (nhìn từ +X), tối đa 3
//   mau                 { mã khối: "#rrggbb" }: màu riêng
//   nhom                [{ ten, en, mau }]: nhóm chú thích (một cột mỗi nhóm), màu số
//   boPhan              [{ so, nhom (chỉ số trong nhom), id: [mã], o: [khung], vi, en }]: id rỗng/thiếu = chỉ ghi chú thích
//   kichThuoc           [{ o: khung, a, b: mặt tham chiếu, nhan, so, phia: tren|duoi|trai|phai, tai: mặt đặt đường kích thước
//                         (trục còn lại; thiếu: mép khối family trên hình) }]: số đo |b − a| từ bộ dựng; 0 thì bỏ
//   hop                 [dòng]: hộp ghi chú góc phải đầu trang
//   khongDung           chữ trong hộp đỏ cuối cột nhóm cuối
//   Mã khối: đúng mã khối (solids), nét (lines) hay khối rỗng; "Tien*" = mọi mã bắt đầu bằng "Tien". Khung: dung, bang, id của chiTiet.
//   Trong vi, en, nhan, hop, khongDung: {K} giá trị tham số K (chiều dài theo mm); {ct:K} công thức của K;
//     {<=:K} (cũng >=, <, >) các giới hạn "K <op> số mm" trong rules.
// Biến môi trường INNOBIM_VIEWER: như kiem-ifa.mjs.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { pathToFileURL, fileURLToPath } from "node:url";
import { bamNguon, DAU_NGUON } from "./kiem-lod350.mjs";
import { napBoDung, SS, VIEWS, canvas, fit, png, colorOf, trisOf, edgesOf, drawView, downsample, dot, unit } from "./ve-khoi.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HINH = "docs/quy-uoc-chung/hinh";
const TEN_BANG = "giai-thich.json";
const docTxt = p => { const t = fs.readFileSync(p, "utf8"); return t.charCodeAt(0) === 0xFEFF ? t.slice(1) : t; };
const rel = p => path.relative(ROOT, path.resolve(p)).replace(/\\/g, "/");
const dauCua = (famTxt, bangTxt) => bamNguon(famTxt + "\n" + bangTxt);

// ---- dòng lệnh ----
const argv = process.argv.slice(2), files = [];
let typeName, outBase, kiem = false;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--type") typeName = argv[++i];
  else if (a === "--out") outBase = argv[++i];
  else if (a === "--kiem") kiem = true;
  else if (a.startsWith("--")) { console.error("Tham số lạ: " + a); process.exit(2); }
  else files.push(a);
}

// ---- --kiem: so dấu nguồn ----
function pngText(buf, key) {
  for (let o = 8; o + 8 <= buf.length;) {
    const n = buf.readUInt32BE(o), type = buf.toString("ascii", o + 4, o + 8);
    if (type === "tEXt") { const d = buf.subarray(o + 8, o + 8 + n), z = d.indexOf(0); if (z > 0 && d.toString("latin1", 0, z) === key) return d.toString("latin1", z + 1); }
    o += 12 + n;
  }
  return null;
}
if (kiem) {
  const tim = (d, out) => { if (!fs.existsSync(d)) return out; for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (fs.statSync(p).isDirectory()) { if (!n.startsWith(".")) tim(p, out); } else if (n === "giai-thich.svg") out.push(p); } return out; };
  const svgs = files.length ? files : [
    ...fs.readdirSync(path.join(ROOT, HINH)).filter(n => n.endsWith(".svg")).map(n => path.join(ROOT, HINH, n)),
    ...tim(path.join(ROOT, "family"), [])].filter(p => fs.readFileSync(p, "utf8").includes(`id="${DAU_NGUON}"`));
  let bad = 0;
  for (const svg of svgs) {
    const m = fs.readFileSync(svg, "utf8").match(new RegExp(`<metadata id="${DAU_NGUON}" data-nguon="([^"]+)">([^<]+)</metadata>`));
    const png = svg.replace(/\.svg$/i, ".png");
    let loi = null;
    if (!m) loi = "SVG không có dấu nguồn";
    else {
      const fj = path.isAbsolute(m[1]) ? m[1] : path.join(ROOT, m[1]), fb = path.join(path.dirname(fj), TEN_BANG);
      if (!fs.existsSync(fj)) loi = "không thấy " + m[1];
      else if (!fs.existsSync(fb)) loi = "không thấy " + rel(fb);
      else {
        const dau = dauCua(docTxt(fj), docTxt(fb));
        if (m[2] !== dau) loi = `${m[1]} hay ${TEN_BANG} đã đổi sau khi vẽ`;
        else if (!fs.existsSync(png)) loi = "thiếu " + rel(png);
        else if (pngText(fs.readFileSync(png), DAU_NGUON) !== dau) loi = "PNG khác dấu nguồn (chưa chụp lại?)";
      }
    }
    if (loi) bad++;
    console.log(`${loi ? "CŨ " : "ĐẠT"}  ${rel(svg)}${loi ? "  " + loi : ""}${loi && m ? `  → node scripts/ve-giai-thich.mjs ${m[1]}` : ""}`);
  }
  if (!svgs.length) console.log("Không có ảnh nào mang dấu nguồn.");
  process.exit(bad ? 1 : 0);
}
if (files.length !== 1 || (argv.includes("--type") && !typeName) || (argv.includes("--out") && !outBase)) {
  console.error("Dùng: node scripts/ve-giai-thich.mjs [--type <tên>] [--out <đường dẫn không đuôi>] <family.json>"); process.exit(2);
}
const famFile = path.resolve(files[0]);
const loi = msg => { console.error(`LỖI  ${rel(famFile)}: ${msg}`); process.exit(1); };

// ---- đọc family + bảng chú thích ----
const famTxt = docTxt(famFile), fam = JSON.parse(famTxt);
const bangFile = path.join(path.dirname(famFile), TEN_BANG);
if (!fs.existsSync(bangFile)) loi(`thiếu ${TEN_BANG} cạnh family.json (mẫu: family/CuaDi/INB-CuaDi-Nhom-1Canh/${TEN_BANG})`);
const bangTxt = docTxt(bangFile);
let G;
try { G = JSON.parse(bangTxt); } catch (e) { loi(`${TEN_BANG} không phải JSON: ${e.message}`); }
{ // khoá lạ
  const KHOA = {
    "": ["tieuDe", "phuDe", "out", "bat", "san", "catZ", "catX", "chiTiet", "mau", "nhom", "boPhan", "kichThuoc", "hop", "khongDung"],
    chiTiet: ["id", "ten", "quanh", "duoi", "tren"], nhom: ["ten", "en", "mau"], boPhan: ["so", "nhom", "id", "o", "vi", "en"],
    kichThuoc: ["o", "a", "b", "nhan", "so", "phia", "tai"],
  };
  const la = [];
  const xem = (o, k, ten) => { for (const x of Object.keys(o || {})) if (!x.startsWith("_") && !KHOA[k].includes(x)) la.push(ten + x); };
  xem(G, "", "");
  for (const k of ["chiTiet", "nhom", "boPhan", "kichThuoc"]) (G[k] || []).forEach((o, i) => xem(o, k, `${k}[${i}].`));
  if (la.length) loi(`${TEN_BANG}: khoá lạ ${la.join(", ")}`);
}
const nhom = G.nhom || [], boPhan = G.boPhan || [], kichThuoc = G.kichThuoc || [], chiTiet = (G.chiTiet || []).slice(0, 3);
const KHUNG = ["dung", "bang", ...chiTiet.map(c => c.id)];

// ---- tính bằng bộ dựng InnoBIM ----
const { InnoFamily, InnoSolid, InnoFamilySolid } = await napBoDung();
const F = InnoFamily.prepare(fam);
const byKey = new Map(fam.params.map(p => [p.key, p]));
const ev = { inst: {}, typeValues: {} };
if (typeName) ev.type = typeName;
for (const [k, v] of Object.entries(G.bat || {})) {
  if (!byKey.has(k)) loi(`${TEN_BANG} bat: không có tham số ${k}`);
  ev[byKey.get(k).by === "type" ? "typeValues" : "inst"][k] = v;
}
const r = InnoFamily.evaluate(F, ev);
const errs = (r.issues || []).filter(i => i.lv === "error");
if (errs.length || !r.geo) loi(errs.map(i => i.code + " " + i.msg).join("; ") || "không dựng được hình");
const typeDung = typeName || fam.types?.default;
const r1 = v => Math.round(v * 1e4) / 10; // m → mm, 0,1 mm
const viTri = k => { const v = r.geo.pos?.[k]; if (v === undefined) loi(`không có mặt tham chiếu ${k}`); return v; };
const trucMat = k => { const p = F.planes.get(k); if (!p) loi(`không có mặt tham chiếu ${k}`); return p.axis; };

// chữ có {K}, {ct:K}, {<=:K}
const gioiHan = (k, op) => {
  const out = [];
  for (const x of fam.rules || []) for (const m of String(x.must).matchAll(new RegExp(`(?<![\\w])${k}\\s*${op}\\s*(\\d+(?:\\.\\d+)?)\\s*mm`, "g"))) out.push(+m[1]);
  return out;
};
function chu(s) {
  return String(s ?? "").replace(/\{(?:(ct|<=|>=|<|>):)?([A-Za-z_]\w*)\}/g, (_, op, k) => {
    if (op === "ct") { const f = byKey.get(k)?.formula; if (!f) loi(`{ct:${k}}: tham số không có công thức`); return f; }
    if (op) { const g = [...new Set(gioiHan(k, op))]; if (!g.length) loi(`{${op}:${k}}: rules không có "${k} ${op} … mm"`); return g.join(" / "); }
    const e = r.env?.[k];
    if (!e) loi(`{${k}}: không có tham số`);
    return e.t === "num" ? String(e.L === 1 ? r1(e.v) : e.v) : String(e.v);
  });
}

// mã khớp mẫu ("Tien*" = tiền tố)
const khop = (ma, mau) => mau.endsWith("*") ? String(ma).startsWith(mau.slice(0, -1)) : ma === mau;
{ // mã trong boPhan, mau phải có trong family; số trùng; khung lạ
  const maFam = [...(fam.solids || []), ...(fam.lines || [])].map(x => x.id);
  const thieu = [];
  for (const b of boPhan) {
    for (const m of b.id || []) if (!maFam.some(x => khop(x, m))) thieu.push(`${b.so}:${m}`);
    for (const o of b.o || []) if (!KHUNG.includes(o)) loi(`boPhan ${b.so}: khung lạ ${o} (có: ${KHUNG.join(", ")})`);
    if (!nhom[b.nhom]) loi(`boPhan ${b.so}: không có nhom[${b.nhom}]`);
  }
  for (const m of Object.keys(G.mau || {})) if (!maFam.some(x => khop(x, m))) thieu.push(`mau:${m}`);
  if (thieu.length) loi(`${TEN_BANG}: mã không có trong family: ${thieu.join(", ")}`);
  const so = boPhan.map(b => b.so), trung = so.filter((x, i) => so.indexOf(x) !== i);
  if (trung.length) loi(`${TEN_BANG}: số trùng ${trung.join(", ")}`);
  for (const k of kichThuoc) { if (!KHUNG.includes(k.o)) loi(`kichThuoc ${k.nhan}: khung lạ ${k.o}`); trucMat(k.a); trucMat(k.b); }
  for (const c of chiTiet) if (trucMat(c.quanh) !== "z") loi(`chiTiet ${c.id}: ${c.quanh} không phải mặt trục z`);
}

// ---- khối: family + bối cảnh (tường chủ, sàn) ----
const hex = h => { const m = /^#([0-9a-f]{6})$/i.exec(h || ""); if (!m) loi(`màu sai: ${h}`); const n = parseInt(m[1], 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const mauRieng = Object.entries(G.mau || {}).map(([m, h]) => [m, hex(h)]);
const mauVL = colorOf(F, r);
const BOI_CANH = { "#Tuong": [[238, 230, 218], [206, 192, 172]], "#San": [[228, 231, 236], [192, 198, 206]] }; // màu, màu phần bị cắt
const mauCua = src => BOI_CANH[src]?.[0] || mauRieng.find(([m]) => khop(src, m))?.[1] || mauVL(src);

const b = InnoFamilySolid.build(F, r, { mesh: true });
if (!b.mesh?.pos) loi("bộ dựng không trả lưới khối");
const famTris = trisOf(b.mesh, mauCua);
const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
for (const t of famTris) for (const p of t.v) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
const tuongY = F.planes.has("MatTuongSau") && F.planes.has("MatTuongTruoc") ? [viTri("MatTuongSau"), viTri("MatTuongTruoc")]
  : (() => { const t = r.env?.[F.tpl?.host?.hostParam || "Tw"]; const w = t?.t === "num" ? t.v : 0.2; return [-w / 2, w / 2]; })();
const boxOf = pos => { const a = [Infinity, Infinity, Infinity], z = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], pos[i + k]); z[k] = Math.max(z[k], pos[i + k]); } return [a, z]; };
const ngoai = InnoSolid.scope(S => {
  const { body, hostVoids } = InnoFamilySolid.bodyIn(S, r.geo);
  const x0 = lo[0] - 0.35, x1 = hi[0] + 0.35;
  let tuong = S.box([x0, tuongY[0], 0], [x1, tuongY[1], hi[2] + 0.3], { src: "#Tuong" });
  if (hostVoids.length) tuong = S.subtract(tuong, S.union(hostVoids.map(h => h.solid)));
  const out = { tuong: S.mesh(tuong, {}), voids: hostVoids.map(h => ({ id: h.id, box: boxOf(S.mesh(h.solid, {}).pos) })) };
  if (G.san) {
    let san = S.box([x0, Math.min(lo[1], tuongY[0]) - 0.2, -0.15], [x1, Math.max(hi[1], tuongY[1]) + 0.2, 0], { src: "#San" });
    if (body) san = S.subtract(san, body);
    out.san = S.mesh(san, {});
  }
  return out;
});
const tris = [...famTris, ...trisOf(ngoai.tuong, mauCua), ...(ngoai.san ? trisOf(ngoai.san, mauCua) : [])];
const srcs = [...new Set(tris.map(t => String(t.src)))];
for (const t of tris) { t.id = srcs.indexOf(String(t.src)); t.poche = BOI_CANH[t.src]?.[1] || t.col.map(c => Math.round(c * 0.62)); }
const edges = edgesOf(tris);
const all = tris.flatMap(t => t.v);
const diag = Math.hypot(...[0, 1, 2].map(i => Math.max(...all.map(p => p[i])) - Math.min(...all.map(p => p[i]))));
// bộ phận của từng mã khối (số đầu tiên khớp), -1: không chú thích
const boPhanCua = srcs.map(s => boPhan.findIndex(bp => (bp.id || []).some(m => khop(s, m))));
const laFam = srcs.map(s => !s.startsWith("#"));
const netCua = view => (r.geo.lines || []).filter(l => l.view === view && l.pts?.length > 1);
const doan = ls => ls.flatMap(l => { const p = l.pts, s = []; for (let i = 0; i + 1 < p.length; i++) s.push([p[i], p[i + 1]]); if (l.closed && p.length > 2) s.push([p[p.length - 1], p[0]]); return s; });

// ---- trang ----
const WIDTH = 1800, C = { ink: "#1f2933", sub: "#52606d", faint: "#9aa5b1", line: "#d9e2ec" };
const s = [];
const add = x => s.push(x);
const f = n => +(+n).toFixed(1);
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const text = (x, y, t, attr = "") => add(`<text x="${f(x)}" y="${f(y)}" ${attr}>${esc(t)}</text>`);
const tron = (x, y, n, col, r = 10) => { add(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${col}"/>`); text(x, y + 4, n, `text-anchor="middle" class="num"`); };

const SECT = { R: [0, 1, 0], U: [0, 0, 1], D: [1, 0, 0] }; // mặt cắt đứng nhìn từ +X: phải = +Y
const catZ = (G.catZ ?? 1200) / 1000, catX = (G.catX ?? 0) / 1000;
const coCatZ = catZ > lo[2] && catZ < hi[2];
const tyLe = prj => { const a = prj([0, 0, 0]), c = prj([1, 1, 1]); return Math.max(Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1])) / SS; }; // px / m
const khungs = [
  { id: "dung", x: 30, y: 100, w: 560, h: 780, V: VIEWS.front, ten: "Mặt đứng", phu: "nhìn từ −Y", opt: { lines: doan(netCua("front")) }, nets: netCua("front"), le: 46 },
  { id: "bang", x: 600, y: 100, w: 540, h: 780, V: VIEWS.plan, ten: coCatZ ? `Mặt bằng cắt +${r1(catZ)}` : "Mặt bằng nhìn từ trên",
    phu: "+Y lên trên", opt: { cutZ: coCatZ ? catZ : null, lines: doan(netCua("plan")) }, nets: netCua("plan"), le: 46 },
  ...chiTiet.map((c, i, a) => {
    const h = (780 - 10 * (a.length - 1)) / a.length, z = viTri(c.quanh);
    return { id: c.id, x: 1150, y: 100 + i * (h + 10), w: 620, h, V: SECT, ten: c.ten, phu: `cắt X = ${r1(catX)}, nhìn từ +X; phải = +Y`,
      opt: { cutZ: catX, cutN: [1, 0, 0], light: unit([0.9, -0.35, 0.5]) }, nets: [], le: 12,
      cua: [[0, tuongY[0] - 0.08, z - (c.duoi ?? 200) / 1000], [0, tuongY[1] + 0.08, z + (c.tren ?? 200) / 1000]] };
  }),
];

for (const K of khungs) {
  const I = { x: K.x + 44, y: K.y + 46, w: K.w - 88, h: K.h - 54 }; // vùng ảnh khối
  const cv = canvas(I.w * SS, I.h * SS, true);
  const prj = fit(K.V, K.cua || all, cv.w, cv.h, 0, K.le * SS);
  drawView(cv, K.V, tris, edges, prj, diag, K.opt);
  const rgb = new Uint8Array(I.w * I.h * 3);
  downsample(cv, rgb, I.w, 0, 0);
  add(`<image x="${I.x}" y="${I.y}" width="${I.w}" height="${I.h}" href="data:image/png;base64,${png(I.w, I.h, rgb).toString("base64")}"/>`);
  add(`<rect x="${I.x}" y="${I.y}" width="${I.w}" height="${I.h}" fill="none" stroke="${C.line}"/>`);
  const px = tyLe(prj);
  text(K.x, K.y + 18, K.ten, `class="vt"`);
  text(K.x, K.y + 35, `${K.phu} · 1:~${Math.round(1000 / (px * 0.2646))}`, `class="vs"`);
  const toSvg = p => { const q = prj(p); return [I.x + q[0] / SS, I.y + q[1] / SS]; };

  // bao khối family trên ảnh (đặt kích thước), điểm neo từng bộ phận
  const n = boPhan.length, dem = new Float64Array(n), sx = new Float64Array(n), sy = new Float64Array(n);
  let bx0 = Infinity, bx1 = -Infinity, by0 = Infinity, by1 = -Infinity;
  const hienO = boPhan.map(bp => !bp.o || bp.o.includes(K.id));
  const bpAt = i => { const id = cv.id[i]; return id < 0 ? -1 : boPhanCua[id]; };
  for (let y = 0; y < cv.h; y++) for (let x = 0; x < cv.w; x++) {
    const i = y * cv.w + x, id = cv.id[i];
    if (id < 0) continue;
    if (laFam[id]) { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); by0 = Math.min(by0, y); by1 = Math.max(by1, y); }
    const k = boPhanCua[id];
    if (k >= 0 && hienO[k]) { dem[k]++; sx[k] += x; sy[k] += y; }
  }
  const neo = [];
  for (let k = 0; k < n; k++) {
    if (!hienO[k]) continue;
    let p = null;
    if (dem[k]) { // điểm sâu nhất trong phần thấy được của bộ phận (khoảng cách tới mép, 2 lượt 3-4), sâu gần bằng nhau thì gần trọng tâm
      const cx = sx[k] / dem[k], cy = sy[k] / dem[k], W = cv.w, H = cv.h, D = new Float32Array(W * H);
      let dmax = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (bpAt(i) !== k) continue;
        D[i] = Math.min(x ? D[i - 1] + 3 : 0, y ? D[i - W] + 3 : 0, x && y ? D[i - W - 1] + 4 : 0, y && x < W - 1 ? D[i - W + 1] + 4 : 0);
      }
      for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) {
        const i = y * W + x;
        if (!D[i] && bpAt(i) !== k) continue;
        D[i] = Math.min(D[i], x < W - 1 ? D[i + 1] + 3 : 3, y < H - 1 ? D[i + W] + 3 : 3, x < W - 1 && y < H - 1 ? D[i + W + 1] + 4 : 4, x && y < H - 1 ? D[i + W - 1] + 4 : 4);
        dmax = Math.max(dmax, D[i]);
      }
      let best = Infinity, q = null;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (bpAt(i) !== k || D[i] < 0.8 * dmax) continue;
        const dd = (x - cx) ** 2 + (y - cy) ** 2;
        if (dd < best) { best = dd; q = [x, y]; }
      }
      p = [I.x + (q[0] + 0.5) / SS, I.y + (q[1] + 0.5) / SS];
    } else {
      const ma = boPhan[k].id || [];
      const l = K.nets.find(l => ma.some(m => khop(l.id, m)));
      const v = ngoai.voids.find(v => ma.some(m => khop(v.id, m)));
      if (l) { // điểm giữa nét theo chiều dài
        const segs = doan([l]), L = segs.reduce((a, [u, w]) => a + Math.hypot(...u.map((c, i) => w[i] - c)), 0);
        let t = L / 2;
        for (const [u, w] of segs) { const sl = Math.hypot(...u.map((c, i) => w[i] - c)); if (t <= sl) { p = toSvg(u.map((c, i) => c + (w[i] - c) * t / sl)); break; } t -= sl; }
      } else if (v) { // khối rỗng: điểm giữa cạnh phải của hộp bao trên hình chiếu
        const cs = [];
        for (const a of [0, 1]) for (const bb of [0, 1]) for (const c of [0, 1]) cs.push(toSvg([v.box[a][0], v.box[bb][1], v.box[c][2]]));
        const xs = cs.map(q => q[0]), ys = cs.map(q => q[1]);
        p = [Math.max(...xs), (Math.min(...ys) + Math.max(...ys)) / 2];
      }
      if (p && (p[0] < I.x || p[0] > I.x + I.w || p[1] < I.y || p[1] > I.y + I.h)) p = null;
    }
    if (p) neo.push({ k, p });
  }
  // nhãn số ở lề trái / phải, xếp không chồng
  for (const ben of [-1, 1]) {
    const ds = neo.filter(o => (o.p[0] < I.x + I.w / 2 ? -1 : 1) === ben).sort((a, b) => a.p[1] - b.p[1]);
    const lx = ben < 0 ? K.x + 16 : K.x + K.w - 16, top = I.y + 12, bot = I.y + I.h - 12, gap = 24;
    ds.forEach((o, i) => { o.y = Math.max(o.p[1], i ? ds[i - 1].y + gap : top); });
    for (let i = ds.length - 1; i >= 0; i--) ds[i].y = Math.min(ds[i].y, i < ds.length - 1 ? ds[i + 1].y - gap : bot);
    for (const o of ds) {
      const bp = boPhan[o.k], col = nhom[bp.nhom].mau;
      add(`<line x1="${f(o.p[0])}" y1="${f(o.p[1])}" x2="${f(lx - ben * 10)}" y2="${f(o.y)}" stroke="${col}" stroke-width="1"/>`);
      add(`<circle cx="${f(o.p[0])}" cy="${f(o.p[1])}" r="2.4" fill="${col}" stroke="#fff" stroke-width="0.8"/>`);
      tron(lx, o.y, bp.so, col);
    }
  }
  // kích thước giữa 2 mặt tham chiếu
  const box = isFinite(bx0) ? { x0: I.x + bx0 / SS, x1: I.x + bx1 / SS, y0: I.y + by0 / SS, y1: I.y + by1 / SS } : { x0: I.x, x1: I.x + I.w, y0: I.y, y1: I.y + I.h };
  const tang = { tren: 0, duoi: 0, trai: 0, phai: 0 };
  for (const kt of kichThuoc.filter(k => k.o === K.id)) {
    const ax = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[trucMat(kt.a)];
    if (trucMat(kt.b) !== trucMat(kt.a)) loi(`kichThuoc ${kt.nhan}: ${kt.a}, ${kt.b} khác trục`);
    if (Math.abs(dot(ax, K.V.D)) > 1e-9) loi(`kichThuoc ${kt.nhan}: trục ${trucMat(kt.a)} vuông góc khung ${K.id}`);
    const va = viTri(kt.a), vb = viTri(kt.b), gt = r1(Math.abs(vb - va));
    if (gt < 0.5) continue; // 0: không vẽ
    const pa = toSvg(ax.map(c => c * va)), pb = toSvg(ax.map(c => c * vb));
    const ngang = Math.abs(dot(ax, K.V.R)) > 0.5, phia = kt.phia || (ngang ? "tren" : "phai");
    const o = 16 + 20 * tang[phia]++;
    let tai = null; // vị trí mặt "tai" trên hình (trục còn lại của khung)
    if (kt.tai != null) {
      const at = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[trucMat(kt.tai)];
      if (Math.abs(dot(at, ngang ? K.V.U : K.V.R)) < 0.5) loi(`kichThuoc ${kt.nhan}: tai ${kt.tai} không theo chiều ${ngang ? "đứng" : "ngang"} của khung ${K.id}`);
      tai = toSvg(at.map(c => c * viTri(kt.tai)))[ngang ? 1 : 0];
    }
    const nhan = chu(kt.nhan) + " " + gt;
    if (ngang) {
      const y = Math.min(Math.max(phia === "duoi" ? (tai ?? box.y1) + o : (tai ?? box.y0) - o, I.y + 14), I.y + I.h - 6);
      add(`<line x1="${f(pa[0])}" y1="${f(y)}" x2="${f(pb[0])}" y2="${f(y)}" class="dim"/>`);
      for (const x of [pa[0], pb[0]]) add(`<line x1="${f(x)}" y1="${f(y - 6)}" x2="${f(x)}" y2="${f(y + 6)}" class="dim"/><line x1="${f(x - 3)}" y1="${f(y + 3)}" x2="${f(x + 3)}" y2="${f(y - 3)}" class="dimt"/>`);
      const tx = (pa[0] + pb[0]) / 2;
      text(tx, y - 4, nhan, `text-anchor="middle" class="dtx"`);
      if (kt.so != null) { const bp = boPhan.find(x => x.so === kt.so); tron(tx - nhan.length * 3.3 - 12, y - 8, kt.so, bp ? nhom[bp.nhom].mau : C.sub, 8); }
    } else {
      const x = Math.min(Math.max(phia === "trai" ? (tai ?? box.x0) - o : (tai ?? box.x1) + o, I.x + 14), I.x + I.w - 6);
      add(`<line x1="${f(x)}" y1="${f(pa[1])}" x2="${f(x)}" y2="${f(pb[1])}" class="dim"/>`);
      for (const y of [pa[1], pb[1]]) add(`<line x1="${f(x - 6)}" y1="${f(y)}" x2="${f(x + 6)}" y2="${f(y)}" class="dim"/><line x1="${f(x - 3)}" y1="${f(y + 3)}" x2="${f(x + 3)}" y2="${f(y - 3)}" class="dimt"/>`);
      const ty = (pa[1] + pb[1]) / 2; // chữ xoay dọc, đọc từ dưới lên, bên trái đường
      add(`<text x="${f(x - 4)}" y="${f(ty)}" transform="rotate(-90 ${f(x - 4)} ${f(ty)})" text-anchor="middle" class="dtx">${esc(nhan)}</text>`);
      if (kt.so != null) { const bp = boPhan.find(x => x.so === kt.so); tron(x - 8, ty - nhan.length * 3.3 - 12, kt.so, bp ? nhom[bp.nhom].mau : C.sub, 8); }
    }
  }
}

// ---- chú thích ----
const yL = 910, colW = (WIDTH - 80) / Math.max(nhom.length, 1);
let yMax = yL;
add(`<line x1="40" y1="${yL - 18}" x2="${WIDTH - 40}" y2="${yL - 18}" stroke="${C.line}"/>`);
nhom.forEach((g, i) => {
  const x = 40 + i * colW;
  let y = yL + 6;
  text(x, y, g.ten, `class="gt" fill="${g.mau}"`);
  if (g.en) text(x + colW - 30, y, g.en, `class="vs" text-anchor="end"`);
  y += 26;
  for (const bp of boPhan.filter(b => b.nhom === i)) {
    tron(x + 10, y - 4, bp.so, g.mau, 9);
    text(x + 26, y, chu(bp.vi), `class="li"`);
    if (bp.en) text(x + 26, y + 14, chu(bp.en), `class="le"`);
    y += 34;
  }
  if (i === nhom.length - 1 && G.khongDung) {
    const ds = [], n = Math.floor((colW - 60) / 6.8);
    for (const w of chu(G.khongDung).split(" ")) { if (ds.length && (ds[ds.length - 1] + " " + w).length <= n) ds[ds.length - 1] += " " + w; else ds.push(w); }
    y += 6;
    add(`<rect x="${x}" y="${y - 16}" width="${colW - 30}" height="${16 + 18 * ds.length}" rx="6" fill="#fff5f5" stroke="#ffc9c9"/>`);
    ds.forEach((l, j) => text(x + 12, y + 3 + 18 * j, l, `class="li" fill="#c92a2a"`));
    y += 12 + 18 * ds.length;
  }
  yMax = Math.max(yMax, y);
});
const HEIGHT = Math.ceil(yMax + 10);

// ---- đầu trang ----
const batChu = Object.entries(G.bat || {}).map(([k, v]) => v === true ? k : `${k} ${v}`).join(", ");
const head = [
  `<text x="40" y="46" class="h1">${esc(chu(G.tieuDe || fam.name))}</text>`,
  `<text x="40" y="68" class="h2">${esc(chu(G.phuDe || ""))}</text>`,
  `<text x="40" y="86" class="h2">Hình là khối của ${esc(rel(famFile))} dựng bằng bộ dựng InnoBIM, type ${esc(typeDung)}${batChu ? `; bật ${esc(batChu)}` : ""}. Tô nhạt: tường chủ${G.san ? ", sàn" : ""} (ngoài family).</text>`,
];
if (G.hop?.length) {
  const hh = 14 + 22 * G.hop.length;
  head.push(`<g transform="translate(1180,${Math.max(8, 52 - hh / 2)})"><rect width="580" height="${hh}" rx="6" fill="#f0f4f8"/>`
    + G.hop.map((l, i) => `<text x="12" y="${22 + 22 * i}" class="sm">${esc(chu(l))}</text>`).join("") + `</g>`);
}

const css = `<style>
text{font-family:"Segoe UI",Arial,sans-serif;fill:${C.ink}}
.h1{font-size:28px;font-weight:700}.h2{font-size:13px;fill:${C.sub}}
.vt{font-size:17px;font-weight:700}.vs{font-size:12px;fill:${C.sub};font-style:italic}
.num{font-size:11px;font-weight:700;fill:#fff}
.sm{font-size:12px;fill:${C.sub}}
.dtx{font-size:11.5px;fill:${C.ink};paint-order:stroke;stroke:#fff;stroke-width:3px;stroke-linejoin:round}
.dim{stroke:${C.ink};stroke-width:0.8}.dimt{stroke:${C.ink};stroke-width:1.4}
.gt{font-size:15px;font-weight:700}.li{font-size:13px}.le{font-size:11px;fill:${C.sub};font-style:italic}
</style>`;

const dau = dauCua(famTxt, bangTxt);
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
<metadata id="${DAU_NGUON}" data-nguon="${esc(rel(famFile))}">${dau}</metadata>
${css}
<rect width="100%" height="100%" fill="#fff"/>
${head.join("\n")}
${s.join("\n")}
</svg>`;

// ---- ghi SVG, chụp PNG bằng Edge headless, gắn dấu nguồn vào PNG ----
const base = path.resolve(ROOT, outBase || G.out || path.join(path.dirname(famFile), "giai-thich")).replace(/\.(svg|png)$/i, "");
const fSvg = base + ".svg", fPng = base + ".png";
if (/innobim[\\/]current|programdata[\\/]innopro/i.test(base)) loi("không ghi vào bản cài/thư viện dùng chung: " + base);
fs.mkdirSync(path.dirname(base), { recursive: true });
fs.writeFileSync(fSvg, svg);

const EDGE = process.env.EDGE || ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"]
  .find(p => fs.existsSync(p));
if (!EDGE) loi("không thấy msedge.exe (đặt biến môi trường EDGE); đã ghi SVG, chưa có PNG");
const tmpPng = path.join(os.tmpdir(), `ve-giai-thich-${process.pid}.png`), profile = path.join(os.tmpdir(), "ve-giai-thich-edge");
try {
  execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", `--user-data-dir=${profile}`,
    `--window-size=${WIDTH},${HEIGHT}`, `--screenshot=${tmpPng}`, pathToFileURL(fSvg).href], { stdio: "ignore", timeout: 60000 });
} catch (e) { if (!fs.existsSync(tmpPng)) loi("Edge không chụp được: " + e.message); }
const raw = fs.readFileSync(tmpPng);
fs.rmSync(tmpPng, { force: true });
const iend = raw.length - 12;
if (raw.toString("ascii", iend + 4, iend + 8) !== "IEND") loi("PNG từ Edge không đúng dạng");
const td = Buffer.concat([Buffer.from("tEXt", "ascii"), Buffer.from(DAU_NGUON + "\0" + dau, "latin1")]);
const ck = Buffer.alloc(td.length + 8);
ck.writeUInt32BE(td.length - 4, 0); td.copy(ck, 4); ck.writeUInt32BE(zlib.crc32(td), td.length + 4);
fs.writeFileSync(fPng, Buffer.concat([raw.subarray(0, iend), ck, raw.subarray(iend)]));
console.log(`VẼ   ${rel(famFile)} -> ${rel(fSvg)} (${svg.length} byte), ${rel(fPng)} (${raw.length + ck.length} byte)  type ${typeDung}, ${boPhan.length} bộ phận`);
