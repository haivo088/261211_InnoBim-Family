// Ảnh xem trước family: dựng khối bằng chính bộ dựng InnoBIM (InnoFamilySolid + manifold), vẽ ra PNG, không cần mở phần mềm.
// Dùng: node scripts/xem-truoc.mjs [--type <tên type>] [--cat <mm>] [--inst <Khoá>=<giá trị> ...] [--out <thư mục>] <family.json|file.ifa|thư mục> [...]
//   Ghi 2 ảnh cạnh family.json:
//     preview.png    256x256, hình 3D (đúng cỡ ảnh mẫu của InnoBIM); dong-goi-ifa.mjs gói ảnh này vào .ifa (tiêu chí LD18).
//                    Kèm dấu nguồn (chunk tEXt "InnoBimNguon" = sha256 của family.json): kiem-ifa.mjs so để biết ảnh cũ.
//     xem-truoc.png  tờ xem nhanh: mặt bằng | mặt đứng trước | 3D, kèm kích thước bao; KHÔNG gói vào .ifa
//   --type: type để vẽ (mặc định type mặc định của family).
//   --cat: cao độ mặt cắt mặt bằng so với gốc family, mm (mặc định 1200; <= 0: nhìn từ trên, không cắt).
//          Chỉ cắt khi mặt cắt nằm trong chiều cao khối; phần bị cắt tô đậm.
//   --inst: đổi giá trị tham số (lặp được), vd. --inst CungMo=true --inst W=1000: bool true/false, số theo mm/độ, còn lại là chuỗi;
//          tham số type hay instance đều được, tham số công thức thì không. Khi có --inst: KHÔNG ghi preview.png (ảnh gói vào .ifa
//          phải là trạng thái mặc định), chỉ ghi xem-truoc.<Khoá>-<giá trị>....png; tiêu đề ảnh ghi các giá trị đã đổi.
//   File .ifa (vd. thư viện bản cài): phải có --out; ghi <Ten>.preview.png và <Ten>.xem-truoc.png vào đó.
//   Không ghi vào bản cài InnoBIM hay C:\ProgramData\InnoPro.
// Màu: xanh nhạt = vật liệu kính; nét xanh dương = ký hiệu 2D của family (cung mở cửa, tam giác mở...); nét đen = cạnh khối.
// Biến môi trường INNOBIM_VIEWER: như kiem-ifa.mjs.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { bamNguon, DAU_NGUON } from "./kiem-lod350.mjs";
import { napBoDung, SS, VIEWS, PALETTE, canvas, fit, text, png, colorOf, trisOf, edgesOf, drawView, downsample, niceStep, sub } from "./ve-khoi.mjs";

const { InnoFamily, InnoFamilyZip, InnoFamilySolid } = await napBoDung();

// --- tham số dòng lệnh
const argv = process.argv.slice(2);
let typeName, cutMm = 1200, outDir = null;
const instArgs = []; // [khoá, chuỗi giá trị]
const inputs = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--type") typeName = argv[++i];
  else if (a === "--cat") cutMm = Number(argv[++i]);
  else if (a === "--out") outDir = argv[++i];
  else if (a === "--inst") {
    const m = /^([^=\s]+)=(.*)$/.exec(argv[++i] ?? "");
    if (!m) { console.error("--inst cần dạng <Khoá>=<giá trị>, vd. --inst CungMo=true"); process.exit(2); }
    instArgs.push([m[1], m[2]]);
  }
  else if (a.startsWith("--")) { console.error("Tham số lạ: " + a); process.exit(2); }
  else inputs.push(a);
}
if (!inputs.length || !Number.isFinite(cutMm) || (argv.includes("--out") && !outDir) || (argv.includes("--type") && !typeName)) {
  console.error("Dùng: node scripts/xem-truoc.mjs [--type <tên type>] [--cat <mm>] [--inst <Khoá>=<giá trị> ...] [--out <thư mục>] <family.json|file.ifa|thư mục> ...");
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

const mm = m => Math.round(m * 1000);

// --inst → { typeValues, inst } theo khai báo tham số (InnoFamily.evaluate bỏ qua im lặng khoá lạ hay khoá sai nhóm, nên kiểm ở đây)
function doiGiaTri(F) {
  const typeValues = {}, inst = {};
  for (const [k, raw] of instArgs) {
    const p = F.params.get(k);
    if (!p) throw new Error(`--inst ${k}: family không có tham số này`);
    if (p.formula) throw new Error(`--inst ${k}: tham số công thức (${p.formula}), không đổi được`);
    let v = raw;
    if (p.data === "bool") {
      if (!/^(true|false)$/i.test(raw)) throw new Error(`--inst ${k}: tham số bool, giá trị phải là true hoặc false`);
      v = raw.toLowerCase() === "true";
    } else if (["length", "angle", "number", "integer"].includes(p.data)) {
      v = Number(raw.replace(",", "."));
      if (raw.trim() === "" || !Number.isFinite(v)) throw new Error(`--inst ${k}: tham số ${p.data}, giá trị phải là số`);
    }
    (p.by === "type" ? typeValues : inst)[k] = v;
  }
  return { typeValues, inst };
}
const nhanInst = instArgs.map(([k, v]) => `${k}=${v}`).join(" ");
const duoiInst = instArgs.map(([k, v]) => `${k}-${v}`).join("_").replace(/[^\w.-]+/g, "-");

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
  text(sheet, W, 8, 6, `${fam.name || ""}${tn != null ? "  TYPE " + tn : ""}${nhanInst ? "  " + nhanInst : ""}`, 2, [20, 22, 26]);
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
    const dPrev = path.join(dir, pre + "preview.png"), dSheet = path.join(dir, pre + (duoiInst ? `xem-truoc.${duoiInst}.png` : "xem-truoc.png"));
    if (forbidden(dPrev)) throw new Error("không ghi vào bản cài/thư viện dùng chung: " + dir);

    let txt;
    const ifa = isIfa ? await InnoFamilyZip.readIfa(new Uint8Array(fs.readFileSync(file))) : null;
    const fam = isIfa ? ifa.family
      : JSON.parse((txt = fs.readFileSync(file, "utf8")).charCodeAt(0) === 0xFEFF ? txt.slice(1) : txt);
    const F = InnoFamily.prepare(fam);
    const r = InnoFamily.evaluate(F, { ...(typeName ? { type: typeName } : {}), ...doiGiaTri(F) });
    const errs = (r.issues || []).filter(i => i.lv === "error");
    if (errs.length || !r.geo) throw new Error("bộ giá trị còn lỗi, không vẽ: " + (errs.map(i => i.code + " " + i.msg).join("; ") || "không dựng được hình"));
    const o = render(fam, F, r, bamNguon(isIfa ? ifa.json : txt));
    fs.mkdirSync(dir, { recursive: true });
    if (!duoiInst) fs.writeFileSync(dPrev, o.prev);
    fs.writeFileSync(dSheet, o.sheet);
    console.log(`VẼ   ${label} -> ${duoiInst ? "" : `${path.relative(process.cwd(), dPrev)} (${o.prev.length} byte), `}${path.relative(process.cwd(), dSheet)} (${o.sheet.length} byte)  ${o.dims}`);
  } catch (e) {
    bad++;
    console.log(`LỖI  ${label}  ${e.code || ""} ${e.message}`);
  }
}
console.log(`\nTổng: ${files.length} family, ${files.length - bad} đã vẽ, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
