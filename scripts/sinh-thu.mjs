// Sinh các ca thử chuẩn của cửa đi LOD 350 (docs/quy-uoc-chung/mau-cua-di.md mục 6.3) cho thu.json, số do code tính.
// Dùng: node scripts/sinh-thu.mjs <family.json> [--out <file>] [--so] [--ghi]
//   Không cờ: in JSON { "cases": [...] } ra màn hình. --out <file>: ghi ra file đó (không ghi đè thu.json có sẵn, trừ khi --ghi).
//   --so: so ca sinh ra với thu.json cạnh family.json: báo ca thiếu, ca khác số; có chỗ khác → thoát mã 1.
//   --ghi: ghi đè thu.json cạnh family.json (chép bản cũ ra thu.json.bak-<n> trước). Ca viết tay riêng của family sẽ mất khỏi thu.json (còn trong .bak).
// Ca sinh (tên bắt đầu "[6.3]"), chỉ cho phần có trong family (tìm bộ phận theo "when" của khối/nét):
//   mặc định (type mặc định); mỗi bool bộ phận (DaNguong Hn 20, LanhTo, BoTru, NemChen, ThoatHiem, VungTiepCan) đổi khỏi mặc định;
//   DaNguong tắt mà Hn 30; Ek 50; đổi nhóm "Tiếp giáp" (Hlt 300, Glt 300, Ko 50 + To 15, Nc 100 + Nd 50);
//   mỗi rule chuẩn bảng 6.2 có trong family một ca (dò giá trị theo bước tới khi rule báo, trong min/max).
// Số: mặt, khối theo công thức quy ước 6.1 (vd. LoTrai = -W/2 - Kl) với giá trị tham số của ca; value (Nk, Hw, Btt...) lấy từ
//   công thức của family tính bằng InnoFamily.evaluate. Sinh xong tự chạy các ca (scripts/thu-family.mjs) và in số ca đạt:
//   ca sai nghĩa là family lệch quy ước (hoặc quy ước chưa hợp family này), cần người xem.
// --so ghép ca: mặc định và đổi giá trị theo đúng đầu vào (type, typeValues, inst); ca rule theo thông báo rule trong expect.error/warn.
//   Chỉ so mục cả hai cùng có; mục chỉ ca sinh có là "thêm" (không tính khác). Cùng tham số đổi nhưng khác số: báo, không so.
// Mã thoát: 0 xong (--so: không khác), 1 --so có khác hoặc tự chạy có ca sai, 2 tham số sai.
// Biến môi trường INNOBIM_VIEWER: như kiem-ifa.mjs.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import os from "node:os";
import { chayThu } from "./thu-family.mjs";

// ---- tham số dòng lệnh
const argv = process.argv.slice(2);
const opt = { out: null, so: false, ghi: false, file: null };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--out") { opt.out = argv[++i]; if (!opt.out) bad("--out cần tên file"); }
  else if (a === "--so") opt.so = true;
  else if (a === "--ghi") opt.ghi = true;
  else if (a.startsWith("--")) { console.error("Tham số lạ: " + a); process.exit(2); }
  else if (opt.file) bad("Chỉ nhận một family.json");
  else opt.file = a;
}
function bad(m) { console.error(m); process.exit(2); }
if (!opt.file) bad("Dùng: node scripts/sinh-thu.mjs <family.json> [--out <file>] [--so] [--ghi]");
if (!fs.existsSync(opt.file) || path.basename(opt.file).toLowerCase() !== "family.json") bad("Không thấy family.json: " + opt.file);
if (opt.ghi && opt.out) bad("--ghi ghi vào thu.json cạnh family.json, không đi cùng --out");

// ---- nạp bộ dựng InnoBIM (như kiem-ifa.mjs)
const VIEWER = process.env.INNOBIM_VIEWER || path.join(os.homedir(), "AppData/Local/InnoBIM/current/viewer/js");
for (const f of ["family/family-expr.js", "solid/solid-profile.js", "family/family-core.js", "family/family-zip.js",
  "family/family-grid.js", "family/family-nest.js", "family/family-stair.js", "family/family-roof.js", "family/family-curtain.js"])
  vm.runInThisContext(fs.readFileSync(path.join(VIEWER, f), "utf8"), { filename: f });
