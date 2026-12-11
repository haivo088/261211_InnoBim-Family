// Chạy trọn quy trình máy cho family: vẽ ảnh → kiểm (--lod350 --co-gian, gồm thu.json) → đóng gói → kiểm lại .ifa.
// Dùng: node scripts/lam-family.mjs [--bo-co-gian] <family.json|thư mục> [...]
//   Bước kiểm family.json mặc định chạy cả thử co giãn (kiem-ifa --co-gian, scripts/co-gian.mjs); --bo-co-gian: bỏ thử co giãn.
//   Thư mục: tìm mọi family.json bên trong (bỏ qua assets/, node_modules/, thư mục bắt đầu bằng dấu chấm).
//   family.json phải nằm ở family/<Nhom>/<Ten>/ của repo (như dong-goi-ifa.mjs, .ifa ra dist/<Nhom>/<Ten>.ifa).
//   Mỗi family in một dòng; bước hỏng thì dừng family đó, in phần cuối kết quả của bước hỏng.
//   Mã thoát: 0 mọi family ĐẠT, 1 có family LỖI, 2 tham số sai.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const BO_QUA = new Set(["assets", "node_modules"]);

const argv = process.argv.slice(2);
for (const a of argv) if (a.startsWith("--") && a !== "--bo-co-gian") { console.error("Tham số lạ: " + a); process.exit(2); }
const CO_GIAN = !argv.includes("--bo-co-gian");
const paths = argv.filter(a => !a.startsWith("--"));
if (!paths.length) { console.error("Dùng: node scripts/lam-family.mjs [--bo-co-gian] <family.json|thư mục> [...]"); process.exit(2); }

function tim(p, out) {
  const st = fs.statSync(p);
  if (st.isFile()) { if (path.basename(p) === "family.json") out.push(path.resolve(p)); return; }
  for (const e of fs.readdirSync(p, { withFileTypes: true })) {
    if (e.isDirectory() && (BO_QUA.has(e.name) || e.name.startsWith("."))) continue;
    if (e.isDirectory() || e.name === "family.json") tim(path.join(p, e.name), out);
  }
}
const files = [];
for (const a of paths) {
  if (!fs.existsSync(a)) { console.error("Không thấy: " + a); process.exit(2); }
  tim(a, files);
}
if (!files.length) { console.error("Không có family.json nào"); process.exit(2); }

// family/<Nhom>/<Ten>/family.json → dist/<Nhom>/<Ten>.ifa
function ifaOf(f) {
  const phan = path.relative(path.join(ROOT, "family"), f).split(path.sep);
  return phan.length === 3 && phan[0] !== ".." ? path.join(ROOT, "dist", phan[0], phan[1] + ".ifa") : null;
}

const chay = (script, args) => {
  const r = spawnSync(process.execPath, [path.join(HERE, script), ...args],
    { cwd: ROOT, encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  return { ok: r.status === 0, out: ((r.stdout || "") + (r.stderr || "")).trim() };
};

let loi = 0;
for (const f of files) {
  const rel = path.relative(ROOT, f);
  const ifa = ifaOf(f);
  if (!ifa) { console.log(`LỖI  ${rel}  không nằm ở family/<Nhom>/<Ten>/ của repo`); loi++; continue; }
  const buoc = [
    ["ảnh", "xem-truoc.mjs", [f]],
    ["kiểm", "kiem-ifa.mjs", [f, "--lod350", ...(CO_GIAN ? ["--co-gian"] : [])]],
    ["gói", "dong-goi-ifa.mjs", [f, "--lod350"]],
    [".ifa", "kiem-ifa.mjs", [ifa, "--lod350"]],
  ];
  const xong = [];
  let hong = null, kiem = "";
  for (const [ten, script, args] of buoc) {
    const r = chay(script, args);
    if (!r.ok) { hong = { ten, out: r.out }; break; }
    xong.push(ten);
    if (ten === "kiểm") kiem = r.out;
  }
  if (hong) {
    loi++;
    console.log(`LỖI  ${rel}  hỏng ở bước ${hong.ten} (xong: ${xong.join(", ") || "không"})`);
    console.log(hong.out.split(/\r?\n/).slice(-15).map(s => "    " + s).join("\n"));
  } else {
    // số ca thử lấy từ bước kiểm family.json (thu.json không gói vào .ifa)
    const thu = (kiem.match(/thử: [^,)]*/) || ["không có thu.json"])[0];
    const cg = CO_GIAN ? ", " + ((kiem.match(/co giãn: [^)]*/) || ["co giãn: ?"])[0]) : ", bỏ co giãn";
    console.log(`ĐẠT  ${rel}  ảnh, kiểm, gói, .ifa  (${thu}${cg})  -> ${path.relative(ROOT, ifa)}`);
  }
}
console.log(`\nTổng: ${files.length} family, ${files.length - loi} đạt, ${loi} lỗi`);
process.exit(loi ? 1 : 0);
