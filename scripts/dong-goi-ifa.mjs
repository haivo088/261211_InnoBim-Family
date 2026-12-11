// Đóng gói family nguồn (family/<Nhom>/<Ten>/family.json) thành <Ten>.ifa bằng chính InnoFamilyZip.pack của InnoBIM.
// Dùng: node scripts/dong-goi-ifa.mjs [--out <thư mục>] [--bo-kiem] [--lod350] <family.json|thư mục> [...]
//   Gói gồm: family.json (bắt buộc), preview.png và assets/ nếu có trong cùng thư mục.
//   Mặc định ghi dist/<Nhom>/<Ten>.ifa ở gốc repo (<Nhom> = tên thư mục cha của thư mục family, như family/<Nhom>/<Ten>/):
//   dist/ cùng bố cục với thư viện InnoBIM (Libraries/<Nhom>/). --out <thư mục>: ghi <thư mục>/<Nhom>/<Ten>.ifa.
//   family.json không nằm ở .../family/<Nhom>/<Ten>/: không biết nhóm, không gói; có --out thì ghi <thư mục>/<Ten>.ifa.
//   Trước khi gói chạy scripts/kiem-ifa.mjs; family LỖI thì không gói. --bo-kiem: bỏ bước này. --lod350: chuyển cho bộ kiểm.
//   Sau khi gói đọc lại .ifa (readIfa) và so family.json từng byte.
//   Không ghi vào bản cài InnoBIM hay C:\ProgramData\InnoPro (chép vào thư viện là bước riêng, cần duyệt).
// Biến môi trường INNOBIM_VIEWER: như kiem-ifa.mjs.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(HERE, "..", "dist");
const VIEWER = process.env.INNOBIM_VIEWER ||
  path.join(os.homedir(), "AppData/Local/InnoBIM/current/viewer/js");
vm.runInThisContext(fs.readFileSync(path.join(VIEWER, "family/family-zip.js"), "utf8"), { filename: "family-zip.js" });
const { InnoFamilyZip } = globalThis;
if (!InnoFamilyZip) { console.error("Không nạp được InnoFamilyZip từ " + VIEWER); process.exit(2); }

// --- tham số dòng lệnh
const argv = process.argv.slice(2);
let outDir = null, skipCheck = false, lod = false;
const inputs = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--out") outDir = argv[++i];
  else if (a === "--bo-kiem") skipCheck = true;
  else if (a === "--lod350") lod = true;
  else if (a.startsWith("--")) { console.error("Tham số lạ: " + a); process.exit(2); }
  else inputs.push(a);
}
if (!inputs.length || (argv.includes("--out") && !outDir)) {
  console.error("Dùng: node scripts/dong-goi-ifa.mjs [--out <thư mục>] [--bo-kiem] [--lod350] <family.json|thư mục> ...");
  process.exit(2);
}

// --- chặn ghi vào bản cài / thư viện dùng chung
const norm = p => path.resolve(p).toLowerCase().replace(/[\\/]+$/, "") + path.sep;
const FORBIDDEN = [path.join(os.homedir(), "AppData/Local/InnoBIM"), "C:/ProgramData/InnoPro",
  process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, "InnoBIM")].filter(Boolean).map(norm);
const forbidden = p => FORBIDDEN.some(f => norm(p).startsWith(f));

// --- tìm family.json
function collect(p, out) {
  const st = fs.statSync(p);
  if (st.isDirectory()) {
    for (const n of fs.readdirSync(p)) if (n !== "assets" && n !== "node_modules" && !n.startsWith(".")) collect(path.join(p, n), out);
  } else if (path.basename(p).toLowerCase() === "family.json") out.push(path.resolve(p));
  return out;
}
const files = [...new Set(inputs.flatMap(a => {
  if (!fs.existsSync(a)) { console.error("Không thấy: " + a); process.exit(2); }
  return collect(a, []);
}))];
if (!files.length) { console.error("Không tìm thấy family.json nào trong: " + inputs.join(", ")); process.exit(2); }