const { InnoFamily } = globalThis;
if (!InnoFamily) bad("Không nạp được bộ dựng InnoBIM từ " + VIEWER);
const tplDir = path.join(VIEWER, "family/templates");
for (const f of fs.readdirSync(tplDir).filter(n => n.endsWith(".json")))
  InnoFamily.addTemplate(JSON.parse(fs.readFileSync(path.join(tplDir, f), "utf8")));

const bomOff = t => t.charCodeAt(0) === 0xFEFF ? t.slice(1) : t;
const fam = JSON.parse(bomOff(fs.readFileSync(opt.file, "utf8")));
const F = InnoFamily.prepare(fam);

// ---- tra cứu family
const r2 = v => Math.round(v * 100) / 100;
const PAR = new Map((fam.params || []).map(p => [p.key, p]));
const PLANES = new Set((fam.planes || []).map(p => p.id));
const ELEMS = [...(fam.solids || []).map(s => ({ ...s, line: false })), ...(fam.lines || []).map(l => ({ ...l, line: true }))];
const SOLID = new Set((fam.solids || []).map(s => s.id));
const norm = s => String(s ?? "").replace(/\s+/g, "");
const rows = fam.types?.rows || [];
const TYPE = fam.types?.default ?? rows[0]?.[0];
const free = k => PAR.has(k) && !PAR.get(k).formula;

// Giá trị tham số sau tính (mm cho chiều dài; bool, số, chuỗi giữ nguyên), như thu-family.mjs
function val(env, k) {
  const e = env?.[k];
  if (!e) return undefined;
  if (e.t !== "num") return e.v;
  if (e.A) return undefined;
  return e.L === 1 ? r2(e.v * 1000) : e.v;
}
function evalCase(c) {
  const o = {};
  if (c.type !== undefined) o.type = c.type;
  if (c.typeValues) o.typeValues = c.typeValues;
  if (c.inst) o.inst = c.inst;
  return InnoFamily.evaluate(F, o);
}
// Đầu vào → { typeValues, inst } theo tham số type/instance
function inputs(ch) {
  const typeValues = {}, inst = {};
  for (const [k, v] of Object.entries(ch)) (PAR.get(k)?.by === "type" ? typeValues : inst)[k] = v;
  return { ...(Object.keys(typeValues).length ? { typeValues } : {}), ...(Object.keys(inst).length ? { inst } : {}) };
}
const inRange = (k, v) => { const p = PAR.get(k); return p && !p.formula && (p.min === undefined || v >= p.min) && (p.max === undefined || v <= p.max); };
// Khối/nét bật theo bool B: when == B (bật khi B) hoặc not(B) (bật khi không B)
const theoBool = (B, on) => ELEMS.filter(e => norm(e.when) === (on ? B : `not(${B})`)).map(e => e.id);
const firstSolid = (B, re = null) => (fam.solids || []).find(s => norm(s.when) === B && s.kind !== "void" && (!re || re.test(s.id)))?.id;
const has = (...ks) => ks.every(k => PAR.has(k));

const BOOLS = ["DaNguong", "LanhTo", "BoTru", "NemChen", "ThoatHiem", "VungTiepCan"].filter(b => PAR.get(b)?.data === "bool");
const ghiChu = [];

