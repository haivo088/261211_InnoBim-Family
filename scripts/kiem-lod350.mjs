// Kiểm tiêu chí LOD 350 đọc được từ family.json (xem docs/quy-uoc-chung/tieu-chi-lod350.md):
//   LD7  kích thước là tham số gắn mặt tham chiếu, có min/max, không ghi số cứng trong hình học
//   LD10 mọi khối đặc có vật liệu (tham số kiểu material)
//   LD16 tên family đúng quy ước INB-<Nhóm>-<Vật liệu>-<Biến thể>, khớp mục naming
// Trả về mảng chuỗi "LDxx thông báo"; mảng rỗng = đạt.
import crypto from "node:crypto";

export const TIEN_TO = "INB"; // đổi khi BTC chốt tiền tố
const TEN_HOP_LE = new RegExp(`^${TIEN_TO}-[A-Z][A-Za-z0-9]*(-[A-Za-z0-9]+){0,3}$`);
const NHOM_KICH_THUOC = "Kích thước"; // LD7 chỉ xét tham số chiều dài thuộc nhóm này (hoặc không ghi nhóm)
const SO_CUNG = /(?<![\w.])(\d+(?:\.\d+)?)\s*mm\b/g;

const keyRe = k => new RegExp(`(?<![\\w.])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w])`);

// LD18: dấu nguồn của preview.png. xem-truoc.mjs ghi vào chunk tEXt của PNG; kiem-ifa.mjs so với family.json
// (không dựa ngày sửa file vì git không giữ). Bỏ BOM, xuống dòng CRLF = LF để khác máy/autocrlf vẫn khớp.
export const DAU_NGUON = "InnoBimNguon";
export const bamNguon = txt => "sha256:" + crypto.createHash("sha256")
  .update(String(txt).replace(/^\uFEFF/, "").replace(/\r\n/g, "\n"), "utf8").digest("hex");

// Chuỗi biểu thức trong kích thước, khối, nét, family lồng...: bỏ mã, tên, tên thuộc tính JSON và mã mặt tham chiếu
// (from/to/eq/at, cặp mặt trong profile/path/holes); mảng chuỗi chỉ là biểu thức khi ở "d" (dời) hoặc "off" (lồng).
const KHONG_PHAI_BT = new Set(["id", "name", "from", "to", "eq", "at", "kind", "shape", "mat", "sub", "view", "pathView",
  "profileView", "rotAxis", "cuts", "lib", "type", "dir", "axis", "show", "gfx", "lod"]);
function bieuThuc(v, key, out) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) {
    if (v.every(x => typeof x === "string") && key !== "d" && key !== "off") return out;
    for (const x of v) bieuThuc(x, key, out);
  } else if (v && typeof v === "object")
    for (const [k, x] of Object.entries(v)) if (!KHONG_PHAI_BT.has(k)) bieuThuc(x, k, out);
  return out;
}
// Tham số mẫu dùng: giá trị trong mẫu đúng bằng mã tham số (hostParam "Tw", host.margin.param "Lv", stair.height "H"...);
// bỏ mục mô tả, mã phân loại, mặt tham chiếu, mã khối/dòng lồng (vd. marks.prefix "D" không phải tham số D)
const MAU_KHONG_PHAI_TS = new Set(["id", "key", "name", "note", "tip", "format", "prefix", "code", "qto", "data", "store",
  "kind", "axis", "ref", "refs", "part", "sel", "class", "mat", "hosts", "draw", "body", "view", "en", "size", "folder",
  "loadBearingMode", "form", "fn", "unit", "role", "agg", "text", "for", "level", "rule", "auto", "voids", "default",
  "from", "to", "plane", "endPlanes", "end", "at", "rows", "nest", "solid"]);
function thamSoMau(v, out) {
  if (typeof v === "string") out.add(v);
  else if (Array.isArray(v)) for (const x of v) thamSoMau(x, out);
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) if (!MAU_KHONG_PHAI_TS.has(k)) thamSoMau(x, out);
  return out;
}

// Chuỗi biểu thức có số mm khác 0 (toạ độ/khoảng cách ghi cứng)
function soCung(obj) {
  const out = new Set();
  for (const m of JSON.stringify(obj ?? "").matchAll(SO_CUNG)) if (+m[1] !== 0) out.add(m[0]);
  return [...out];
}