// --- danh sách tệp trong gói
function listAssets(dir, base, out) {
  for (const n of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, n), rel = base + "/" + n;
    if (fs.statSync(p).isDirectory()) listAssets(p, rel, out);
    else out.push({ name: rel, data: new Uint8Array(fs.readFileSync(p)) });
  }
  return out;
}

const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
let bad = 0;
for (const file of files) {
  const dir = path.dirname(file), ten = path.basename(dir), nhom = path.basename(path.dirname(dir));
  const dungCho = path.basename(path.dirname(path.dirname(dir))).toLowerCase() === "family"; // family/<Nhom>/<Ten>/family.json
  const dest = path.join(outDir ? path.resolve(outDir) : DIST, dungCho ? nhom : "", ten + ".ifa");
  const label = path.relative(process.cwd(), file) || file;
  try {
    if (!dungCho && !outDir) throw new Error("không nằm ở family/<Nhom>/<Ten>/family.json nên không biết nhóm: chuyển vào đúng chỗ, hoặc dùng --out <thư mục> (ghi <thư mục>/" + ten + ".ifa)");
    if (forbidden(dest)) throw new Error("không ghi vào bản cài/thư viện dùng chung: " + dest);

    // 1. JSON đọc được, bỏ BOM (InnoBIM cảnh báo TV09 khi có BOM)
    let txt = fs.readFileSync(file, "utf8");
    if (txt.charCodeAt(0) === 0xFEFF) txt = txt.slice(1);
    const fam = JSON.parse(txt);
    if (fam.name && fam.name !== ten) console.log(`    cảnh báo: name "${fam.name}" khác tên thư mục "${ten}"`);

    // 2. Kiểm bằng kiem-ifa.mjs
    if (!skipCheck) {
      const r = spawnSync(process.execPath, [path.join(HERE, "kiem-ifa.mjs"), ...(lod ? ["--lod350"] : []), file],
        { encoding: "utf8", env: process.env });
      if (r.status !== 0) {
        bad++;
        console.log(`BỎ   ${label}  (kiem-ifa không ĐẠT, chưa gói)`);
        for (const l of (r.stdout + r.stderr).split(/\r?\n/).filter(l => l.trim() && !l.startsWith("Tổng:"))) console.log("    " + l.trim());
        continue;
      }
    }

    // 3. Gói: family.json, preview.png, assets/
    const parts = [{ name: "family.json", data: txt }];
    const prev = path.join(dir, "preview.png");
    if (fs.existsSync(prev)) parts.push({ name: "preview.png", data: new Uint8Array(fs.readFileSync(prev)) });
    const ad = path.join(dir, "assets");
    if (fs.existsSync(ad) && fs.statSync(ad).isDirectory()) listAssets(ad, "assets", parts);
    // Ngày trong ZIP cố định (git không giữ ngày sửa file): gói lại không đổi nguồn thì ra cùng byte, ở mọi máy
    const bytes = await InnoFamilyZip.pack(parts, { date: new Date(2000, 0, 1) });

    // 4. Đọc lại và so trước khi ghi
    const back = await InnoFamilyZip.readIfa(bytes);
    if (back.json !== txt) throw new Error("đọc lại: family.json khác nguồn");
    for (const p of parts.slice(1)) if (!back.files.has(p.name) || !eq(back.files.get(p.name), p.data)) throw new Error("đọc lại: sai tệp " + p.name);
    if (back.warns.length) for (const w of back.warns) console.log(`    cảnh báo: ${w.code} ${w.msg}`);

    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const same = fs.existsSync(dest) && eq(new Uint8Array(fs.readFileSync(dest)), bytes);
    if (!same) fs.writeFileSync(dest, bytes);
    console.log(`GÓI  ${label} -> ${path.relative(process.cwd(), dest) || dest}  (${parts.length} tệp, ${bytes.length} byte${same ? ", không đổi" : ""})`);
  } catch (e) {
    bad++;
    console.log(`LỖI  ${label}  ${e.code || ""} ${e.message}`);
  }
}
console.log(`\nTổng: ${files.length} family, ${files.length - bad} đã gói, ${bad} lỗi/bỏ`);
process.exit(bad ? 1 : 0);
