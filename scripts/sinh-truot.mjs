// Sinh family.json cho family trượt 2 cánh (cửa đi, cửa sổ) từ MỘT bộ khuôn + cánh trượt chung.
// Hình học (mặt, kích thước, khối, nét) do hàm dung() tạo; phần riêng mỗi family (tham số, rule, type) nằm ở MAU.
//
// Dùng: node scripts/sinh-truot.mjs [<Ten> ...] [--so]
//   không tên: mọi family trong MAU. Ghi family/<Nhom>/<Ten>/family.json chỉ khi nội dung khác bản đang có
//   (bản đang có cùng nội dung thì giữ nguyên file, kể cả cách xuống dòng).
//   --so: không ghi, chỉ so; khác → in đường dẫn khoá khác đầu tiên, thoát mã 1.
// Sau khi sinh: node scripts/lam-family.mjs family/<Nhom>/<Ten>/family.json (thu.json viết tay).
import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ---------- Tham số ----------
// so: { key: [default, min, max] }; tip riêng: tip: { key: "..." }
function thamSo(m) {
  const L = (key, name, extra = {}) => {
    const [def, min, max] = m.so[key];
    const p = { key, name, kind: "family", by: "type", data: "length", group: "Kích thước", default: def, min, max };
    const tip = m.tip?.[key] ?? extra.tip;
    if (tip) p.tip = tip;
    return p;
  };
  const F = (key, name, by, formula, tip) => ({ key, name, kind: "family", by, data: "length", group: "Kích thước", formula, tip });
  const ps = [
    L("W", "Bề rộng lỗ"), L("H", "Chiều cao lỗ"),
    L("Kb", "Bản khuôn", { tip: "Bề rộng mặt khuôn nhôm nhìn từ mặt đứng" }),
    L("Kg", "Gờ khuôn", { tip: "Thành khuôn ngoài 2 ray cánh, mỗi bên (mặt trước, mặt sau)" }),
    ...(m.cua ? [L("Hr", "Cao ray dưới", { tip: "Chiều cao ray dưới tính từ mặt sàn hoàn thiện" })] : []),
    L("Td", "Bề dày cánh"),
    L("Kt", "Khe giữa 2 ray cánh", { tip: "Khe giữa mặt trước cánh sau và mặt sau cánh trước" }),
    L("Ch", "Chồng mí giữa", { tip: "Đoạn 2 cánh chồng lên nhau ở giữa khi đóng" }),
    L("Bc", "Bản đố cánh"),
    ...(m.cua ? [L("Bd", "Bản đố dưới cánh", { tip: "Chiều cao đố dưới (chân cánh)" })] : []),
    L("Tk", "Bề dày kính"),
    { ...L("Tw", "Bề dày tường chủ", { tip: "Lấy theo bề dày tường chủ khi đặt vào tường" }), by: "instance" },
    L("Lv", "Lề khối khoét", { tip: "Khối khoét thò ra mỗi mặt tường chủ để cắt thủng chắc chắn; cửa nhôm: 20 mm" }),
    F("Tv", "Bề dày khối khoét", "instance", "Tw + 2 * Lv", "Khối khoét dày hơn tường chủ một lề mỗi bên cho chắc thủng"),
    F("Kd", "Bề dày khuôn", "type", "2 * Td + Kt + 2 * Kg", "Chiều sâu khuôn theo bề dày tường: 2 cánh, khe giữa 2 ray, gờ khuôn 2 bên; luôn đủ chứa 2 ray cánh"),
    F("Bw", "Bề rộng cánh", "type", "(W - 2 * Kb + Ch) / 2", "Bề rộng một cánh, tính cả phần chồng mí"),
    F("Lk", "Lề kính trong cánh", "type", "(Td - Tk) / 2", "Từ mặt cánh tới mặt kính: kính nằm giữa bề dày cánh"),
    { key: "KyHieuTruot", name: "Hiện mũi tên trượt", kind: "family", by: "instance", data: "bool", group: "Hiển thị", default: true, tip: "Mũi tên hướng trượt cánh trên mặt bằng" },
    { key: "MatKhung", name: "Vật liệu khung", kind: "family", by: "type", data: "material", group: "Vật liệu", default: "Nhôm sơn tĩnh điện ghi", tip: "Vật liệu của khuôn, ray và khung cánh" },
    { key: "MatKinh", name: "Vật liệu kính", kind: "family", by: "type", data: "material", group: "Vật liệu", default: "Kính trong", tip: "Vật liệu của tấm kính" },
    { key: "HangSX", name: "Hãng / hệ nhôm", kind: "family", by: "type", data: "text", group: "Nhận diện", default: "Chung", tip: "Hãng, hệ profile nhôm; để Chung khi chưa chọn" },
  ];
  return ps;
}