function ld7(fam, tplText, out, tag) {
  const params = fam.params || [];
  // Tham số dữ liệu (vd. lớp bê tông bảo vệ, nhóm "Cốt thép") không bắt buộc điều khiển hình học
  const lens = params.filter(p => p.data === "length" && (!p.group || p.group === NHOM_KICH_THUOC));
  for (const p of lens)
    if (!p.formula && (p.min === undefined || p.max === undefined))
      out.push(`LD7 ${tag}tham số ${p.key} (${p.name}) thiếu min/max`);

  // Tham số "điều khiển hình học": xuất hiện trong biểu thức của kích thước, khối, nét, family lồng, lõi, hoặc mẫu dùng;
  // lan theo công thức (tham số dùng trong công thức của tham số đang điều khiển cũng điều khiển).
  const geoText = bieuThuc([fam.dims, fam.solids, fam.lines, fam.nested, fam.core, fam.builtin, fam.join], "", []).join("\n");
  const tplRefs = tplText ? thamSoMau(JSON.parse(tplText), new Set()) : new Set();
  const driving = new Set(params.filter(p => tplRefs.has(p.key) || keyRe(p.key).test(geoText)).map(p => p.key));
  for (let changed = true; changed;) {
    changed = false;
    for (const p of params) if (driving.has(p.key) && p.formula)
      for (const q of params) if (!driving.has(q.key) && keyRe(q.key).test(p.formula)) { driving.add(q.key); changed = true; }
  }
  for (const p of lens) if (!p.formula && !driving.has(p.key)) // tham số có công thức chỉ để hiển thị: bỏ qua
    out.push(`LD7 ${tag}tham số ${p.key} (${p.name}) không điều khiển hình học nào`);

  for (const d of fam.dims || [])
    if (d.value !== undefined && (typeof d.value === "number" || soCung(d.value).length))
      out.push(`LD7 ${tag}kích thước ${d.id} ghi số cứng (${d.value}); dùng tham số`);
  for (const s of fam.solids || []) { const c = soCung(s); if (c.length) out.push(`LD7 ${tag}khối ${s.id} có số cứng ${c.join(", ")}`); }
  for (const l of fam.lines || []) { const c = soCung(l); if (c.length) out.push(`LD7 ${tag}nét ${l.id} có số cứng ${c.join(", ")}`); }
}

function ld10(fam, tplText, out, tag) {
  const mats = new Set((fam.params || []).filter(p => p.data === "material").map(p => p.key));
  // Vật liệu do mẫu quản lý: cấu tạo lớp theo type (tường, sàn, trần, mái) hoặc vật liệu kết cấu dựng sẵn
  const lopCoVatLieu = /"layers"\s*:/.test(tplText) || !!fam.builtin?.structMaterial || !!fam.join?.mat;
  for (const s of fam.solids || []) {
    if (s.kind === "void") continue;
    if (!s.mat) { if (!lopCoVatLieu) out.push(`LD10 ${tag}khối ${s.id} (${s.name ?? ""}) chưa gán vật liệu`); }
    else if (!mats.has(s.mat)) out.push(`LD10 ${tag}khối ${s.id} gán vật liệu "${s.mat}" không phải tham số kiểu material`);
  }
  for (const n of fam.nested || []) {
    const lib = fam.libs?.[n.lib];
    const libMats = (lib?.params || []).filter(p => p.data === "material").map(p => p.key);
    for (const k of libMats) if (!n.params || n.params[k] === undefined)
      out.push(`LD10 ${tag}family lồng ${n.id} không truyền vật liệu ${k} (dùng mặc định của thư viện con)`);
  }
}

function ld16(fam, expected, out, tag) {
  const name = fam.name || "";
  if (!name) { out.push(`LD16 ${tag}thiếu trường name`); return; }
  if (!TEN_HOP_LE.test(name)) out.push(`LD16 ${tag}tên "${name}" sai quy ước ${TIEN_TO}-<Nhóm>-<Vật liệu>-<Biến thể> (chữ không dấu, số, gạch nối)`);
  if (expected && expected !== name) out.push(`LD16 ${tag}tên "${name}" khác tên file/thư mục "${expected}"`);
  const n = fam.naming;
  if (!n) { out.push(`LD16 ${tag}thiếu mục naming (idc, mat, sub)`); return; }
  // InnoBIM ghép tên linh hoạt (vd. sub "CuaDi1Canh" ↔ "...-CuaDi-1Canh"): so khi bỏ gạch nối
  const parts = name.split("-"), body = parts.slice(1).join("");
  if (n.idc && parts[0] !== n.idc) out.push(`LD16 ${tag}naming.idc "${n.idc}" khác tiền tố tên`);
  if (n.mat && !body.includes(n.mat)) out.push(`LD16 ${tag}naming.mat "${n.mat}" không có trong tên`);
  if (n.sub && !body.includes(n.sub)) out.push(`LD16 ${tag}naming.sub "${n.sub}" không có trong tên`);
}

// fam: nội dung family.json; expectedName: tên suy từ file (.ifa) hoặc thư mục (family.json);
// tplOf(id): chuỗi JSON của mẫu (để biết tham số nào mẫu dùng, ví dụ Tw của cửa)
export function kiemLod350(fam, expectedName, tplOf = () => "") {
  const out = [];
  const one = (f, exp, tag) => {
    const t = tplOf(f.template?.id) || "";
    ld7(f, t, out, tag); ld10(f, t, out, tag); ld16(f, exp, out, tag);
  };
  one(fam, expectedName, "");
  for (const lib of Object.values(fam.libs || {})) one(lib, undefined, `[con ${lib.name}] `);
  return out;
}