// ---- kỳ vọng quy ước theo giá trị tham số của ca (v: tra giá trị)
function quyUoc(v, { plane = [], size = [] } = {}) {
  const P = {}, S = {};
  const W = v("W"), H = v("H"), Kl = v("Kl") ?? 0, Tw = v("Tw");
  const setP = (k, x) => { if (PLANES.has(k) && x !== undefined && !Number.isNaN(x)) P[k] = r2(x); };
  const setS = (id, a) => { if (id && SOLID.has(id) && a.every(x => x === null || (x !== undefined && !Number.isNaN(x)))) S[id] = a.map(x => x === null ? null : r2(x)); };
  const all = { plane: new Set(plane), size: new Set(size) };
  if (all.plane.has("Lo")) { setP("LoTrai", -W / 2 - Kl); setP("LoPhai", W / 2 + Kl); setP("LoDinh", H + Kl); }
  if (all.plane.has("Lt") && has("Hlt", "Glt")) { setP("LtTrai", -W / 2 - Kl - v("Glt")); setP("LtPhai", W / 2 + Kl + v("Glt")); setP("LtDinh", H + Kl + v("Hlt")); }
  if (all.plane.has("Da")) { const Hnt = v("Hnt") ?? 0; setP("MatDa", Hnt); if (has("Kc")) setP("ChanCanh", Hnt + v("Kc")); if (has("Dn") && v("DaNguong")) setP("DayDa", Hnt - v("Dn")); }
  if (all.plane.has("Khuon") && has("Ek")) setP("KhuonTruoc", Tw / 2 - v("Ek"));
  if (all.plane.has("Tru") && has("Bt")) { setP("TruTrai", -W / 2 - Kl - v("Bt")); setP("TruPhai", W / 2 + Kl + v("Bt")); }
  if (all.plane.has("Vtc") && has("Ltc")) { setP("VtcTruoc", Tw / 2 + v("Ltc")); setP("VtcSau", -Tw / 2 - v("Ltc")); }
  if (all.plane.has("Nep") && has("Ko")) setP("NepTrai", -W / 2 - Kl - v("Ko"));
  if (all.size.has("LanhTo") && has("Hlt", "Glt")) setS(firstSolid("LanhTo"), [W + 2 * Kl + 2 * v("Glt"), v("Hlt"), Tw]);
  if (all.size.has("Khoet") && has("Tv")) setS(SOLID.has("Khoet") ? "Khoet" : null, [W + 2 * Kl, H + Kl, v("Tv")]);
  if (all.size.has("Nem") && has("Nd", "Kd")) {
    setS(firstSolid("NemChen", /^Nem(?!Tren)/), [Kl, v("Nd"), v("Kd")]);
    setS(firstSolid("NemChen", /^NemTren/), [v("Nd"), Kl, v("Kd")]);
  }
  if (all.size.has("Da") && has("Dn")) setS(firstSolid("DaNguong"), [W + 2 * Kl, v("Dn"), Tw]);
  if (all.size.has("Tru") && has("Bt")) setS(firstSolid("BoTru"), [v("Bt"), H + Kl, Tw]);
  if (all.size.has("Vtc") && has("Ltc", "Hvt")) for (const id of theoBool("VungTiepCan", true).filter(i => SOLID.has(i))) setS(id, [v("Ltc"), v("Hvt"), v("Ltc")]);
  if (all.size.has("Tt") && has("Ltt", "Ctt", "Sn")) for (const id of theoBool("ThoatHiem", true).filter(i => SOLID.has(i))) setS(id, [v("Ltt"), v("Ctt"), v("Sn")]);
  if (all.size.has("Nep") && has("Ko", "To")) { const id = (fam.solids || []).find(s => /^NepTrai/.test(s.id))?.id; setS(id, [Kl + v("Ko"), H + Kl + v("Ko"), v("To")]); }
  return { plane: P, size: S };
}

// Một ca: đầu vào ch (khoá → giá trị), phần kỳ vọng quy ước; số value lấy từ family
function caDoi(ten, ch, { plane = [], size = [], value = [], show = [], hide = [], base = null, extraValue = {} } = {}) {
  const c = { name: "[6.3] " + ten, ...(TYPE !== undefined ? { type: TYPE } : {}), ...inputs(ch) };
  const r = evalCase(c);
  const v = k => val(r.env, k);
  const errs = (r.issues || []).filter(i => i.lv === "error"), warns = (r.issues || []).filter(i => i.lv !== "error");
  const q = quyUoc(v, { plane, size });
  const expect = { ok: true };
  if (!warns.length) expect.noWarn = true;
  else ghiChu.push(`"${c.name}": family có cảnh báo (${warns.map(w => w.msg).join("; ")}) → không đặt noWarn`);
  if (errs.length) ghiChu.push(`"${c.name}": family báo lỗi (${errs.map(w => w.msg).join("; ")})`);
  if (show.length) expect.show = show;
  if (hide.length) expect.hide = hide;
  if (Object.keys(q.size).length) expect.size = q.size;
  const val2 = {};
  for (const k of value) { const x = v(k); if (x !== undefined) val2[k] = x; }
  Object.assign(val2, extraValue);
  if (Object.keys(val2).length) expect.value = val2;
  if (Object.keys(q.plane).length) expect.plane = q.plane;
  c.expect = expect;
  return c;
}

const cases = [];
const allOn = B => theoBool(B, true), allOff = B => theoBool(B, false);
const defEnv = evalCase(TYPE !== undefined ? { type: TYPE } : {}).env;
const d = k => val(defEnv, k);

