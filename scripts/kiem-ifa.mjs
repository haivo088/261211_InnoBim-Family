// Kiểm tra file .ifa (hoặc family.json) bằng chính bộ dựng của InnoBIM, không cần mở phần mềm.
// Dùng: node scripts/kiem-ifa.mjs [--lod350] <file.ifa|family.json|thư mục> [...]
//   Luôn in ghi chú tiêu chí LOD 350 (LD7, LD10, LD16, LD18; xem docs/quy-uoc-chung/tieu-chi-lod350.md).
//   LD18: có preview.png (trong .ifa, hoặc cạnh family.json và không cũ hơn nó), đúng PNG, <= 200 KB; tạo bằng scripts/xem-truoc.mjs.
//   --lod350: ghi chú LOD 350 tính là lỗi (file không ĐẠT).
//   Có thu.json cạnh family.json: chạy các ca thử hành vi (scripts/thu-family.mjs); ca sai tính là lỗi.
// Biến môi trường INNOBIM_VIEWER: thư mục viewer/js của InnoBIM (mặc định theo bản cài cho người dùng hiện tại).
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import { kiemLod350 } from "./kiem-lod350.mjs";
import { chayThu } from "./thu-family.mjs";

const VIEWER = process.env.INNOBIM_VIEWER ||
  path.join(os.homedir(), "AppData/Local/InnoBIM/current/viewer/js");

for (const f of ["family/family-expr.js", "solid/solid-profile.js", "family/family-core.js", "family/family-zip.js",
  "family/family-grid.js", "family/family-nest.js", "family/family-stair.js", "family/family-roof.js", "family/family-curtain.js"])
  vm.runInThisContext(fs.readFileSync(path.join(VIEWER, f), "utf8"), { filename: f });
const { InnoFamily, InnoFamilyZip } = globalThis;
if (!InnoFamily || !InnoFamilyZip) { console.error("Không nạp được bộ dựng InnoBIM từ " + VIEWER); process.exit(2); }

const tplDir = path.join(VIEWER, "family/templates");
const tplText = {};
for (const f of fs.readdirSync(tplDir).filter(n => n.endsWith(".json"))) {
  const txt = fs.readFileSync(path.join(tplDir, f), "utf8"), tpl = JSON.parse(txt);
  tplText[tpl.id] = txt;
  InnoFamily.addTemplate(tpl);
}

// Tên family mong đợi: tên file .ifa, hoặc tên thư mục chứa family.json (family/<Nhom>/<Ten>/family.json)
const expectedName = file => /\.ifa$/i.test(file) ? path.basename(file, path.extname(file))
  : path.basename(file).toLowerCase() === "family.json" ? path.basename(path.dirname(file)) : path.basename(file, ".json");

function collect(p, out) {
  const st = fs.statSync(p);
  if (st.isDirectory()) for (const n of fs.readdirSync(p)) collect(path.join(p, n), out);
  else if (/\.(ifa|json)$/i.test(p) && path.basename(p).toLowerCase() !== "thu.json") out.push(p);
  return out;
}

async function load(file) {
  const bytes = fs.readFileSync(file);
  if (/\.ifa$/i.test(file)) return (await InnoFamilyZip.readIfa(new Uint8Array(bytes))).family;
  return JSON.parse(bytes.toString("utf8"));
}

// LD18: ảnh xem trước. Trả danh sách ghi chú (rỗng = đạt).
const PREVIEW_MAX = 200 * 1024;
async function kiemPreview(file) {
  let png, stale = false;
  if (/\.ifa$/i.test(file)) png = (await InnoFamilyZip.readIfa(new Uint8Array(fs.readFileSync(file)))).preview;
  else {
    const p = path.join(path.dirname(file), "preview.png");
    if (fs.existsSync(p)) { png = fs.readFileSync(p); stale = fs.statSync(p).mtimeMs < fs.statSync(file).mtimeMs; }
  }
  if (!png) return ["LD18 thiếu preview.png (tạo: node scripts/xem-truoc.mjs " + (/\.ifa$/i.test(file) ? "<family.json nguồn>" : file) + ")"];
  const out = [];
  if (!Buffer.from(png.buffer, png.byteOffset, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) out.push("LD18 preview.png không phải ảnh PNG");
  if (png.length > PREVIEW_MAX) out.push(`LD18 preview.png nặng ${Math.round(png.length / 1024)} KB (tối đa ${PREVIEW_MAX / 1024} KB)`);
  if (stale) out.push("LD18 preview.png cũ hơn family.json: vẽ lại bằng scripts/xem-truoc.mjs");
  return out;
}

const args = process.argv.slice(2);
const LOD350 = args.includes("--lod350");
const files = args.filter(a => !a.startsWith("--")).flatMap(a => collect(a, []));
if (!files.length) { console.error("Dùng: node scripts/kiem-ifa.mjs [--lod350] <file.ifa|family.json|thư mục> ..."); process.exit(2); }

let bad = 0;
for (const file of files) {
  const name = path.basename(file).toLowerCase() === "family.json" ? expectedName(file) + "/family.json" : path.basename(file);
  try {
    const fam = await load(file);
    const F = InnoFamily.prepare(fam);
    const rows = (fam.types && fam.types.rows) || [];
    const names = rows.length ? rows.map(r => r[0]) : [undefined];
    const errs = [], warns = [];
    for (const t of names) {
      const r = InnoFamily.evaluate(F, t === undefined ? {} : { type: t });
      for (const i of r.issues || []) (i.lv === "error" ? errs : warns).push(`[${t ?? "mặc định"}] ${i.code} ${i.msg}`);
      if (!r.geo && !(r.issues || []).some(i => i.lv === "error")) errs.push(`[${t}] không dựng được hình học`);
    }
    const lod = [...kiemLod350(fam, expectedName(file), id => tplText[id]), ...await kiemPreview(file)];
    const thuFile = path.basename(file).toLowerCase() === "family.json" && path.join(path.dirname(file), "thu.json");
    const thu = thuFile && fs.existsSync(thuFile) ? chayThu(InnoFamily, F, JSON.parse(fs.readFileSync(thuFile, "utf8"))) : null;
    const ok = errs.length === 0 && !(LOD350 && lod.length) && !(thu && thu.fail.length);
    if (!ok) bad++;
    console.log(`${ok ? "ĐẠT " : "LỖI "} ${name}  (mẫu ${fam.template?.id}, ${names.length} type, ${errs.length} lỗi, ${warns.length} cảnh báo, LOD350: ${lod.length ? lod.length + " mục chưa đạt" : "đạt"}${thu ? `, thử: ${thu.pass}/${thu.pass + thu.fail.length} ca đạt` : ""})`);
    for (const m of errs.slice(0, 5)) console.log("    lỗi: " + m);
    for (const m of warns.slice(0, 3)) console.log("    cảnh báo: " + m);
    for (const m of lod.slice(0, LOD350 ? 20 : 3)) console.log("    lod350: " + m);
    for (const f of thu?.fail || []) for (const m of f.msgs) console.log(`    thử "${f.name}": ${m}`);
    if (lod.length > (LOD350 ? 20 : 3)) console.log(`    lod350: ... còn ${lod.length - (LOD350 ? 20 : 3)} mục`);
  } catch (e) {
    bad++;
    console.log(`LỖI  ${name}  ${e.code || ""} ${e.message}`);
  }
}
console.log(`\nTổng: ${files.length} file, ${files.length - bad} đạt, ${bad} lỗi`);
process.exit(bad ? 1 : 0);