// ---------- Hình học: khuôn + 2 cánh trượt ----------
const rect = (x1, x2, z1, z2) => [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];
const khoi = (id, name, mat, from, to, profile, more = {}) => ({ id, name, kind: "solid", mat, shape: "extrude", from, to, profile, ...more });
// Mũi tên mặt bằng ngoài khuôn (s = 1: mặt trước, s = -1: mặt sau): thân từ đố ngoài tới đố giữa, đầu tại đố giữa
function muiTenBang(x0, x1, y, s) {
  const dy = s > 0 ? "Kb" : "-Kb", dx = s > 0 ? "Bc / 2" : "-Bc / 2";
  return [
    { at: [x0, y], d: ["0 mm", dy] },
    { at: [x1, y], d: ["0 mm", dy] },
    { at: [x1, y], d: [dx, `${dy} + Bc / 4`] },
    { at: [x1, y], d: ["0 mm", dy] },
    { at: [x1, y], d: [dx, `${dy} - Bc / 4`] },
  ];
}

function dung(m) {
  const day = m.cua ? "Ray" : "KhuonDay";   // mặt chân cánh: cửa đi = mặt ray dưới, cửa sổ = mặt trên khuôn dưới
  const dd = m.cua ? "Bd" : "Bc";            // đố dưới cánh: cửa sổ 4 đố bằng nhau
  const plan = m.cua ? {} : { show: { plan: false } }; // cửa sổ: kính thay bằng nét glass
  const sub = m.cua ? "swing" : "glass";

  const planes = [
    ["Trai", "Mép trái lỗ", "x", "strong"], ["Phai", "Mép phải lỗ", "x", "strong"], ["Dinh", "Đỉnh lỗ", "z", "strong"],
    ["KhuonTrai", "Khuôn trái", "x"], ["KhuonPhai", "Khuôn phải", "x"], ["KhuonDinh", "Khuôn trên", "z"],
    [day, m.cua ? "Mặt ray dưới" : "Khuôn dưới", "z"],
    ["KhuonSau", "Khuôn mặt sau", "y"], ["KhuonTruoc", "Khuôn mặt trước", "y"],
    ["GiuaTrai", "Mép giữa cánh trái", "x"], ["GiuaPhai", "Mép giữa cánh phải", "x"],
    ["DoTraiNgoai", "Đố đứng ngoài cánh trái", "x"], ["DoTraiGiua", "Đố đứng giữa cánh trái", "x"],
    ["DoPhaiGiua", "Đố đứng giữa cánh phải", "x"], ["DoPhaiNgoai", "Đố đứng ngoài cánh phải", "x"],
    ["DoTren", "Đố trên cánh", "z"], ["DoDuoi", "Đố dưới cánh", "z"],
    ["CanhSau1", "Cánh sau mặt sau", "y"], ["CanhSau2", "Cánh sau mặt trước", "y"],
    ["CanhTruoc1", "Cánh trước mặt sau", "y"], ["CanhTruoc2", "Cánh trước mặt trước", "y"],
    ["KinhSau1", "Kính cánh sau mặt sau", "y"], ["KinhSau2", "Kính cánh sau mặt trước", "y"],
    ["KinhTruoc1", "Kính cánh trước mặt sau", "y"], ["KinhTruoc2", "Kính cánh trước mặt trước", "y"],
    ["KhoetSau", "Khối khoét mặt sau", "y"], ["KhoetTruoc", "Khối khoét mặt trước", "y"],
  ].map(([id, name, axis, ref = "weak"]) => ({ id, name, axis, ref }));

  const D = (id, from, to, value) => ({ id, from, to, value });
  const E = (id, ...eq) => ({ id, eq });
  const dims = [
    D("d1", "Trai", "Phai", "W"), E("d2", "Trai", "TimCua", "Phai"), D("d3", "Nguong", "Dinh", "H"),
    D("d4", "Trai", "KhuonTrai", "Kb"), D("d5", "KhuonPhai", "Phai", "Kb"), D("d6", "KhuonDinh", "Dinh", "Kb"),
    D("d7", "Nguong", day, m.cua ? "Hr" : "Kb"),
    D("d8", "KhuonSau", "KhuonTruoc", "Kd"), E("d9", "KhuonSau", "TimTuong", "KhuonTruoc"),
    D("d10", "GiuaPhai", "GiuaTrai", "Ch"), E("d11", "GiuaPhai", "TimCua", "GiuaTrai"),
    D("d12", "KhuonTrai", "DoTraiNgoai", "Bc"), D("d13", "DoTraiGiua", "GiuaTrai", "Bc"),
    D("d14", "GiuaPhai", "DoPhaiGiua", "Bc"), D("d15", "DoPhaiNgoai", "KhuonPhai", "Bc"),
    D("d16", "DoTren", "KhuonDinh", "Bc"), D("d17", day, "DoDuoi", dd),
    D("d18", "CanhSau2", "CanhTruoc1", "Kt"), E("d19", "CanhSau2", "TimTuong", "CanhTruoc1"),
    D("d20", "CanhSau1", "CanhSau2", "Td"), D("d21", "CanhTruoc1", "CanhTruoc2", "Td"),
    D("d22", "CanhSau1", "KinhSau1", "Lk"), D("d23", "KinhSau1", "KinhSau2", "Tk"),
    D("d24", "CanhTruoc1", "KinhTruoc1", "Lk"), D("d25", "KinhTruoc1", "KinhTruoc2", "Tk"),
    D("dk1", "KhoetSau", "KhoetTruoc", "Tv"), E("dk2", "KhoetSau", "TimTuong", "KhoetTruoc"),
  ];

  // Một cánh: x = 4 mặt từ trái sang phải [mép, đố, đố, mép]; ngoaiTrai: đố ngoài (sát khuôn) ở bên trái
  const canh = (pre, nhan, x, ngoaiTrai, y, k) => {
    const [a, b, c, d] = x;
    const [ngoai, giua] = ngoaiTrai ? [[a, b], [c, d]] : [[c, d], [a, b]];
    return [
      khoi(`${pre}DoNgoai`, `${nhan}: đố đứng ngoài`, "MatKhung", ...y, rect(...ngoai, day, "KhuonDinh")),
      khoi(`${pre}DoGiua`, `${nhan}: đố đứng giữa`, "MatKhung", ...y, rect(...giua, day, "KhuonDinh")),
      khoi(`${pre}DoTren`, `${nhan}: đố trên`, "MatKhung", ...y, rect(b, c, "DoTren", "KhuonDinh")),
      khoi(`${pre}DoDuoi`, `${nhan}: đố dưới`, "MatKhung", ...y, rect(b, c, day, "DoDuoi")),
      khoi(`Kinh${pre}`, `Kính ${nhan.toLowerCase()}`, "MatKinh", ...k, rect(b, c, "DoDuoi", "DoTren"), plan),
    ];
  };
  const solids = [
    khoi("KhuonTrai_", "Khuôn đứng trái", "MatKhung", "KhuonSau", "KhuonTruoc", rect("Trai", "KhuonTrai", "Nguong", "Dinh")),
    khoi("KhuonPhai_", "Khuôn đứng phải", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonPhai", "Phai", "Nguong", "Dinh")),
    khoi("KhuonTren", "Khuôn trên", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "KhuonPhai", "KhuonDinh", "Dinh")),
    khoi(m.cua ? "RayDuoi" : "KhuonDuoi", m.cua ? "Ray dưới" : "Khuôn dưới", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "KhuonPhai", "Nguong", day)),
    // cánh trái chạy ray sau, cánh phải chạy ray trước
    ...canh("Trai", "Cánh trái", ["KhuonTrai", "DoTraiNgoai", "DoTraiGiua", "GiuaTrai"], true, ["CanhSau1", "CanhSau2"], ["KinhSau1", "KinhSau2"]),
    ...canh("Phai", "Cánh phải", ["GiuaPhai", "DoPhaiGiua", "DoPhaiNgoai", "KhuonPhai"], false, ["CanhTruoc1", "CanhTruoc2"], ["KinhTruoc1", "KinhTruoc2"]),
    { id: "Khoet", name: "Khối khoét tường", kind: "void", shape: "extrude", from: "KhoetSau", to: "KhoetTruoc", profile: rect("Trai", "Phai", "Nguong", "Dinh"), cuts: "host" },
  ];

  const lines = [];
  if (!m.cua) { // nét kính mặt bằng: giữa bề dày kính mỗi cánh
    lines.push(
      { id: "KinhTraiNet", name: "Nét kính cánh trái (mặt bằng)", view: "plan", sub: "glass",
        path: [{ at: ["KhuonTrai", "KinhSau1"], d: ["0 mm", "Tk / 2"] }, { at: ["GiuaTrai", "KinhSau1"], d: ["0 mm", "Tk / 2"] }] },
      { id: "KinhPhaiNet", name: "Nét kính cánh phải (mặt bằng)", view: "plan", sub: "glass",
        path: [{ at: ["GiuaPhai", "KinhTruoc1"], d: ["0 mm", "Tk / 2"] }, { at: ["KhuonPhai", "KinhTruoc1"], d: ["0 mm", "Tk / 2"] }] });
  }
  // mũi tên mặt bằng: cánh phải ở phía trước khuôn, cánh trái phía sau; mặt đứng: giữa cao lỗ
  lines.push(
    { id: "TruotPhai", name: "Mũi tên trượt cánh phải (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("DoPhaiNgoai", "DoPhaiGiua", "KhuonTruoc", 1) },
    { id: "TruotTrai", name: "Mũi tên trượt cánh trái (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("DoTraiNgoai", "DoTraiGiua", "KhuonSau", -1) },
    { id: "TruotPhaiDung", name: "Mũi tên trượt cánh phải (mặt đứng)", view: "front", sub: "elev",
      path: muiTenDung("DoPhaiNgoai", "DoPhaiGiua", 1) },
    { id: "TruotTraiDung", name: "Mũi tên trượt cánh trái (mặt đứng)", view: "front", sub: "elev",
      path: muiTenDung("DoTraiNgoai", "DoTraiGiua", -1) },
  );
  return { planes, dims, solids, lines };
}
// Mũi tên mặt đứng ở giữa cao lỗ: thân lùi vào trong đố 1 bản đố, đầu dài 1 bản đố
function muiTenDung(x0, x1, s) {
  const b = (k) => (s > 0 ? "" : "-") + (k === 1 ? "Bc" : `${k} * Bc`);
  const nb = (k) => (s > 0 ? "-" : "") + (k === 1 ? "Bc" : `${k} * Bc`);
  return [
    { at: [x0, "Nguong"], d: [nb(1), "H / 2"] },
    { at: [x1, "Nguong"], d: [b(1), "H / 2"] },
    { at: [x1, "Nguong"], d: [b(2), "H / 2 + Bc / 2"] },
    { at: [x1, "Nguong"], d: [b(1), "H / 2"] },
    { at: [x1, "Nguong"], d: [b(2), "H / 2 - Bc / 2"] },
  ];
}

function sinh(m) {
  const { planes, dims, solids, lines } = dung(m);
  return {
    format: "innofamily/3", id: m.id, rev: 1, name: m.name, desc: m.desc, author: "BIMTech",
    naming: m.naming, template: m.template, units: { length: "mm", angle: "deg" },
    params: thamSo(m), planes, dims, rules: m.rules, solids, lines, types: m.types,
  };
}

// ---------- Các family ----------
const MAU = [
  {
    nhom: "CuaDi", cua: true, name: "INB-CuaDi-Nhom-Truot2Canh", id: "2892047b423160bf8f529e64d30ebfea",
    desc: "Cửa đi nhôm kính 2 cánh trượt (lùa) trên 2 ray: khuôn nhôm 3 cạnh và ray dưới thấp sát sàn; cánh trái chạy ray sau, cánh phải chạy ray trước, chồng mí ở giữa; mỗi cánh khung nhôm (2 đố đứng, đố trên, đố dưới) lắp kính; khoét lỗ tường chủ bằng khối rỗng. Mặt bằng: khung, cánh, kính ở vị trí đóng, mũi tên hướng trượt (bật tắt được); mặt đứng: mũi tên hướng trượt mỗi cánh.",
    naming: { idc: "INB", mat: "Nhom", sub: "Truot2Canh" }, template: { id: "door", version: 5 },
    so: { W: [1600, 1200, 3000], H: [2200, 1800, 3000], Kb: [50, 30, 150], Kg: [5, 2, 50], Hr: [20, 5, 80], Td: [45, 30, 80],
          Kt: [10, 4, 40], Ch: [50, 20, 150], Bc: [80, 40, 200], Bd: [100, 40, 400], Tk: [8, 4, 24], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: { Bc: "Bề rộng đố đứng và đố trên của cánh" },
    rules: [
      { must: "Bw > 2 * Bc + 200 mm", level: "error", msg: "Cánh quá hẹp: phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "Ch <= Bc", level: "warn", msg: "Chồng mí rộng hơn đố đứng: kính 2 cánh che nhau" },
      { must: "Bw <= 1500 mm", level: "warn", msg: "Cánh rộng hơn 1500 mm: nặng, vượt tải bánh xe trượt thông dụng" },
      { must: "Kd <= Tw", level: "warn", msg: "Khuôn dày hơn tường chủ" },
    ],
    types: { cols: ["W", "H"], rows: [["1600x2200", 1600, 2200], ["2000x2400", 2000, 2400]], default: "1600x2200" },
  },
  {
    nhom: "CuaSo", cua: false, name: "INB-CuaSo-Nhom-Truot2Canh", id: "0f94a38fafebd569d96e635fd53fea4d",
    desc: "Cửa sổ nhôm kính 2 cánh trượt (lùa) trên 2 ray: khuôn nhôm 4 cạnh, cánh trái chạy ray sau, cánh phải chạy ray trước, chồng mí ở giữa; mỗi cánh khung nhôm 4 đố lắp kính; khoét lỗ tường chủ bằng khối rỗng. Mặt bằng: khuôn, cánh ở vị trí đóng, nét kính mỗi cánh, mũi tên hướng trượt (bật tắt được); mặt đứng: mũi tên hướng trượt mỗi cánh.",
    naming: { idc: "INB", mat: "Nhom", sub: "Truot2Canh" }, template: { id: "window", version: 5 },
    so: { W: [1200, 800, 2400], H: [1400, 600, 2000], Kb: [50, 30, 150], Kg: [5, 2, 50], Td: [40, 30, 80],
          Kt: [10, 4, 40], Ch: [40, 20, 150], Bc: [60, 40, 200], Tk: [8, 4, 40], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: { Bc: "Bề rộng 4 đố của cánh (2 đố đứng, đố trên, đố dưới)" },
    rules: [
      { must: "Bw > 2 * Bc + 200 mm", level: "error", msg: "Cánh quá hẹp: phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "H > 2 * Kb + 2 * Bc + 200 mm", level: "error", msg: "Chiều cao lỗ phải lớn hơn 2 bản khuôn, đố trên, đố dưới cộng 200 mm kính" },
      { must: "Tk < Td", level: "error", msg: "Kính phải mỏng hơn cánh" },
      { must: "Ch <= Bc", level: "warn", msg: "Chồng mí rộng hơn đố đứng: kính 2 cánh che nhau" },
      { must: "Bw <= 1200 mm", level: "warn", msg: "Cánh rộng hơn 1200 mm: nặng, kiểm bánh xe trượt hoặc dùng cửa sổ 4 cánh" },
      { must: "Kd <= Tw", level: "warn", msg: "Khuôn dày hơn tường chủ" },
    ],
    types: { cols: ["W", "H"], rows: [["1200x1400", 1200, 1400], ["1600x1400", 1600, 1400]], default: "1200x1400" },
  },
];

// ---------- Ghi JSON: mỗi phần tử mảng một dòng ----------
const one = (v) => JSON.stringify(v).replace(/"(,|:)(?=["{\[\d\-tf])/g, '"$1 ').replace(/([\]}\d]|true|false),(?=["{\[])/g, "$1, ");
function viet(f) {
  const out = Object.entries(f).map(([k, v]) => {
    if (Array.isArray(v) && v.length && typeof v[0] === "object")
      return `  "${k}": [\n${v.map((x) => "    " + one(x)).join(",\n")}\n  ]`;
    if (k === "types") return `  "types": {\n    "cols": ${one(v.cols)},\n    "rows": [\n${v.rows.map((r) => "      " + one(r)).join(",\n")}\n    ],\n    "default": ${one(v.default)}\n  }`;
    return `  "${k}": ${one(v)}`;
  });
  return "{\n" + out.join(",\n") + "\n}\n";
}

function khacDau(a, b, p = "") {
  if (isDeepStrictEqual(a, b)) return null;
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const r = khacDau(a[k], b[k], `${p}.${k}`); if (r) return r; }
  }
  return `${p || "."}: có ${JSON.stringify(b)?.slice(0, 120)} → sinh ${JSON.stringify(a)?.slice(0, 120)}`;
}

const args = process.argv.slice(2);
const so = args.includes("--so");
const la = args.filter((a) => a.startsWith("-") && a !== "--so");
if (la.length) { console.error(`Tham số lạ: ${la.join(" ")}`); process.exit(2); }
const ten = args.filter((a) => !a.startsWith("-"));
const chon = ten.length ? ten.map((t) => MAU.find((m) => m.name === t) || (console.error(`Không có mẫu: ${t} (có: ${MAU.map((m) => m.name).join(", ")})`), process.exit(2))) : MAU;

let loi = 0;
for (const m of chon) {
  const f = sinh(m), file = path.join(ROOT, "family", m.nhom, m.name, "family.json");
  const cu = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
  const k = cu ? khacDau(f, cu) : "chưa có file";
  if (!k) { console.log(`TRÙNG  ${m.name}`); continue; }
  if (so) { console.log(`KHÁC   ${m.name}: ${k}`); loi++; continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, viet(f));
  console.log(`GHI    ${path.relative(ROOT, file)}${cu ? ` (khác: ${k})` : ""}`);
}
process.exit(loi ? 1 : 0);