// 1. Mặc định
{
  const show = [], hide = [];
  for (const B of BOOLS) { const on = !!d(B); show.push(...(on ? allOn(B) : allOff(B))); hide.push(...(on ? allOff(B) : allOn(B))); }
  if (SOLID.has("Khoet")) show.unshift("Khoet");
  const W = d("W"), H = d("H"), Kl = d("Kl") ?? 0;
  const c = caDoi(`Mặc định ${TYPE ?? ""}: lỗ chờ ${r2(W + 2 * Kl)}x${r2(H + Kl)}, khuôn lùi Ek ${d("Ek") ?? 0}, bộ phận theo bool mặc định`, {},
    { plane: ["Lo", "Lt", "Da", "Khuon"], size: ["LanhTo", "Khoet", "Nem"], value: ["Nk", "Hw", "Btt", "Hnt"], show, hide });
  c.expect.noWarn = true; // quy ước: type mặc định không cảnh báo
  cases.push(c);
}

// 2. Mỗi bool bộ phận đổi khỏi mặc định
const boolCa = {
  DaNguong: on => on ? ["Bật DaNguong, Hn 20: mặt đá 20, cánh thấp đi 20", { DaNguong: true, ...(free("Hn") ? { Hn: 20 } : {}) },
    { plane: ["Da"], size: ["Da"], value: ["Hnt", "Hw", "Nk"], extraValue: has("Hw") && free("Hn") ? { Hw: r2(d("Hw") - 20) } : {} }] : null,
  LanhTo: on => on ? null : ["Tắt LanhTo: ẩn lanh tô và khối rỗng, còn khối khoét", { LanhTo: false }, { extraShow: SOLID.has("Khoet") ? ["Khoet"] : [] }],
  BoTru: on => on ? ["Bật BoTru: 2 trụ cao tới đỉnh lỗ chờ + khối rỗng", { BoTru: true }, { plane: ["Tru"], size: ["Tru"] }] : null,
  NemChen: on => on ? null : ["Tắt NemChen: ẩn mọi nêm", { NemChen: false }, {}],
  ThoatHiem: on => on ? ["Bật ThoatHiem: thanh đẩy mặt sau, bỏ tay nắm mặt sau", { ThoatHiem: true }, { size: ["Tt"] }] : null,
  VungTiepCan: on => on ? ["Bật VungTiepCan: 2 khối vùng tiếp cận trước và sau tường", { VungTiepCan: true }, { plane: ["Vtc"], size: ["Vtc"] }] : null,
};
for (const B of BOOLS) {
  const def = !!d(B), x = boolCa[B](!def);
  if (!x) { ghiChu.push(`${B} mặc định ${def}: chưa có ca chuẩn cho chiều đổi này`); continue; }
  const [ten, ch, o] = x;
  const show = [...(!def ? allOn(B) : allOff(B)), ...(o.extraShow || [])], hide = !def ? allOff(B) : allOn(B);
  cases.push(caDoi(ten, ch, { ...o, show, hide }));
}
if (BOOLS.includes("DaNguong") && !d("DaNguong") && free("Hn") && inRange("Hn", 30))
  cases.push(caDoi("Tắt DaNguong mà Hn 30: Hn không tác dụng, không cảnh báo", { Hn: 30 }, { plane: ["Da"], value: ["Hnt"], hide: allOn("DaNguong") }));

// 3. Ek > 0
if (free("Ek") && inRange("Ek", 50)) cases.push(caDoi("Ek 50: khuôn lùi 50 so mặt tường trước", { Ek: 50 }, { plane: ["Khuon"] }));

// 4. Đổi nhóm "Tiếp giáp"
const doi = [
  ["Hlt 300: lanh tô cao 300", { Hlt: 300 }, { plane: ["Lt"], size: ["LanhTo"] }],
  ["Glt 300: lanh tô gối mỗi bên 300", { Glt: 300 }, { plane: ["Lt"], size: ["LanhTo"] }],
  ["Ko 50, To 15: nẹp ôm ra ngoài Kl + 50, dày 15", { Ko: 50, To: 15 }, { plane: ["Nep"], size: ["Nep"] }],
  ["Nc 100, Nd 50: bước nêm theo công thức Nk", { Nc: 100, Nd: 50 }, { size: ["Nem"], value: ["Nk"] }, "Nd 50: bước nêm theo công thức Nk", { Nd: 50 }],
];
for (let [ten, ch, o, ten2, ch2] of doi) {
  // bộ đầu gây cảnh báo (vd. Nc nhỏ làm bước nêm quá 700 ở cửa cao) → dùng bộ thay thế
  if (ch2 && Object.keys(ch).every(k => free(k) && inRange(k, ch[k])) &&
    (evalCase({ ...(TYPE !== undefined ? { type: TYPE } : {}), ...inputs(ch) }).issues || []).length) [ten, ch] = [ten2, ch2];
  const ks = Object.keys(ch);
  if (!ks.every(k => free(k))) continue;
  if (!ks.every(k => inRange(k, ch[k]))) { ghiChu.push(`"${ten}": giá trị ngoài min/max, bỏ`); continue; }
  if (ks.every(k => d(k) === ch[k])) { ghiChu.push(`"${ten}": trùng mặc định, bỏ`); continue; }
  cases.push(caDoi(ten, ch, o));
}

// 5. Rule chuẩn bảng 6.2: dò giá trị tới khi rule báo
const RULE = [
  { re: /^Ek\+Kd<=Tw$/, p: "Ek", dir: 1, step: 50 },
  { re: /Hn<=20mm/, fix: { DaNguong: true }, p: "Hn", dir: 1, step: 10 },
  { re: /^or\(not\(NemChen\),Nk<=700mm\)$/, p: "H", dir: 1, step: 100,
    alt: [{ fix: { H: "max" }, p: "Nc", dir: -1, step: 50 }, { fix: { H: "max", Nc: "min" }, p: "Nd", dir: -1, step: 50 }] },
  { re: /Glt>=200mm/, p: "Glt", dir: -1, step: 50 },
  { re: /Glt>=Bt/, fix: { BoTru: true }, p: "Bt", dir: 1, step: 50 },
  { re: /Btt>=800mm/, fix: { TiepCan: true }, p: "W", dir: -1, step: 100,
    alt: [{ fix: { TiepCan: true }, p: "Td", dir: 1, step: 10 }, { fix: { TiepCan: true, Td: "max" }, p: "Kb", dir: 1, step: 10 }] },
  { re: /Btt>=900mm/, fix: { CuaChinh: true }, p: "W", dir: -1, step: 100,
    alt: [{ fix: { CuaChinh: true }, p: "Td", dir: 1, step: 10 }, { fix: { CuaChinh: true, Td: "max" }, p: "Kb", dir: 1, step: 10 }] },
  { re: /Kc<=15mm/, p: "Kc", dir: 1, step: 5 },
  { re: /^En\+Rde\/2<=Bw\/2$/, p: "Rde", dir: 1, step: 10 },
  { re: /^Zb3\+Cbl\/2<=H-Kb$/, p: "Cbl", dir: 1, step: 10 },
];
const RULE_TEN = ["Ek + Kd <= Tw", "Hn <= 20 mm", "Nk <= 700 mm", "Glt >= 200 mm", "Glt >= Bt", "Btt >= 800 mm", "Btt >= 900 mm", "Kc <= 15 mm", "En + Rde / 2 <= Bw / 2", "Zb3 + Cbl / 2 <= H - Kb"];
RULE.forEach((R, i) => {
  const rule = (fam.rules || []).find(r => R.re.test(norm(r.must)));
  if (!rule) { ghiChu.push(`family không có rule chuẩn "${RULE_TEN[i]}"`); return; }
  const khongDuoc = [];
  for (const A of [R, ...(R.alt || [])]) if (doRule(rule, A, khongDuoc)) return;
  ghiChu.push(`rule "${rule.msg}": không gây ra được (${khongDuoc.join("; ")})`);
});
// Dò một cách: giữ A.fix ("min"/"max" = biên của tham số), đổi A.p theo bước từ giá trị mặc định. Trả true nếu đã thêm ca.
function doRule(rule, A, khongDuoc) {
  const fix = {};
  for (const [k, v] of Object.entries(A.fix || {})) {
    if (!PAR.has(k)) continue;
    const x = v === "max" || v === "min" ? PAR.get(k)[v] : v;
    if (x === undefined || (typeof x === "number" && !free(k))) { khongDuoc.push(`${k} không đổi được`); return false; }
    fix[k] = x;
  }
  if (!free(A.p)) { khongDuoc.push(`${A.p} là công thức hay không có`); return false; }
  const v0 = d(A.p);
  for (let k = 0; k <= 200; k++) {
    // bước tròn theo A.step (vd. W 1125 → 1100, 1000, ...)
    const goc = A.dir > 0 ? Math.floor(v0 / A.step) * A.step : Math.ceil(v0 / A.step) * A.step;
    const x = k ? r2(goc + A.dir * k * A.step) : v0;
    if (k && !inRange(A.p, x)) { khongDuoc.push(`dò ${A.p} hết min/max`); return false; }
    const ch = { ...fix, ...(k ? { [A.p]: x } : {}) };
    const c = { name: "", ...(TYPE !== undefined ? { type: TYPE } : {}), ...inputs(ch) };
    const r = evalCase(c), is = r.issues || [];
    const hit = is.find(i => (i.msg || "").includes(rule.msg) && (i.lv === "error") === (rule.level === "error"));
    if (!hit) continue;
    if (rule.level !== "error" && is.some(i => i.lv === "error")) { khongDuoc.push(`dò ${A.p}: khi báo thì có cả lỗi khác`); return false; }
    const moTa = Object.entries(ch).map(([a, b]) => `${a} ${b}`).join(", ") || "mặc định";
    c.name = `[6.3] Rule ${rule.level}: ${moTa} → ${rule.msg}`;
    c.expect = rule.level === "error" ? { ok: false, error: [rule.msg] } : { ok: true, warn: [rule.msg] };
    cases.push(c);
    return true;
  }
  khongDuoc.push(`dò ${A.p} 200 bước`);
  return false;
}

// ---- tự chạy các ca sinh ra
const tu = chayThu(InnoFamily, F, { cases });
const tuDong = `tự chạy: ${tu.pass}/${cases.length} ca đạt`;
let exit = tu.fail.length ? 1 : 0;
const thuFile = path.join(path.dirname(opt.file), "thu.json");

if (opt.so) {
  if (!fs.existsSync(thuFile)) { console.log(`KHÁC  ${opt.file}: chưa có thu.json (sinh được ${cases.length} ca)`); process.exit(1); }
  const tay = JSON.parse(bomOff(fs.readFileSync(thuFile, "utf8"))).cases || [];
  const kq = soSanh(cases, tay);
  const ten = path.basename(path.dirname(opt.file));
  const khac = kq.thieu.length + kq.khac.length;
  console.log(`${khac ? "KHÁC " : "KHỚP "} ${ten}: sinh ${cases.length} ca, khớp ${kq.khop} (so ${kq.muc} mục chung, ${kq.them} mục chỉ ca sinh có), ` +
    `cùng loại khác số ${kq.loai.length}, thiếu ${kq.thieu.length}, khác ${kq.khac.length}; ${tuDong}`);
  for (const s of kq.khac) console.log("    khác: " + s);
  for (const s of kq.thieu) console.log("    thiếu: " + s);
  for (const s of kq.loai) console.log("    cùng loại khác số (không so): " + s);
  if (khac) exit = 1;
} else {
  const text = JSON.stringify({ cases }, null, 2) + "\n";
  if (opt.ghi) {
    if (fs.existsSync(thuFile)) {
      let n = 1;
      while (fs.existsSync(`${thuFile}.bak-${n}`)) n++;
      fs.copyFileSync(thuFile, `${thuFile}.bak-${n}`);
      console.log(`Chép thu.json cũ ra ${thuFile}.bak-${n}`);
    }
    fs.writeFileSync(thuFile, text);
    console.log(`Ghi ${cases.length} ca vào ${thuFile}`);
  } else if (opt.out) {
    if (path.resolve(opt.out) === path.resolve(thuFile) && fs.existsSync(thuFile)) bad("--out trỏ vào thu.json đang có: dùng --ghi (có sao lưu)");
    fs.mkdirSync(path.dirname(path.resolve(opt.out)), { recursive: true });
    fs.writeFileSync(opt.out, text);
    console.log(`Ghi ${cases.length} ca vào ${opt.out}`);
  } else process.stdout.write(text);
  const log = opt.out || opt.ghi ? console.log : console.error;
  log(tuDong);
}
const log = opt.so || opt.out || opt.ghi ? console.log : console.error;
for (const f of tu.fail) for (const m of f.msgs) log(`    tự chạy "${f.name}": ${m}`);
for (const g of ghiChu) log("    ghi chú: " + g);
process.exit(exit);

// ---- so ca sinh với ca viết tay
function soSanh(sinh, tay) {
  // đầu vào chuẩn hoá: bỏ khoá đặt đúng giá trị sẵn có của type (vd. "DaNguong": false khi mặc định đã false)
  const envType = new Map();
  const daoVao = c => {
    const t = c.type ?? TYPE;
    if (!envType.has(t)) envType.set(t, evalCase(t !== undefined ? { type: t } : {}).env);
    const ch = { ...(c.typeValues || {}), ...(c.inst || {}) };
    const ks = Object.keys(ch).filter(k => val(envType.get(t), k) !== ch[k]).sort();
    return JSON.stringify({ t, ch: ks.map(k => [k, ch[k]]) });
  };
  const khoaDoi = c => Object.keys({ ...(c.typeValues || {}), ...(c.inst || {}) }).sort().join(",") + "|" + (c.type ?? TYPE);
  const out = { khop: 0, muc: 0, them: 0, thieu: [], khac: [], loai: [] };
  const near = (a, b) => typeof a === "number" && typeof b === "number" ? Math.abs(a - b) <= 0.01 : a === b;
  for (const g of sinh) {
    const ge = g.expect;
    const ruleMsg = (ge.error || ge.warn || [])[0];
    if (ruleMsg) { // ca rule: ghép theo thông báo
      const h = tay.find(h => [...[].concat(h.expect?.error || []), ...[].concat(h.expect?.warn || [])].some(s => s && ruleMsg.includes(s)));
      if (!h) { out.thieu.push(`${g.name}`); continue; }
      out.muc++;
      const lvTay = [].concat(h.expect.error || []).some(s => ruleMsg.includes(s)) ? "error" : "warn";
      const lvSinh = ge.error ? "error" : "warn";
      if (lvTay !== lvSinh || (h.expect.ok !== undefined && h.expect.ok !== ge.ok)) out.khac.push(`"${h.name}": mức/ok khác (tay ${lvTay} ok ${h.expect.ok}, sinh ${lvSinh} ok ${ge.ok})`);
      else out.khop++;
      continue;
    }
    const h = tay.find(h => daoVao(h) === daoVao(g));
    if (!h) {
      const l = tay.find(h => khoaDoi(h) === khoaDoi(g) && Object.keys({ ...(g.typeValues || {}), ...(g.inst || {}) }).length);
      if (l) out.loai.push(`${g.name}  ~  "${l.name}"`); else out.thieu.push(g.name);
      continue;
    }
    const he = h.expect || {}, sai = [];
    let muc = 0, them = 0;
    const so = (ten, a, b) => { if (b === undefined) { them++; return; } muc++; if (!near(a, b)) sai.push(`${ten}: sinh ${JSON.stringify(a)}, tay ${JSON.stringify(b)}`); };
    if (ge.ok !== undefined) so("ok", ge.ok, he.ok);
    if (ge.noWarn) { if (he.noWarn === undefined) them++; else muc++; if (he.warn) sai.push("sinh noWarn, tay mong cảnh báo"); }
    const hs = new Set([].concat(he.show || [])), hh = new Set([].concat(he.hide || []));
    for (const id of ge.show || []) { if (hh.has(id)) { muc++; sai.push(`${id}: sinh show, tay hide`); } else if (hs.has(id)) muc++; else them++; }
    for (const id of ge.hide || []) { if (hs.has(id)) { muc++; sai.push(`${id}: sinh hide, tay show`); } else if (hh.has(id)) muc++; else them++; }
    for (const grp of ["plane", "value"]) for (const [k, a] of Object.entries(ge[grp] || {})) so(`${grp} ${k}`, a, he[grp]?.[k]);
    for (const [k, a] of Object.entries(ge.size || {})) {
      const b = he.size?.[k];
      if (!Array.isArray(b)) { them++; continue; }
      a.forEach((x, i) => { if (x === null || b[i] === null || b[i] === undefined) return; muc++; if (!near(x, b[i])) sai.push(`size ${k}[${i}]: sinh ${x}, tay ${b[i]}`); });
    }
    out.muc += muc; out.them += them;
    if (sai.length) out.khac.push(`"${h.name}": ${sai.join("; ")}`); else out.khop++;
  }
  return out;
}
