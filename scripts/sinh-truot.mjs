// Sinh family.json cho family trượt 2 cánh (cửa đi, cửa sổ) cửa đi 3 cánh lồng 3 ray (`canh: 3`), 4 cánh (`canh: 4`), 6 cánh 3 ray (`canh: 6`) từ MỘT bộ khuôn + cánh trượt chung.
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
  const out = m.lod ? thamSoLod(m, ps) : ps;
  // m.doi: { key: {...} } sửa tên/tip/công thức riêng family (vd. Bw, Btt của cửa 4 cánh); giá trị undefined = bỏ khoá đó
  const doi = m.doi ? out.map((p) => (m.doi[p.key] ? boRong({ ...p, ...m.doi[p.key] }) : p)) : out;
  // m.them: { key: [tham số | "khoá có sẵn"] } chèn sau khoá; chuỗi = dời tham số có sẵn tới đây (vd. cửa góc)
  if (!m.them) return doi;
  const doiCho = new Set(Object.values(m.them).flat().filter((x) => typeof x === "string"));
  const theoKhoa = new Map(doi.map((p) => [p.key, p]));
  return doi.flatMap((p) => (doiCho.has(p.key) ? [] : [p, ...(m.them[p.key] || []).map((x) => (typeof x === "string" ? theoKhoa.get(x) : x))]));
}
const boRong = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

// Hàm tạo tham số (LOD 350 và cửa góc dùng chung)
const HS = "Hằng số (sửa trong family.json)";
const ts = {
  L: (key, name, [def, min, max], tip, by = "type") => ({ key, name, kind: "family", by, data: "length", group: "Kích thước", default: def, min, max, ...(tip ? { tip } : {}) }),
  C: (key, name, v, group, tip) => ({ key, name, kind: "family", by: "type", data: "length", group, tip: tip ? `${HS}; ${tip}` : HS, formula: `${v} mm` }),
  F: (key, name, by, formula, group, tip) => ({ key, name, kind: "family", by, data: "length", group, formula, ...(tip ? { tip } : {}) }),
  T: (key, name, def, min, max, tip) => ({ key, name, kind: "family", by: "type", data: "length", group: "Tiếp giáp", ...(tip ? { tip } : {}), default: def, min, max }),
  B: (key, name, def, group, tip) => ({ key, name, kind: "family", by: "instance", data: "bool", group, default: def, ...(tip ? { tip } : {}) }),
  M: (key, name, def, tip) => ({ key, name, kind: "family", by: "type", data: "material", group: "Vật liệu", default: def, ...(tip ? { tip } : {}) }),
  X: (key, name, def, tip) => ({ key, name, kind: "family", by: "type", data: "text", group: "Nhận diện", default: def, ...(tip ? { tip } : {}) }),
};

// LOD 350 (mau-cua-di.md mục 6), chỉ cửa đi: chèn thêm tham số vào sau khoá có sẵn, đổi Lv thành hằng số
function thamSoLod(m, ps) {
  const { C, F, T, B, M, X } = ts;
  const sau = {
    Tk: [C("Kl", "Khe lắp dựng", 10, "Kích thước", "Khe giữa khuôn và tường, mỗi bên và phía trên; chèn nêm + foam/vữa (không dựng foam)")],
    Tw: [{ key: "Ek", name: "Khuôn lùi so mặt tường trước", kind: "family", by: "instance", data: "length", group: "Kích thước", default: 0, min: 0, max: 1000, tip: "0 = mặt trước khuôn phẳng mặt tường trước (phía ray trước)" }],
    Tv: [
      { key: "Hn", name: "Cao mặt đá ngưỡng so sàn", kind: "family", by: "instance", data: "length", group: "Kích thước", default: 0, min: 0, max: 50, tip: "Chỉ có tác dụng khi bật DaNguong; lối vào cho người khuyết tật: 0 (QCVN 10:2024 2.2.6)" },
      C("Dn", "Bề dày đá ngưỡng", 20, "Kích thước"),
      F("Hnt", "Cao ngạch thực tế", "instance", "if(DaNguong, Hn, 0 mm)", "Kích thước", "Mặt đá ngưỡng (MatDa) so sàn hoàn thiện; khuôn và ray dưới đứng trên mặt này"),
    ],
    Bw: [
      F("Hw", "Chiều cao cánh", "instance", "H - Kb - Hnt - Hr", "Kích thước", "Cánh đứng trên ray dưới (bánh xe trong đố dưới, không dựng)"),
      F("Btt", "Chiều rộng thông thủy", "type", "W - 2 * Kb - Bw", "Kích thước", "Lòng khuôn trừ một cánh khi trượt hết về một bên (QCVN 10:2024 2.3.1)"),
    ],
    Lk: [
      T("Hlt", "Cao lanh tô", 150, 100, 400), T("Glt", "Gối lanh tô mỗi bên", 200, 100, 500, "Từ mép lỗ chờ vào tường"),
      T("Bt", "Rộng bổ trụ", 200, 100, 400),
      T("Nc", "Nêm cách góc khuôn", 200, 100, 400), T("Nd", "Dài nêm", 100, 50, 200),
      F("Nk", "Bước nêm khuôn đứng", "instance", `(H - Hnt - 2 * Nc - Nd) / ${(m.nv ?? 4) - 1}`, "Tiếp giáp", `${m.nv ?? 4} nêm mỗi khuôn đứng, chia đều giữa 2 nêm cách góc Nc`),
      ...(m.canh >= 3 ? [F("Ntk", "Bước nêm khuôn trên", "type", `(W - 2 * Nc - Nd) / ${(m.nh ?? 6) - 1}`, "Tiếp giáp", `${m.nh ?? 6} nêm trên khuôn trên (cửa rộng), chia đều giữa 2 nêm cách góc Nc`)] : []),
      T("Ltc", "Cạnh vùng tiếp cận", 1400, 1400, 2000, "Khoảng trống trước và sau cửa (QCVN 10:2024 2.3.2: tối thiểu 1400 x 1400)"),
      T("Hvt", "Cao khối vùng tiếp cận", 10, 5, 50),
      F("En", "Tâm tay nắm cách mép cánh", "type", "Bc / 2", "Phụ kiện", "Từ mép ngoài cánh (sát khuôn đứng): giữa đố đứng ngoài"),
      C("Zn", "Cao độ tâm tay nắm", 1000, "Phụ kiện", "Tính từ sàn hoàn thiện"),
      C("Rde", "Rộng đế khoá", 40, "Phụ kiện"), C("Cde", "Cao đế khoá", 200, "Phụ kiện"), C("Dde", "Dày đế khoá", 10, "Phụ kiện"),
      C("Ln", "Dài tay nắm", 150, "Phụ kiện", "Tay nắm đứng, giữa đế khoá"), C("Bn", "Bản tay nắm", 20, "Phụ kiện"),
      C("Sn", "Tay nắm nhô khỏi mặt cánh", 30, "Phụ kiện", "Tính từ mặt đế khoá"),
    ],
    KyHieuTruot: [
      B("DaNguong", "Có đá ngưỡng", false, "Hiển thị", "Tắt khi cửa không có ngạch"),
      B("LanhTo", "Có lanh tô", true, "Hiển thị", "Tắt khi tường bê tông hoặc dầm đã đỡ lỗ"),
      B("BoTru", "Có bổ trụ", false, "Hiển thị", "Trụ bê tông hai bên lỗ trong tường xây"),
      B("NemChen", "Hiện nêm chèn (điểm neo)", true, "Hiển thị"),
      B("VungTiepCan", "Hiện vùng tiếp cận", false, "Hiển thị", "Khoảng trống Ltc x Ltc trên sàn trước và sau cửa"),
      B("TiepCan", "Cửa cho người khuyết tật tiếp cận", false, "Quy chuẩn", "Bật để cảnh báo thông thủy < 800 (QCVN 10:2024 2.3.1)"),
      B("CuaChinh", "Cửa ra vào công trình", false, "Quy chuẩn", "Bật để cảnh báo thông thủy < 900 (QCVN 10:2024 2.3.1)"),
    ],
    MatKinh: [
      M("MatPhuKien", "Vật liệu phụ kiện", "Inox 304", "Tay nắm, đế khoá"),
      M("MatDa", "Vật liệu đá ngưỡng", "Đá granite"), M("MatLanhTo", "Vật liệu lanh tô, bổ trụ", "Bê tông cốt thép"),
      M("MatNem", "Vật liệu nêm chèn", "Nêm nhựa"), M("MatVung", "Vật liệu vùng tiếp cận", "Vùng thao tác"),
    ],
    HangSX: [
      X("CauTao", "Cấu tạo", "Khuôn, cánh nhôm định hình hệ trượt; kính cường lực đơn", "Hệ nhôm, dày profile, loại kính"),
      X("Gioang", "Gioăng", "Gioăng EPDM kính, chổi quét chồng mí và ray", "Không dựng hình gioăng, chổi (LOD 400)"),
      X("MaPhanLoai", "Mã phân loại", "C1030.10", "Cửa trong C1030.10 (OmniClass 21-03 10 30 10, Uniclass Ss_25_30_20_25); cửa ngoài B2050.10 / B2050.20"),
      X("TieuChuan", "Tiêu chuẩn", "TCVN 9366-2:2012"),
    ],
  };
  const doi = {
    W: { tip: "Phủ bì khuôn; lỗ chờ tường = W + 2 * Kl" },
    H: { tip: "Từ sàn hoàn thiện tới đỉnh khuôn; lỗ chờ tường cao H + Kl" },
  };
  const out = [];
  for (const p of ps) {
    if (p.key === "Lv") out.push(C("Lv", p.name, 20, "Kích thước", "Khối khoét thò ra mỗi mặt tường chủ để cắt thủng chắc chắn; cửa nhôm: 20 mm"));
    else out.push(doi[p.key] ? { ...p, ...doi[p.key] } : p);
    out.push(...(sau[p.key] || []));
  }
  return out;
}

// ---------- Hình học: khuôn + 2 cánh trượt ----------
const rect = (x1, x2, z1, z2) => [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];
const khoi = (id, name, mat, from, to, profile, more = {}) => ({ id, name, kind: "solid", mat, shape: "extrude", from, to, profile, ...more });
// Mũi tên mặt bằng ngoài khuôn (s = 1: mặt trước, s = -1: mặt sau): thân từ đố ngoài tới đố giữa, đầu tại đố giữa
// dx: lệch ngạnh so với mũi theo X (mặc định theo s: mặt trước ngạnh bên phải = mũi chỉ sang trái)
function muiTenBang(x0, x1, y, s, dx = s > 0 ? "Bc / 2" : "-Bc / 2") {
  const dy = s > 0 ? "Kb" : "-Kb";
  return [
    { at: [x0, y], d: ["0 mm", dy] },
    { at: [x1, y], d: ["0 mm", dy] },
    { at: [x1, y], d: [dx, `${dy} + Bc / 4`] },
    { at: [x1, y], d: ["0 mm", dy] },
    { at: [x1, y], d: [dx, `${dy} - Bc / 4`] },
  ];
}

// LOD 350 (mau-cua-di.md mục 6, theo CuaDi/INB-CuaDi-Nhom-1Canh): lỗ chờ, tường, đá ngưỡng, lanh tô, bổ trụ, nêm, vùng tiếp cận,
// tay nắm + đế khoá dạng bao. Cửa trượt: không bản lề, không thanh thoát hiểm, không khe chân cánh (cánh đứng trên ray).
// Tay nắm mỗi cánh ở đố đứng ngoài, mặt KHÔNG đối diện cánh kia (cánh sau: mặt sau; cánh trước: mặt trước) để trượt không vướng;
// mặt còn lại là tay nắm âm (không dựng).
function dungLod(m) {
  const bon = m.canh === 4, ba = m.canh === 3, sau6 = m.canh === 6;
  const nv = m.nv ?? 4, nh = m.nh ?? 6;
  // Tay nắm: ref = mặt mép cánh phía tay nắm, s = 1: tâm bên phải ref (s = -1: bên trái), sau = tay nắm ở mặt sau cánh (ray sau)
  // 2 cánh: đố ngoài mỗi cánh. 4 cánh: chỉ 2 cánh giữa có tay nắm, ở đố tim cửa, mặt trước; cánh biên không tay nắm.
  // 3 cánh lồng: chỉ cánh 3 (ray trước, kéo cánh 2 theo) có tay nắm, đố sát khuôn phải, mặt trước; cánh 1 cố định.
  // 6 cánh 3 ray: như 4 cánh, 2 cánh giữa ray trước (C3, C4) có tay nắm ở đố tim cửa, mặt trước.
  const tay = sau6 ? [
    { id: "C3", ten: "cánh 3", tn: "TnC3", de: ["DeC3a", "DeC3b"], nam: ["NamC3a", "NamC3b"], ref: "TimCua", s: -1, sau: false },
    { id: "C4", ten: "cánh 4", tn: "TnC4", de: ["DeC4a", "DeC4b"], nam: ["NamC4a", "NamC4b"], ref: "TimCua", s: 1, sau: false },
  ] : ba ? [
    { id: "C3", ten: "cánh 3", tn: "TnC3", de: ["DeC3a", "DeC3b"], nam: ["NamC3a", "NamC3b"], ref: "KhuonPhai", s: -1, sau: false },
  ] : bon ? [
    { id: "C2", ten: "cánh 2", tn: "TnC2", de: ["DeC2a", "DeC2b"], nam: ["NamC2a", "NamC2b"], ref: "TimCua", s: -1, sau: false },
    { id: "C3", ten: "cánh 3", tn: "TnC3", de: ["DeC3a", "DeC3b"], nam: ["NamC3a", "NamC3b"], ref: "TimCua", s: 1, sau: false },
  ] : [
    { id: "Trai", ten: "cánh trái", tn: "TnTrai", de: ["DeT1", "DeT2"], nam: ["NamT1", "NamT2"], ref: "KhuonTrai", s: 1, sau: true },
    { id: "Phai", ten: "cánh phải", tn: "TnPhai", de: ["DeP1", "DeP2"], nam: ["NamP1", "NamP2"], ref: "KhuonPhai", s: -1, sau: false },
  ];
  const ks = bon || sau6 ? "cánh biên" : "cánh trái", kt = ba ? "cánh 3" : bon || sau6 ? "cánh giữa" : "cánh phải";
  const coSau = tay.some((h) => h.sau), coTruoc = tay.some((h) => !h.sau);
  // Nêm khuôn trên: 2 cánh: 2 nêm cách góc Nc; 3, 4 cánh (cửa rộng): 6 nêm, bước Ntk
  const rong = bon || ba || sau6;
  const nt = rong ? Array.from({ length: nh }, (_, i) => i + 1).map((i) => [`Nt${i}a`, `Nt${i}b`, `Nêm trên ${i}`]) : [["NtT1", "NtT2", "Nêm trên trái"], ["NtP1", "NtP2", "Nêm trên phải"]];
  const P = (id, name, axis) => [id, name, axis];
  const planes = [
    P("LoTrai", "Mép trái lỗ chờ", "x"), P("LoPhai", "Mép phải lỗ chờ", "x"), P("LoDinh", "Đỉnh lỗ chờ", "z"),
    P("TruTrai", "Mép ngoài bổ trụ trái", "x"), P("TruPhai", "Mép ngoài bổ trụ phải", "x"),
    P("LtTrai", "Đầu trái lanh tô", "x"), P("LtPhai", "Đầu phải lanh tô", "x"), P("LtDinh", "Đỉnh lanh tô", "z"),
    P("MatDa", "Mặt đá ngưỡng", "z"), P("DayDa", "Đáy đá ngưỡng", "z"),
    P("MatTuongSau", "Mặt sau tường", "y"), P("MatTuongTruoc", "Mặt trước tường", "y"), P("TimKhuon", "Tim khuôn theo bề dày", "y"),
    ...tay.map((h) => P(h.tn, `Tâm tay nắm ${h.ten}`, "x")), P("TnZ", "Tâm tay nắm (cao)", "z"),
    ...tay.flatMap((h) => [P(h.de[0], `Đế khoá ${h.ten} đầu 1`, "x"), P(h.de[1], `Đế khoá ${h.ten} đầu 2`, "x")]),
    P("DeDuoi", "Đế khoá dưới", "z"), P("DeTren", "Đế khoá trên", "z"),
    ...(coSau ? [P("DeSau", `Đế khoá ${ks} mặt sau`, "y")] : []), ...(coTruoc ? [P("DeTruoc", `Đế khoá ${kt} mặt trước`, "y")] : []),
    ...tay.flatMap((h) => [P(h.nam[0], `Tay nắm ${h.ten} đầu 1`, "x"), P(h.nam[1], `Tay nắm ${h.ten} đầu 2`, "x")]),
    P("NamDuoi", "Tay nắm dưới", "z"), P("NamTren", "Tay nắm trên", "z"),
    ...(coSau ? [P("NamSau", `Tay nắm ${ks} mặt sau`, "y")] : []), ...(coTruoc ? [P("NamTruoc", `Tay nắm ${kt} mặt trước`, "y")] : []),
    ...Array.from({ length: nv }, (_, i) => i + 1).flatMap((i) => [P(`N${i}Duoi`, `Nêm ${i} đáy`, "z"), P(`N${i}Tren`, `Nêm ${i} đỉnh`, "z")]),
    ...nt.flatMap(([a, b, ten]) => [P(a, `${ten} đầu 1`, "x"), P(b, `${ten} đầu 2`, "x")]),
    P("VtcTrai", "Vùng tiếp cận trái", "x"), P("VtcPhai", "Vùng tiếp cận phải", "x"),
    P("VtcTruoc", "Vùng tiếp cận mép trước", "y"), P("VtcSau", "Vùng tiếp cận mép sau", "y"), P("VtcTren", "Vùng tiếp cận mặt trên", "z"),
  ];
  const D = (id, from, to, value) => ({ id, from, to, value });
  const E = (id, ...eq) => ({ id, eq });
  let k = 6;
  const dn = () => `dn${k++}`;
  const dimTay = tay.flatMap((h) => [
    h.s > 0 ? D(dn(), h.ref, h.tn, "En") : D(dn(), h.tn, h.ref, "En"),
    D(dn(), h.de[0], h.de[1], "Rde"), E(dn(), h.de[0], h.tn, h.de[1]),
    D(dn(), h.nam[0], h.nam[1], "Bn"), E(dn(), h.nam[0], h.tn, h.nam[1]),
  ]);
  const dimMat = [
    ...(coSau ? [D(dn(), "DeSau", "CanhSau1", "Dde"), D(dn(), "NamSau", "DeSau", "Sn")] : []),
    ...(coTruoc ? [D(dn(), "CanhTruoc2", "DeTruoc", "Dde"), D(dn(), "DeTruoc", "NamTruoc", "Sn")] : []),
  ];
  const dimNt = rong
    ? [D("dm9", "Trai", "Nt1a", "Nc"), ...nt.map(([a, b], i) => D(`dm${10 + i}`, a, b, "Nd")),
       ...Array.from({ length: nh - 2 }, (_, j) => j + 1).map((i) => D(`dm${9 + nh + i}`, `Nt${i}a`, `Nt${i + 1}a`, "Ntk")), D(`dm${8 + 2 * nh}`, `Nt${nh}b`, "Phai", "Nc")]
    : [D("dm9", "Trai", "NtT1", "Nc"), D("dm10", "NtT1", "NtT2", "Nd"), D("dm11", "NtP2", "Phai", "Nc"), D("dm12", "NtP1", "NtP2", "Nd")];
  const dims = [
    D("dw1", "MatTuongSau", "MatTuongTruoc", "Tw"), E("dw2", "MatTuongSau", "TimTuong", "MatTuongTruoc"),
    D("dw3", "KhuonTruoc", "MatTuongTruoc", "Ek"),
    D("dl1", "LoTrai", "Trai", "Kl"), D("dl2", "Phai", "LoPhai", "Kl"), D("dl3", "Dinh", "LoDinh", "Kl"),
    D("dl4", "TruTrai", "LoTrai", "Bt"), D("dl5", "LoPhai", "TruPhai", "Bt"),
    D("dl6", "LtTrai", "LoTrai", "Glt"), D("dl7", "LoPhai", "LtPhai", "Glt"), D("dl8", "LoDinh", "LtDinh", "Hlt"),
    D("dz1", "Nguong", "MatDa", "Hnt"), D("dz2", "DayDa", "MatDa", "Dn"),
    D("dn1", "Nguong", "TnZ", "Zn"),
    D("dn2", "DeDuoi", "DeTren", "Cde"), E("dn3", "DeDuoi", "TnZ", "DeTren"),
    D("dn4", "NamDuoi", "NamTren", "Ln"), E("dn5", "NamDuoi", "TnZ", "NamTren"),
    ...dimTay, ...dimMat,
    D("dm1", "MatDa", "N1Duoi", "Nc"), D("dm2", "N1Duoi", "N1Tren", "Nd"),
    ...Array.from({ length: nv - 1 }, (_, j) => j + 2).flatMap((i) => [
      D(i <= 4 ? `dm${2 * i - 1}` : `dmv${2 * i - 1}`, `N${i - 1}Duoi`, `N${i}Duoi`, "Nk"), D(i <= 4 ? `dm${2 * i}` : `dmv${2 * i}`, `N${i}Duoi`, `N${i}Tren`, "Nd")]),
    ...dimNt,
    D("dv1", "VtcTrai", "VtcPhai", "Ltc"), E("dv2", "VtcTrai", "TimCua", "VtcPhai"),
    D("dv3", "MatTuongTruoc", "VtcTruoc", "Ltc"), D("dv4", "VtcSau", "MatTuongSau", "Ltc"), D("dv5", "Nguong", "VtcTren", "Hvt"),
  ];
  const kp = { show: { plan: false } };
  const tuong = ["MatTuongSau", "MatTuongTruoc"], khoet = ["KhoetSau", "KhoetTruoc"];
  const vo = (id, name, when, profile) => ({ id, name, kind: "void", shape: "extrude", from: khoet[0], to: khoet[1], when, cuts: "host", profile });
  const lt = rect("LtTrai", "LtPhai", "LoDinh", "LtDinh");
  const tt = rect("TruTrai", "LoTrai", "Nguong", "LoDinh"), tp = rect("LoPhai", "TruPhai", "Nguong", "LoDinh");
  const nem = (i) => [
    khoi(`NemTrai${i}`, `Nêm khuôn trái ${i}`, "MatNem", "KhuonSau", "KhuonTruoc", rect("LoTrai", "Trai", `N${i}Duoi`, `N${i}Tren`), { when: "NemChen" }),
  ];
  const vung = { when: "VungTiepCan", show: { front: false } };
  const vtc = rect("VtcTrai", "VtcPhai", "Nguong", "VtcTren");
  const solids = [
    ...tay.flatMap((h) => {
      const mat = h.sau ? "mặt sau" : "mặt trước";
      const [de, nam] = h.sau ? [["DeSau", "CanhSau1"], ["NamSau", "DeSau"]] : [["CanhTruoc2", "DeTruoc"], ["DeTruoc", "NamTruoc"]];
      return [
        khoi(`DeKhoa${h.id}`, `Đế khoá ${h.ten} (${mat})`, "MatPhuKien", ...de, rect(...h.de, "DeDuoi", "DeTren"), kp),
        khoi(`TayNam${h.id}`, `Tay nắm ${h.ten} (${mat})`, "MatPhuKien", ...nam, rect(...h.nam, "NamDuoi", "NamTren"), kp),
      ];
    }),
    khoi("DaNguong_", "Đá ngưỡng", "MatDa", ...tuong, rect("LoTrai", "LoPhai", "DayDa", "MatDa"), { when: "DaNguong" }),
    khoi("LanhTo_", "Lanh tô", "MatLanhTo", ...tuong, lt, { when: "LanhTo" }),
    vo("LanhToKhoet", "Khoét tường chỗ lanh tô", "LanhTo", lt),
    khoi("BoTruTrai", "Bổ trụ trái", "MatLanhTo", ...tuong, tt, { when: "BoTru" }),
    khoi("BoTruPhai", "Bổ trụ phải", "MatLanhTo", ...tuong, tp, { when: "BoTru" }),
    vo("BoTruKhoetTrai", "Khoét tường chỗ bổ trụ trái", "BoTru", tt),
    vo("BoTruKhoetPhai", "Khoét tường chỗ bổ trụ phải", "BoTru", tp),
    ...Array.from({ length: nv }, (_, i) => i + 1).flatMap(nem),
    ...Array.from({ length: nv }, (_, i) => i + 1).map((i) => khoi(`NemPhai${i}`, `Nêm khuôn phải ${i}`, "MatNem", "KhuonSau", "KhuonTruoc", rect("Phai", "LoPhai", `N${i}Duoi`, `N${i}Tren`), { when: "NemChen" })),
    ...nt.map(([a, b], i) => khoi(`NemTren${i + 1}`, rong ? `Nêm khuôn trên ${i + 1}` : `Nêm khuôn trên ${i ? "phải" : "trái"}`, "MatNem", "KhuonSau", "KhuonTruoc",
      rect(a, b, "Dinh", "LoDinh"), { when: "NemChen" })),
    khoi("VungTruoc", "Vùng tiếp cận trước cửa", "MatVung", "MatTuongTruoc", "VtcTruoc", vtc, vung),
    khoi("VungSau", "Vùng tiếp cận sau cửa", "MatVung", "VtcSau", "MatTuongSau", vtc, vung),
  ];
  return { planes, dims, solids };
}

function dung(m) {
  const day = m.cua ? "Ray" : "KhuonDay";   // mặt chân cánh: cửa đi = mặt ray dưới, cửa sổ = mặt trên khuôn dưới
  const dd = m.cua ? "Bd" : "Bc";            // đố dưới cánh: cửa sổ 4 đố bằng nhau
  const plan = m.cua ? {} : { show: { plan: false } }; // cửa sổ: kính thay bằng nét glass
  const sub = m.cua ? "swing" : "glass";
  const bot = m.lod ? "MatDa" : "Nguong";    // LOD 350: khuôn, ray đứng trên mặt đá ngưỡng
  const tim = m.lod ? "TimKhuon" : "TimTuong"; // LOD 350: khuôn lùi Ek từ mặt tường trước, cánh đối xứng theo tim khuôn
  const sau6 = m.canh === 6;
  const bon = m.canh === 4, ba = m.canh === 3 || sau6; // ba: 3 ray (mặt y có ray giữa); sau6: 6 cánh trên 3 ray

  const lod = m.lod ? dungLod(m) : null;
  const planes = [
    ["Trai", m.lod ? "Mép trái khuôn" : "Mép trái lỗ", "x", "strong"], ["Phai", m.lod ? "Mép phải khuôn" : "Mép phải lỗ", "x", "strong"],
    ["Dinh", m.lod ? "Đỉnh khuôn" : "Đỉnh lỗ", "z", "strong"],
    ["KhuonTrai", "Khuôn trái", "x"], ["KhuonPhai", "Khuôn phải", "x"], ["KhuonDinh", "Khuôn trên", "z"],
    [day, m.cua ? "Mặt ray dưới" : "Khuôn dưới", "z"],
    ["KhuonSau", "Khuôn mặt sau", "y"], ["KhuonTruoc", "Khuôn mặt trước", "y"],
    ...(sau6 ? [
      ["C1Phai", "Mép phải cánh 1 = mép trái cánh 2", "x"], ["C2Phai", "Mép phải cánh 2", "x"], ["C3Trai", "Mép trái cánh 3", "x"],
      ["C4Phai", "Mép phải cánh 4", "x"], ["C5Trai", "Mép trái cánh 5", "x"], ["C5Phai", "Mép phải cánh 5 = mép trái cánh 6", "x"],
      ...[1, 2, 3, 4, 5, 6].flatMap((i) => [[`C${i}DoTrai`, `Đố đứng trái cánh ${i}`, "x"], [`C${i}DoPhai`, `Đố đứng phải cánh ${i}`, "x"]]),
    ] : ba ? [
      ["C1Phai", "Mép phải cánh 1", "x"], ["C2Trai", "Mép trái cánh 2", "x"], ["C2Phai", "Mép phải cánh 2", "x"], ["C3Trai", "Mép trái cánh 3", "x"],
      ...[1, 2, 3].flatMap((i) => [[`C${i}DoTrai`, `Đố đứng trái cánh ${i}`, "x"], [`C${i}DoPhai`, `Đố đứng phải cánh ${i}`, "x"]]),
    ] : bon ? [
      ["C1Phai", "Mép phải cánh 1", "x"], ["C2Trai", "Mép trái cánh 2", "x"], ["C3Phai", "Mép phải cánh 3", "x"], ["C4Trai", "Mép trái cánh 4", "x"],
      ...[1, 2, 3, 4].flatMap((i) => [[`C${i}DoTrai`, `Đố đứng trái cánh ${i}`, "x"], [`C${i}DoPhai`, `Đố đứng phải cánh ${i}`, "x"]]),
    ] : [
      ["GiuaTrai", "Mép giữa cánh trái", "x"], ["GiuaPhai", "Mép giữa cánh phải", "x"],
      ["DoTraiNgoai", "Đố đứng ngoài cánh trái", "x"], ["DoTraiGiua", "Đố đứng giữa cánh trái", "x"],
      ["DoPhaiGiua", "Đố đứng giữa cánh phải", "x"], ["DoPhaiNgoai", "Đố đứng ngoài cánh phải", "x"],
    ]),
    ["DoTren", "Đố trên cánh", "z"], ["DoDuoi", "Đố dưới cánh", "z"],
    ["CanhSau1", "Cánh sau mặt sau", "y"], ["CanhSau2", "Cánh sau mặt trước", "y"],
    ...(ba ? [["CanhGiua1", "Cánh giữa mặt sau", "y"], ["CanhGiua2", "Cánh giữa mặt trước", "y"]] : []),
    ["CanhTruoc1", "Cánh trước mặt sau", "y"], ["CanhTruoc2", "Cánh trước mặt trước", "y"],
    ["KinhSau1", "Kính cánh sau mặt sau", "y"], ["KinhSau2", "Kính cánh sau mặt trước", "y"],
    ...(ba ? [["KinhGiua1", "Kính cánh giữa mặt sau", "y"], ["KinhGiua2", "Kính cánh giữa mặt trước", "y"]] : []),
    ["KinhTruoc1", "Kính cánh trước mặt sau", "y"], ["KinhTruoc2", "Kính cánh trước mặt trước", "y"],
    ["KhoetSau", "Khối khoét mặt sau", "y"], ["KhoetTruoc", "Khối khoét mặt trước", "y"],
    ...(m.lod ? lod.planes : []),
  ].map(([id, name, axis, ref = "weak"]) => ({ id, name, axis, ref }));

  const D = (id, from, to, value) => ({ id, from, to, value });
  const E = (id, ...eq) => ({ id, eq });
  const dims = [
    D("d1", "Trai", "Phai", "W"), E("d2", "Trai", "TimCua", "Phai"), D("d3", "Nguong", "Dinh", "H"),
    D("d4", "Trai", "KhuonTrai", "Kb"), D("d5", "KhuonPhai", "Phai", "Kb"), D("d6", "KhuonDinh", "Dinh", "Kb"),
    D("d7", bot, day, m.cua ? "Hr" : "Kb"),
    D("d8", "KhuonSau", "KhuonTruoc", "Kd"), E("d9", "KhuonSau", tim, "KhuonTruoc"),
    // 3 cánh lồng: cánh 1 sát khuôn trái, cánh 3 sát khuôn phải, cánh 2 giữa đối xứng qua TimCua; chồng mí Ch mỗi bên suy ra từ Bw
    // 6 cánh: cánh 1, 6 (ray sau) sát khuôn, cánh 2, 5 (ray giữa) kề cánh 1, 6 không chồng mí, cánh 3, 4 (ray trước) gặp nhau ở TimCua, chồng lên cánh 2, 5 một đoạn Ch (suy ra từ Bw)
    ...(sau6 ? [
      D("dc1", "KhuonTrai", "C1Phai", "Bw"), D("dc2", "C1Phai", "C2Phai", "Bw"), D("dc3", "C3Trai", "TimCua", "Bw"),
      D("dc4", "TimCua", "C4Phai", "Bw"), D("dc5", "C5Trai", "C5Phai", "Bw"), D("dc6", "C5Phai", "KhuonPhai", "Bw"),
      ...[["KhuonTrai", "C1Phai"], ["C1Phai", "C2Phai"], ["C3Trai", "TimCua"], ["TimCua", "C4Phai"], ["C5Trai", "C5Phai"], ["C5Phai", "KhuonPhai"]].flatMap(([a, b], i) => [
        D(`dc${7 + 2 * i}`, a, `C${i + 1}DoTrai`, "Bc"), D(`dc${8 + 2 * i}`, `C${i + 1}DoPhai`, b, "Bc")]),
    ] : ba ? [
      D("dc1", "KhuonTrai", "C1Phai", "Bw"), D("dc2", "C2Trai", "C2Phai", "Bw"), E("dc3", "C2Trai", "TimCua", "C2Phai"), D("dc4", "C3Trai", "KhuonPhai", "Bw"),
      ...[["KhuonTrai", "C1Phai"], ["C2Trai", "C2Phai"], ["C3Trai", "KhuonPhai"]].flatMap(([a, b], i) => [
        D(`dc${5 + 2 * i}`, a, `C${i + 1}DoTrai`, "Bc"), D(`dc${6 + 2 * i}`, `C${i + 1}DoPhai`, b, "Bc")]),
    ] :
    // 4 cánh: cánh 1, 4 (biên) sát khuôn, cánh 2, 3 (giữa) gặp nhau ở TimCua; chồng mí suy ra từ Bw
    bon ? [
      D("dc1", "KhuonTrai", "C1Phai", "Bw"), D("dc2", "C2Trai", "TimCua", "Bw"), D("dc3", "TimCua", "C3Phai", "Bw"), D("dc4", "C4Trai", "KhuonPhai", "Bw"),
      ...[["KhuonTrai", "C1Phai"], ["C2Trai", "TimCua"], ["TimCua", "C3Phai"], ["C4Trai", "KhuonPhai"]].flatMap(([a, b], i) => [
        D(`dc${5 + 2 * i}`, a, `C${i + 1}DoTrai`, "Bc"), D(`dc${6 + 2 * i}`, `C${i + 1}DoPhai`, b, "Bc")]),
    ] : [
      D("d10", "GiuaPhai", "GiuaTrai", "Ch"), E("d11", "GiuaPhai", "TimCua", "GiuaTrai"),
      D("d12", "KhuonTrai", "DoTraiNgoai", "Bc"), D("d13", "DoTraiGiua", "GiuaTrai", "Bc"),
      D("d14", "GiuaPhai", "DoPhaiGiua", "Bc"), D("d15", "DoPhaiNgoai", "KhuonPhai", "Bc"),
    ]),
    D("d16", "DoTren", "KhuonDinh", "Bc"), D("d17", day, "DoDuoi", dd),
    // 3 ray: cánh giữa đối xứng qua tim khuôn, khe Kt 2 bên; 2 ray: khe Kt đối xứng qua tim khuôn
    ...(ba ? [
      D("d18", "CanhSau2", "CanhGiua1", "Kt"), E("d19", "CanhGiua1", tim, "CanhGiua2"),
      D("d18b", "CanhGiua2", "CanhTruoc1", "Kt"), D("d20b", "CanhGiua1", "CanhGiua2", "Td"),
      D("d22b", "CanhGiua1", "KinhGiua1", "Lk"), D("d23b", "KinhGiua1", "KinhGiua2", "Tk"),
    ] : [D("d18", "CanhSau2", "CanhTruoc1", "Kt"), E("d19", "CanhSau2", tim, "CanhTruoc1")]),
    D("d20", "CanhSau1", "CanhSau2", "Td"), D("d21", "CanhTruoc1", "CanhTruoc2", "Td"),
    D("d22", "CanhSau1", "KinhSau1", "Lk"), D("d23", "KinhSau1", "KinhSau2", "Tk"),
    D("d24", "CanhTruoc1", "KinhTruoc1", "Lk"), D("d25", "KinhTruoc1", "KinhTruoc2", "Tk"),
    D("dk1", "KhoetSau", "KhoetTruoc", "Tv"), E("dk2", "KhoetSau", "TimTuong", "KhoetTruoc"),
    ...(m.lod ? lod.dims : []),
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
  const sau = [["CanhSau1", "CanhSau2"], ["KinhSau1", "KinhSau2"]], truoc = [["CanhTruoc1", "CanhTruoc2"], ["KinhTruoc1", "KinhTruoc2"]];
  const giua = [["CanhGiua1", "CanhGiua2"], ["KinhGiua1", "KinhGiua2"]];
  // Cánh i của cửa 4 cánh: id khối giữ như rev 1 (C1DoDungTrai, C1Kinh...)
  const canh4 = (i, nhan, [a, b, c, d], [y, k]) => [
    khoi(`C${i}DoDungTrai`, `Đố đứng trái cánh ${i} (${nhan})`, "MatKhung", ...y, rect(a, b, day, "KhuonDinh")),
    khoi(`C${i}DoDungPhai`, `Đố đứng phải cánh ${i} (${nhan})`, "MatKhung", ...y, rect(c, d, day, "KhuonDinh")),
    khoi(`C${i}DoNgangTren`, `Đố trên cánh ${i} (${nhan})`, "MatKhung", ...y, rect(b, c, "DoTren", "KhuonDinh")),
    khoi(`C${i}DoNgangDuoi`, `Đố dưới cánh ${i} (${nhan})`, "MatKhung", ...y, rect(b, c, day, "DoDuoi")),
    khoi(`C${i}Kinh`, `Kính cánh ${i} (${nhan})`, "MatKinh", ...k, rect(b, c, "DoDuoi", "DoTren"), plan),
  ];
  const solids = [
    khoi("KhuonTrai_", "Khuôn đứng trái", "MatKhung", "KhuonSau", "KhuonTruoc", rect("Trai", "KhuonTrai", bot, "Dinh")),
    khoi("KhuonPhai_", "Khuôn đứng phải", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonPhai", "Phai", bot, "Dinh")),
    khoi("KhuonTren", "Khuôn trên", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "KhuonPhai", "KhuonDinh", "Dinh")),
    khoi(m.cua ? "RayDuoi" : "KhuonDuoi", m.cua ? "Ray dưới" : "Khuôn dưới", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "KhuonPhai", bot, day)),
    // 2 cánh: cánh trái chạy ray sau, cánh phải chạy ray trước. 4 cánh: cánh biên (1, 4) ray sau, cánh giữa (2, 3) ray trước
    // 3 cánh lồng: cánh 1 cố định ray sau, cánh 2 ray giữa, cánh 3 ray trước; cánh 3 kéo cánh 2, cả hai trượt về trái chồng lên cánh 1
    ...(sau6 ? [
      ...canh4(1, "biên trái, ray sau", ["KhuonTrai", "C1DoTrai", "C1DoPhai", "C1Phai"], sau),
      ...canh4(2, "giữa trái, ray giữa", ["C1Phai", "C2DoTrai", "C2DoPhai", "C2Phai"], giua),
      ...canh4(3, "trước trái, ray trước", ["C3Trai", "C3DoTrai", "C3DoPhai", "TimCua"], truoc),
      ...canh4(4, "trước phải, ray trước", ["TimCua", "C4DoTrai", "C4DoPhai", "C4Phai"], truoc),
      ...canh4(5, "giữa phải, ray giữa", ["C5Trai", "C5DoTrai", "C5DoPhai", "C5Phai"], giua),
      ...canh4(6, "biên phải, ray sau", ["C5Phai", "C6DoTrai", "C6DoPhai", "KhuonPhai"], sau),
    ] : ba ? [
      ...canh4(1, "cố định, ray sau", ["KhuonTrai", "C1DoTrai", "C1DoPhai", "C1Phai"], sau),
      ...canh4(2, "trượt, ray giữa", ["C2Trai", "C2DoTrai", "C2DoPhai", "C2Phai"], [["CanhGiua1", "CanhGiua2"], ["KinhGiua1", "KinhGiua2"]]),
      ...canh4(3, "trượt, ray trước", ["C3Trai", "C3DoTrai", "C3DoPhai", "KhuonPhai"], truoc),
    ] : bon ? [
      ...canh4(1, "biên trái, ray sau", ["KhuonTrai", "C1DoTrai", "C1DoPhai", "C1Phai"], sau),
      ...canh4(2, "giữa trái, ray trước", ["C2Trai", "C2DoTrai", "C2DoPhai", "TimCua"], truoc),
      ...canh4(3, "giữa phải, ray trước", ["TimCua", "C3DoTrai", "C3DoPhai", "C3Phai"], truoc),
      ...canh4(4, "biên phải, ray sau", ["C4Trai", "C4DoTrai", "C4DoPhai", "KhuonPhai"], sau),
    ] : [
      ...canh("Trai", "Cánh trái", ["KhuonTrai", "DoTraiNgoai", "DoTraiGiua", "GiuaTrai"], true, ...sau),
      ...canh("Phai", "Cánh phải", ["GiuaPhai", "DoPhaiGiua", "DoPhaiNgoai", "KhuonPhai"], false, ...truoc),
    ]),
    ...(m.lod ? lod.solids : []),
    m.lod ? { id: "Khoet", name: "Khối khoét lỗ chờ tường", kind: "void", shape: "extrude", from: "KhoetSau", to: "KhoetTruoc", cuts: "host", profile: rect("LoTrai", "LoPhai", "Nguong", "LoDinh") }
      : { id: "Khoet", name: "Khối khoét tường", kind: "void", shape: "extrude", from: "KhoetSau", to: "KhoetTruoc", profile: rect("Trai", "Phai", "Nguong", "Dinh"), cuts: "host" },
  ];

  const lines = [];
  if (!m.cua) { // nét kính mặt bằng: giữa bề dày kính mỗi cánh
    lines.push(
      { id: "KinhTraiNet", name: "Nét kính cánh trái (mặt bằng)", view: "plan", sub: "glass",
        path: [{ at: ["KhuonTrai", "KinhSau1"], d: ["0 mm", "Tk / 2"] }, { at: ["GiuaTrai", "KinhSau1"], d: ["0 mm", "Tk / 2"] }] },
      { id: "KinhPhaiNet", name: "Nét kính cánh phải (mặt bằng)", view: "plan", sub: "glass",
        path: [{ at: ["GiuaPhai", "KinhTruoc1"], d: ["0 mm", "Tk / 2"] }, { at: ["KhuonPhai", "KinhTruoc1"], d: ["0 mm", "Tk / 2"] }] });
  }
  // 3 cánh lồng: cánh 2, 3 trượt về trái; mũi tên mặt bằng ngoài mặt trước khuôn, mặt đứng giữa cao lỗ
  if (sau6) lines.push(
    { id: "TruotC3", name: "Mũi tên trượt cánh 3 (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("C3DoPhai", "C3DoTrai", "KhuonTruoc", 1) },
    { id: "TruotC4", name: "Mũi tên trượt cánh 4 (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("C4DoTrai", "C4DoPhai", "KhuonTruoc", 1, "-Bc / 2") },
    { id: "TruotC3Dung", name: "Mũi tên trượt cánh 3 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("C3DoPhai", "C3DoTrai", 1) },
    { id: "TruotC4Dung", name: "Mũi tên trượt cánh 4 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("C4DoTrai", "C4DoPhai", -1) },
  );
  else if (ba) lines.push(
    { id: "TruotC2", name: "Mũi tên trượt cánh 2 (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("C2DoPhai", "C2DoTrai", "KhuonTruoc", 1) },
    { id: "TruotC3", name: "Mũi tên trượt cánh 3 (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("C3DoPhai", "C3DoTrai", "KhuonTruoc", 1) },
    { id: "TruotC2Dung", name: "Mũi tên trượt cánh 2 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("C2DoPhai", "C2DoTrai", 1) },
    { id: "TruotC3Dung", name: "Mũi tên trượt cánh 3 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("C3DoPhai", "C3DoTrai", 1) },
  );
  // 4 cánh: mũi tên cho 2 cánh giữa (ray trước) trượt ra 2 bên, đặt ngoài mặt trước khuôn
  else if (bon) lines.push(
    { id: "TruotTrai", name: "Mũi tên trượt cánh 2 (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("C2DoPhai", "C2DoTrai", "KhuonTruoc", 1) },
    { id: "TruotPhai", name: "Mũi tên trượt cánh 3 (mặt bằng)", view: "plan", sub, when: "KyHieuTruot",
      path: muiTenBang("C3DoTrai", "C3DoPhai", "KhuonTruoc", 1, "-Bc / 2") },
    { id: "TruotTraiDung", name: "Mũi tên trượt cánh 2 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("C2DoPhai", "C2DoTrai", 1) },
    { id: "TruotPhaiDung", name: "Mũi tên trượt cánh 3 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("C3DoTrai", "C3DoPhai", -1) },
  );
  // mũi tên mặt bằng: cánh phải ở phía trước khuôn, cánh trái phía sau; mặt đứng: giữa cao lỗ
  else lines.push(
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

// ---------- Cửa trượt góc 90 độ (goc: true), LOD 350 ----------
// Bộ cánh trượt chung: 2 đố đứng (x[0..1], x[2..3]), đố trên, đố dưới, kính; ten = [id, tên] theo thứ tự đố 1, đố 2, trên, dưới, kính
function boCanh(ten, [a, b, c, d], y, k, day, plan = {}) {
  const [d1, d2, tr, du, ki] = ten;
  return [
    khoi(...d1, "MatKhung", ...y, rect(a, b, day, "KhuonDinh")),
    khoi(...d2, "MatKhung", ...y, rect(c, d, day, "KhuonDinh")),
    khoi(...tr, "MatKhung", ...y, rect(b, c, "DoTren", "KhuonDinh")),
    khoi(...du, "MatKhung", ...y, rect(b, c, day, "DoDuoi")),
    khoi(...ki, "MatKinh", ...k, rect(b, c, "DoDuoi", "DoTren"), plan),
  ];
}
// Mũi tên mặt bằng song song trục Y: muiTenBang dựng theo X rồi đổi trục (at, d: [y, x] → [x, y])
const muiTenBangY = (y0, y1, x, s) => muiTenBang(y0, y1, x, s).map(({ at, d }) => ({ at: [at[1], at[0]], d: [d[1], d[0]] }));

// Nhánh 1 trong tường chủ (theo X, Trai -> Phai = W); góc ngoài ở (Phai, KhuonSau); nhánh 2 vuông góc, đi về +Y (mặt trước), dài W2 từ KhuonSau.
// Lớp theo bề dày (từ phía ngoài góc vào trong): gờ Kg, cánh cố định Td, khe Kt, cánh trượt Td, gờ Kg.
// Cánh trượt 2 nhánh gặp nhau ở góc (không trụ góc), trượt ra xa góc, nằm phía trong cánh cố định.
// Tiếp giáp: lanh tô chữ L (nhánh 1 tới góc ngoài tường, nhánh 2 từ mặt trong tường chủ), bổ trụ + nêm ở 2 đầu ngoài,
// tường nhánh 2 giả định dày Tw, khuôn lùi Ek như nhánh 1; chỉ tường chủ bị khoét (tới góc ngoài tường).
function dungGoc() {
  const day = "Ray"; // chỉ cửa đi: cánh đứng trên ray dưới
  const planes = [
    ["Trai", "Mép trái khuôn nhánh 1", "x", "strong"], ["Phai", "Mặt ngoài góc (mép phải khuôn nhánh 1)", "x", "strong"], ["Dinh", "Đỉnh khuôn", "z", "strong"],
    ["KhuonTrai", "Khuôn trái", "x"], ["KhuonDinh", "Khuôn trên", "z"], [day, "Mặt ray dưới", "z"],
    ["DoTren", "Đố trên cánh", "z"], ["DoDuoi", "Đố dưới cánh", "z"],
    // nhánh 1 theo Y
    ["KhuonSau", "Khuôn nhánh 1 mặt sau (mặt ngoài góc)", "y"], ["KhuonTruoc", "Khuôn nhánh 1 mặt trước", "y"], ["TimKhuon", "Tim khuôn nhánh 1", "y"],
    ["C1F1", "Cánh cố định nhánh 1 mặt sau", "y"], ["C1F2", "Cánh cố định nhánh 1 mặt trước", "y"],
    ["C1S1", "Cánh trượt nhánh 1 mặt sau", "y"], ["C1S2", "Cánh trượt nhánh 1 mặt trước", "y"],
    ["KinhF1a", "Kính cố định nhánh 1 mặt sau", "y"], ["KinhF1b", "Kính cố định nhánh 1 mặt trước", "y"],
    ["KinhS1a", "Kính trượt nhánh 1 mặt sau", "y"], ["KinhS1b", "Kính trượt nhánh 1 mặt trước", "y"],
    // nhánh 1 theo X
    ["G1F", "Mép cánh cố định nhánh 1 phía tim", "x"], ["G1S", "Mép cánh trượt nhánh 1 phía tim", "x"],
    ["DoF1a", "Đố đứng ngoài cánh cố định nhánh 1", "x"], ["DoF1b", "Đố đứng giữa cánh cố định nhánh 1", "x"],
    ["DoS1a", "Đố đứng giữa cánh trượt nhánh 1", "x"], ["DoS1b", "Đố đứng góc cánh trượt nhánh 1", "x"],
    // nhánh 2 theo X (lớp bề dày)
    ["K2Trong", "Khuôn nhánh 2 mặt trong", "x"],
    ["C2F2", "Cánh cố định nhánh 2 mặt ngoài", "x"], ["C2F1", "Cánh cố định nhánh 2 mặt trong", "x"],
    ["C2S2", "Cánh trượt nhánh 2 mặt ngoài", "x"], ["C2S1", "Cánh trượt nhánh 2 mặt trong", "x"],
    ["KinhF2a", "Kính cố định nhánh 2 mặt trong", "x"], ["KinhF2b", "Kính cố định nhánh 2 mặt ngoài", "x"],
    ["KinhS2a", "Kính trượt nhánh 2 mặt trong", "x"], ["KinhS2b", "Kính trượt nhánh 2 mặt ngoài", "x"],
    // nhánh 2 theo Y (dọc nhánh)
    ["Dau2", "Mép ngoài khuôn đầu nhánh 2", "y", "strong"], ["KhuonCuoi", "Khuôn đầu nhánh 2", "y"], ["Tim2", "Tim nhánh 2", "y"],
    ["G2F", "Mép cánh cố định nhánh 2 phía tim", "y"], ["G2S", "Mép cánh trượt nhánh 2 phía tim", "y"],
    ["DoF2a", "Đố đứng giữa cánh cố định nhánh 2", "y"], ["DoF2b", "Đố đứng ngoài cánh cố định nhánh 2", "y"],
    ["DoS2a", "Đố đứng góc cánh trượt nhánh 2", "y"], ["DoS2b", "Đố đứng giữa cánh trượt nhánh 2", "y"],
    ["KhoetSau", "Khối khoét mặt sau", "y"], ["KhoetTruoc", "Khối khoét mặt trước", "y"],
    // tiếp giáp
    ["LoTrai", "Mép trái lỗ chờ", "x"], ["LoDau2", "Mép lỗ chờ đầu nhánh 2", "y"], ["LoDinh", "Đỉnh lỗ chờ", "z"],
    ["MatTuong2Trong", "Mặt trong tường nhánh 2 (giả định)", "x"], ["MatTuong2Ngoai", "Mặt ngoài tường nhánh 2 (góc ngoài tường)", "x"],
    ["TruTrai", "Mép ngoài bổ trụ trái", "x"], ["TruDau2", "Mép ngoài bổ trụ đầu nhánh 2", "y"],
    ["LtTrai", "Đầu trái lanh tô", "x"], ["LtDau2", "Đầu lanh tô nhánh 2", "y"], ["LtDinh", "Đỉnh lanh tô", "z"],
    ["MatDa", "Mặt đá ngưỡng", "z"], ["DayDa", "Đáy đá ngưỡng", "z"],
    ["MatTuongSau", "Mặt sau tường", "y"], ["MatTuongTruoc", "Mặt trước tường", "y"],
    ...[1, 2, 3, 4].flatMap((i) => [[`N${i}Duoi`, `Nêm ${i} đáy`, "z"], [`N${i}Tren`, `Nêm ${i} đỉnh`, "z"]]),
    ["NtT1", "Nêm trên trái đầu 1", "x"], ["NtT2", "Nêm trên trái đầu 2", "x"],
    ["NtP1", "Nêm trên phải đầu 1", "x"], ["NtP2", "Nêm trên phải đầu 2", "x"],
    ["Nt2a", "Nêm trên nhánh 2 đầu 1", "y"], ["Nt2b", "Nêm trên nhánh 2 đầu 2", "y"],
    ["VtcTrai", "Vùng tiếp cận trái", "x"], ["VtcPhai", "Vùng tiếp cận phải", "x"],
    ["VtcTruoc", "Vùng tiếp cận mép trước", "y"], ["VtcSau", "Vùng tiếp cận mép sau", "y"], ["VtcTren", "Vùng tiếp cận mặt trên", "z"],
    // phụ kiện: tay nắm cánh trượt nhánh 1 (mặt trước), nhánh 2 (mặt trong)
    ["TnZ", "Tâm tay nắm (cao)", "z"], ["DeDuoi", "Đế khoá dưới", "z"], ["DeTren", "Đế khoá trên", "z"],
    ["NamDuoi", "Tay nắm dưới", "z"], ["NamTren", "Tay nắm trên", "z"],
    ["Tn1", "Tâm tay nắm nhánh 1", "x"], ["De1a", "Đế khoá nhánh 1 đầu 1", "x"], ["De1b", "Đế khoá nhánh 1 đầu 2", "x"],
    ["Nam1a", "Tay nắm nhánh 1 đầu 1", "x"], ["Nam1b", "Tay nắm nhánh 1 đầu 2", "x"],
    ["De1Y", "Đế khoá nhánh 1 mặt trước", "y"], ["Nam1Y", "Tay nắm nhánh 1 mặt trước", "y"],
    ["Tn2", "Tâm tay nắm nhánh 2", "y"], ["De2a", "Đế khoá nhánh 2 đầu 1", "y"], ["De2b", "Đế khoá nhánh 2 đầu 2", "y"],
    ["Nam2a", "Tay nắm nhánh 2 đầu 1", "y"], ["Nam2b", "Tay nắm nhánh 2 đầu 2", "y"],
    ["De2X", "Đế khoá nhánh 2 mặt trong", "x"], ["Nam2X", "Tay nắm nhánh 2 mặt trong", "x"],
  ].map(([id, name, axis, ref = "weak"]) => ({ id, name, axis, ref }));

  const D = (id, from, to, value) => ({ id, from, to, value });
  const E = (id, ...eq) => ({ id, eq });
  const dims = [
    D("d1", "Trai", "Phai", "W"), E("d2", "Trai", "TimCua", "Phai"), D("d3", "Nguong", "Dinh", "H"),
    D("d4", "Trai", "KhuonTrai", "Kb"), D("d6", "KhuonDinh", "Dinh", "Kb"), D("d7", "MatDa", day, "Hr"),
    D("d16", "DoTren", "KhuonDinh", "Bc"), D("d17", day, "DoDuoi", "Bd"),
    // nhánh 1 bề dày
    D("d8", "KhuonSau", "KhuonTruoc", "Kd"), E("d9", "KhuonSau", "TimKhuon", "KhuonTruoc"),
    D("d18", "C1F2", "C1S1", "Kt"), E("d19", "C1F2", "TimKhuon", "C1S1"),
    D("d20", "C1F1", "C1F2", "Td"), D("d21", "C1S1", "C1S2", "Td"),
    D("d22", "C1F1", "KinhF1a", "Lk"), D("d23", "KinhF1a", "KinhF1b", "Tk"),
    D("d24", "C1S1", "KinhS1a", "Lk"), D("d25", "KinhS1a", "KinhS1b", "Tk"),
    // nhánh 1 dọc
    D("d10", "G1S", "G1F", "Ch"), E("d11", "G1S", "TimCua", "G1F"),
    D("d12", "KhuonTrai", "DoF1a", "Bc"), D("d13", "DoF1b", "G1F", "Bc"),
    D("d14", "G1S", "DoS1a", "Bc"), D("d15", "DoS1b", "C2S2", "Bc"),
    // nhánh 2 bề dày (từ mặt ngoài góc Phai vào trong)
    D("e1", "K2Trong", "Phai", "Kd"), D("e2", "C2F2", "Phai", "Kg"), D("e3", "C2F1", "C2F2", "Td"),
    D("e4", "C2S2", "C2F1", "Kt"), D("e5", "C2S1", "C2S2", "Td"),
    D("e6", "C2F1", "KinhF2a", "Lk"), D("e7", "KinhF2a", "KinhF2b", "Tk"),
    D("e8", "C2S1", "KinhS2a", "Lk"), D("e9", "KinhS2a", "KinhS2b", "Tk"),
    // nhánh 2 dọc
    D("e10", "KhuonSau", "Dau2", "W2"), D("e11", "KhuonCuoi", "Dau2", "Kb"), E("e12", "KhuonSau", "Tim2", "Dau2"),
    D("e13", "G2F", "G2S", "Ch"), E("e14", "G2F", "Tim2", "G2S"),
    D("e15", "G2F", "DoF2a", "Bc"), D("e16", "DoF2b", "KhuonCuoi", "Bc"),
    D("e17", "C1S2", "DoS2a", "Bc"), D("e18", "DoS2b", "G2S", "Bc"),
    D("dk1", "KhoetSau", "KhoetTruoc", "Tv"), E("dk2", "KhoetSau", "TimTuong", "KhoetTruoc"),
    // tiếp giáp
    D("dw1", "MatTuongSau", "MatTuongTruoc", "Tw"), E("dw2", "MatTuongSau", "TimTuong", "MatTuongTruoc"),
    D("dw3", "KhuonTruoc", "MatTuongTruoc", "Ek"),
    D("dl1", "LoTrai", "Trai", "Kl"), D("dl2", "Dau2", "LoDau2", "Kl"), D("dl3", "Dinh", "LoDinh", "Kl"),
    D("dl4", "TruTrai", "LoTrai", "Bt"), D("dl5", "LoDau2", "TruDau2", "Bt"),
    D("dl6", "LtTrai", "LoTrai", "Glt"), D("dl7", "LoDau2", "LtDau2", "Glt"), D("dl8", "LoDinh", "LtDinh", "Hlt"),
    D("dw4", "MatTuong2Trong", "K2Trong", "Ek"), D("dw5", "MatTuong2Trong", "MatTuong2Ngoai", "Tw"),
    D("dz1", "Nguong", "MatDa", "Hnt"), D("dz2", "DayDa", "MatDa", "Dn"),
    D("dm1", "MatDa", "N1Duoi", "Nc"), D("dm2", "N1Duoi", "N1Tren", "Nd"),
    D("dm3", "N1Duoi", "N2Duoi", "Nk"), D("dm4", "N2Duoi", "N2Tren", "Nd"),
    D("dm5", "N2Duoi", "N3Duoi", "Nk"), D("dm6", "N3Duoi", "N3Tren", "Nd"),
    D("dm7", "N3Duoi", "N4Duoi", "Nk"), D("dm8", "N4Duoi", "N4Tren", "Nd"),
    D("dm9", "Trai", "NtT1", "Nc"), D("dm10", "NtT1", "NtT2", "Nd"), D("dm11", "NtP2", "Phai", "Nc"), D("dm12", "NtP1", "NtP2", "Nd"),
    D("dm13", "Nt2b", "Dau2", "Nc"), D("dm14", "Nt2a", "Nt2b", "Nd"),
    D("dv1", "VtcTrai", "VtcPhai", "Ltc"), E("dv2", "VtcTrai", "TimCua", "VtcPhai"),
    D("dv3", "MatTuongTruoc", "VtcTruoc", "Ltc"), D("dv4", "VtcSau", "MatTuongSau", "Ltc"), D("dv5", "Nguong", "VtcTren", "Hvt"),
    // phụ kiện
    D("dn1", "Nguong", "TnZ", "Zn"),
    D("dn2", "DeDuoi", "DeTren", "Cde"), E("dn3", "DeDuoi", "TnZ", "DeTren"),
    D("dn4", "NamDuoi", "NamTren", "Ln"), E("dn5", "NamDuoi", "TnZ", "NamTren"),
    D("dn6", "G1S", "Tn1", "En"), D("dn7", "De1a", "De1b", "Rde"), E("dn8", "De1a", "Tn1", "De1b"),
    D("dn9", "Nam1a", "Nam1b", "Bn"), E("dn10", "Nam1a", "Tn1", "Nam1b"),
    D("dn11", "C1S2", "De1Y", "Dde"), D("dn12", "De1Y", "Nam1Y", "Sn"),
    D("dn13", "Tn2", "G2S", "En"), D("dn14", "De2a", "De2b", "Rde"), E("dn15", "De2a", "Tn2", "De2b"),
    D("dn16", "Nam2a", "Nam2b", "Bn"), E("dn17", "Nam2a", "Tn2", "Nam2b"),
    D("dn18", "De2X", "C2S1", "Dde"), D("dn19", "Nam2X", "De2X", "Sn"),
  ];

  // Một cánh góc: id `${pre}DoA/DoB/DoTren/DoDuoi`, `Kinh${pre}`; u = 4 mặt dọc nhánh [mép, đố, đố, mép]
  const canh = (pre, nhan, u, y, k) => boCanh([
    [`${pre}DoA`, `${nhan}: đố đứng đầu A`], [`${pre}DoB`, `${nhan}: đố đứng đầu B`],
    [`${pre}DoTren`, `${nhan}: đố trên`], [`${pre}DoDuoi`, `${nhan}: đố dưới`], [`Kinh${pre}`, `Kính ${nhan.toLowerCase()}`],
  ], u, y, k, day);
  const kp = { show: { plan: false } };
  const tuong = ["MatTuongSau", "MatTuongTruoc"], tuong2 = ["MatTuong2Trong", "MatTuong2Ngoai"], k2 = ["K2Trong", "Phai"];
  const vo = (id, name, when, profile) => ({ id, name, kind: "void", shape: "extrude", from: "KhoetSau", to: "KhoetTruoc", when, cuts: "host", profile });
  const lt = rect("LtTrai", "MatTuong2Ngoai", "LoDinh", "LtDinh");   // nhánh 1: tới góc ngoài tường
  const lt2 = rect("MatTuongTruoc", "LtDau2", "LoDinh", "LtDinh");   // nhánh 2: từ mặt trong tường chủ
  const tt = rect("TruTrai", "LoTrai", "Nguong", "LoDinh"), tp = rect("LoDau2", "TruDau2", "Nguong", "LoDinh");
  const nem = { when: "NemChen" }, vung = { when: "VungTiepCan", show: { front: false } };
  const vtc = rect("VtcTrai", "VtcPhai", "Nguong", "VtcTren");
  const solids = [
    // khuôn nhánh 1: đứng trái, trên, ray dưới chạy tới mặt ngoài góc
    khoi("KhuonTrai_", "Khuôn đứng trái nhánh 1", "MatKhung", "KhuonSau", "KhuonTruoc", rect("Trai", "KhuonTrai", "MatDa", "Dinh")),
    khoi("KhuonTren1", "Khuôn trên nhánh 1 (tới góc)", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "Phai", "KhuonDinh", "Dinh")),
    khoi("RayDuoi1", "Ray dưới nhánh 1 (tới góc)", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "Phai", "MatDa", day)),
    // khuôn nhánh 2: trên, ray dưới từ mặt trước khuôn nhánh 1 tới khuôn đầu nhánh, đứng đầu nhánh
    khoi("KhuonTren2", "Khuôn trên nhánh 2", "MatKhung", ...k2, rect("KhuonTruoc", "KhuonCuoi", "KhuonDinh", "Dinh")),
    khoi("RayDuoi2", "Ray dưới nhánh 2", "MatKhung", ...k2, rect("KhuonTruoc", "KhuonCuoi", "MatDa", day)),
    khoi("KhuonDau2", "Khuôn đứng đầu nhánh 2", "MatKhung", ...k2, rect("KhuonCuoi", "Dau2", "MatDa", "Dinh")),
    // cánh nhánh 1: cố định ray sau (phía ngoài góc), trượt ray trước, cánh trượt chạy tới mặt ngoài cánh trượt nhánh 2
    ...canh("CoDinh1", "Cánh cố định nhánh 1", ["KhuonTrai", "DoF1a", "DoF1b", "G1F"], ["C1F1", "C1F2"], ["KinhF1a", "KinhF1b"]),
    ...canh("Truot1", "Cánh trượt nhánh 1", ["G1S", "DoS1a", "DoS1b", "C2S2"], ["C1S1", "C1S2"], ["KinhS1a", "KinhS1b"]),
    // cánh nhánh 2: cố định ray ngoài (phía Phai), trượt ray trong; cánh trượt bắt đầu từ mặt trước cánh trượt nhánh 1
    ...canh("CoDinh2", "Cánh cố định nhánh 2", ["G2F", "DoF2a", "DoF2b", "KhuonCuoi"], ["C2F1", "C2F2"], ["KinhF2a", "KinhF2b"]),
    ...canh("Truot2", "Cánh trượt nhánh 2", ["C1S2", "DoS2a", "DoS2b", "G2S"], ["C2S1", "C2S2"], ["KinhS2a", "KinhS2b"]),
    // phụ kiện
    khoi("DeKhoa1", "Đế khoá cánh trượt nhánh 1 (mặt trước)", "MatPhuKien", "C1S2", "De1Y", rect("De1a", "De1b", "DeDuoi", "DeTren"), kp),
    khoi("TayNam1", "Tay nắm cánh trượt nhánh 1 (mặt trước)", "MatPhuKien", "De1Y", "Nam1Y", rect("Nam1a", "Nam1b", "NamDuoi", "NamTren"), kp),
    khoi("DeKhoa2", "Đế khoá cánh trượt nhánh 2 (mặt trong)", "MatPhuKien", "De2X", "C2S1", rect("De2a", "De2b", "DeDuoi", "DeTren"), kp),
    khoi("TayNam2", "Tay nắm cánh trượt nhánh 2 (mặt trong)", "MatPhuKien", "Nam2X", "De2X", rect("Nam2a", "Nam2b", "NamDuoi", "NamTren"), kp),
    // tiếp giáp
    khoi("DaNguong1", "Đá ngưỡng nhánh 1", "MatDa", ...tuong, rect("LoTrai", "MatTuong2Ngoai", "DayDa", "MatDa"), { when: "DaNguong" }),
    khoi("DaNguong2", "Đá ngưỡng nhánh 2", "MatDa", ...tuong2, rect("MatTuongTruoc", "LoDau2", "DayDa", "MatDa"), { when: "DaNguong" }),
    khoi("LanhTo1", "Lanh tô nhánh 1 (chữ L, tới góc ngoài)", "MatLanhTo", ...tuong, lt, { when: "LanhTo" }),
    khoi("LanhTo2", "Lanh tô nhánh 2 (chữ L)", "MatLanhTo", ...tuong2, lt2, { when: "LanhTo" }),
    vo("LanhToKhoet", "Khoét tường chủ chỗ lanh tô nhánh 1", "LanhTo", lt),
    khoi("BoTruTrai", "Bổ trụ đầu trái nhánh 1", "MatLanhTo", ...tuong, tt, { when: "BoTru" }),
    khoi("BoTruDau2", "Bổ trụ đầu nhánh 2", "MatLanhTo", ...tuong2, tp, { when: "BoTru" }),
    vo("BoTruKhoetTrai", "Khoét tường chủ chỗ bổ trụ trái", "BoTru", tt),
    ...[1, 2, 3, 4].map((i) => khoi(`NemTrai${i}`, `Nêm khuôn trái ${i}`, "MatNem", "KhuonSau", "KhuonTruoc", rect("LoTrai", "Trai", `N${i}Duoi`, `N${i}Tren`), nem)),
    khoi("NemTren1", "Nêm khuôn trên trái", "MatNem", "KhuonSau", "KhuonTruoc", rect("NtT1", "NtT2", "Dinh", "LoDinh"), nem),
    khoi("NemTren2", "Nêm khuôn trên phía góc", "MatNem", "KhuonSau", "KhuonTruoc", rect("NtP1", "NtP2", "Dinh", "LoDinh"), nem),
    ...[1, 2, 3, 4].map((i) => khoi(`NemDau${i}`, `Nêm khuôn đầu nhánh 2 ${i}`, "MatNem", ...k2, rect("Dau2", "LoDau2", `N${i}Duoi`, `N${i}Tren`), nem)),
    khoi("NemTren3", "Nêm khuôn trên nhánh 2", "MatNem", ...k2, rect("Nt2a", "Nt2b", "Dinh", "LoDinh"), nem),
    khoi("VungTruoc", "Vùng tiếp cận trước nhánh 1", "MatVung", "MatTuongTruoc", "VtcTruoc", vtc, vung),
    khoi("VungSau", "Vùng tiếp cận sau nhánh 1", "MatVung", "VtcSau", "MatTuongSau", vtc, vung),
    { id: "Khoet", name: "Khối khoét lỗ chờ tường chủ (nhánh 1, tới góc ngoài tường)", kind: "void", shape: "extrude", from: "KhoetSau", to: "KhoetTruoc", cuts: "host", profile: rect("LoTrai", "MatTuong2Ngoai", "Nguong", "LoDinh") },
  ];

  const lines = [
    // nhánh 1: cánh trượt (ray trước) trượt sang trái, mũi tên trước khuôn
    { id: "TruotNhanh1", name: "Mũi tên trượt cánh nhánh 1 (mặt bằng)", view: "plan", sub: "swing", when: "KyHieuTruot",
      path: muiTenBang("DoS1b", "DoS1a", "KhuonTruoc", 1) },
    // nhánh 2: cánh trượt (ray trong) trượt về đầu nhánh (+Y), mũi tên phía trong khuôn
    { id: "TruotNhanh2", name: "Mũi tên trượt cánh nhánh 2 (mặt bằng)", view: "plan", sub: "swing", when: "KyHieuTruot",
      path: muiTenBangY("DoS2a", "DoS2b", "K2Trong", -1) },
    // mặt đứng: mũi tên cánh trượt nhánh 1, giữa cao lỗ (nhánh 2 nhìn cạnh, không vẽ)
    { id: "TruotNhanh1Dung", name: "Mũi tên trượt cánh nhánh 1 (mặt đứng)", view: "front", sub: "elev", path: muiTenDung("DoS1b", "DoS1a", 1) },
  ];
  return { planes, dims, solids, lines };
}

function sinh(m) {
  const { planes, dims, solids, lines } = (m.goc ? dungGoc : dung)(m);
  return {
    format: "innofamily/3", id: m.id, rev: m.rev ?? 1, name: m.name, desc: m.desc, author: "BIMTech",
    naming: m.naming, template: m.template, units: { length: "mm", angle: "deg" },
    params: thamSo(m), planes, dims, rules: m.rules, solids, lines, types: m.types,
  };
}

// ---------- Các family ----------
const MAU = [
  {
    nhom: "CuaDi", cua: true, lod: true, rev: 2, name: "INB-CuaDi-Nhom-Truot2Canh", id: "2892047b423160bf8f529e64d30ebfea",
    desc: "Cửa đi nhôm kính 2 cánh trượt (lùa) trên 2 ray, LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh và ray dưới đứng trên mặt đá ngưỡng, khe lắp dựng với tường; cánh trái chạy ray sau, cánh phải chạy ray trước, chồng mí ở giữa; mỗi cánh khung nhôm (2 đố đứng, đố trên, đố dưới) lắp kính; phụ kiện dạng bao: tay nắm + đế khoá ở đố ngoài mỗi cánh (mặt không đối diện cánh kia); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo), vùng tiếp cận 1400x1400 (bật tắt). Mặt bằng: khung, cánh, kính ở vị trí đóng, mũi tên hướng trượt (bật tắt được); mặt đứng: mũi tên hướng trượt mỗi cánh.",
    naming: { idc: "INB", mat: "Nhom", sub: "Truot2Canh" }, template: { id: "door", version: 5 },
    so: { W: [1600, 1200, 3000], H: [2200, 1800, 3000], Kb: [50, 30, 150], Kg: [5, 2, 50], Hr: [20, 5, 80], Td: [45, 30, 80],
          Kt: [10, 4, 40], Ch: [50, 20, 150], Bc: [80, 40, 200], Bd: [100, 40, 400], Tk: [8, 4, 24], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: { Bc: "Bề rộng đố đứng và đố trên của cánh" },
    rules: [
      { must: "Bw > 2 * Bc + 200 mm", level: "error", msg: "Cánh quá hẹp: phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "Ch <= Bc", level: "warn", msg: "Chồng mí rộng hơn đố đứng: kính 2 cánh che nhau" },
      { must: "Bw <= 1500 mm", level: "warn", msg: "Cánh rộng hơn 1500 mm: nặng, vượt tải bánh xe trượt thông dụng" },
      // warn (mau 6.2 ghi error): Kd 110 công thức, Thử co giãn Tw x 0,5 = 100 sẽ bị chặn; khuôn trượt nhô khỏi tường mỏng vẫn lắp được
      { must: "Ek + Kd <= Tw", level: "warn", msg: "Khuôn lọt ra mặt sau tường (Ek + Kd > Tw)" },
      { must: "or(not(DaNguong), Hn <= 20 mm)", level: "warn", msg: "Ngạch cao quá 20 mm" },
      { must: "or(not(NemChen), Nk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn đứng quá 700 mm" },
      { must: "or(not(LanhTo), Glt >= 200 mm)", level: "warn", msg: "Gối lanh tô dưới 200 mm (tường xây)" },
      { must: "or(not(and(BoTru, LanhTo)), Glt >= Bt)", level: "warn", msg: "Lanh tô không gối hết bổ trụ (Glt nhỏ hơn Bt)" },
      { must: "or(not(TiepCan), Btt >= 800 mm)", level: "warn", msg: "Thông thủy dưới 800 mm (QCVN 10:2024 2.3.1)" },
      { must: "or(not(CuaChinh), Btt >= 900 mm)", level: "warn", msg: "Thông thủy cửa ra vào công trình dưới 900 mm (QCVN 10:2024 2.3.1)" },
    ],
    types: { cols: ["W", "H"], rows: [["1600x2200", 1600, 2200], ["2000x2400", 2000, 2400]], default: "1600x2200" },
  },
  {
    nhom: "CuaDi", cua: true, lod: true, canh: 4, rev: 2, name: "INB-CuaDi-Nhom-Truot4Canh", id: "5f3c1e7a9b2d4c6e8a0f1b3d5e7c9a24",
    desc: "Cửa đi nhôm kính 4 cánh trượt (lùa) trên 2 ray, LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh và ray dưới đứng trên mặt đá ngưỡng, khe lắp dựng với tường; 2 cánh biên chạy ray sau, 2 cánh giữa chạy ray trước, chồng mí lên cánh biên một đoạn Ch, 2 cánh giữa gặp nhau ở tim cửa và trượt ra hai bên; mỗi cánh khung nhôm (2 đố đứng, đố trên, đố dưới) lắp kính; phụ kiện dạng bao: tay nắm + đế khoá chỉ ở 2 cánh giữa (đố ở tim cửa, mặt trước; mặt sau tay nắm âm, không dựng); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo; khuôn trên 6 nêm), vùng tiếp cận 1400x1400 (bật tắt). Mặt bằng: khung, cánh, kính ở vị trí đóng, mũi tên hướng trượt 2 cánh giữa (bật tắt được); mặt đứng: mũi tên hướng trượt 2 cánh giữa.",
    naming: { idc: "INB", mat: "Nhom", sub: "Truot4Canh" }, template: { id: "door", version: 5 },
    so: { W: [3000, 2000, 6000], H: [2400, 1800, 3200], Kb: [50, 30, 150], Kg: [5, 2, 50], Hr: [20, 5, 80], Td: [45, 30, 100],
          Kt: [10, 4, 40], Ch: [50, 20, 150], Bc: [80, 40, 200], Bd: [100, 40, 400], Tk: [8, 4, 40], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: { Bc: "Bề rộng đố đứng và đố trên của cánh" },
    doi: {
      Ch: { name: "Chồng mí", tip: "Đoạn cánh giữa chồng lên cánh biên khi đóng" },
      Bw: { formula: "(W - 2 * Kb + 2 * Ch) / 4", tip: "Bề rộng một cánh (4 cánh bằng nhau), tính cả phần chồng mí" },
      Btt: { formula: "W - 2 * Kb - 2 * Bw", tip: "Lòng khuôn trừ 2 cánh giữa khi trượt hết ra 2 bên, chồng lên 2 cánh biên (QCVN 10:2024 2.3.1)" },
      En: { tip: "Từ tim cửa tới tâm tay nắm mỗi cánh giữa: giữa đố đứng ở tim cửa" },
      KyHieuTruot: { tip: "Mũi tên hướng trượt 2 cánh giữa trên mặt bằng" },
    },
    rules: [
      { must: "Bw > 2 * Bc + 200 mm", level: "error", msg: "Cánh quá hẹp: phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "Tk < Td", level: "error", msg: "Kính phải mỏng hơn cánh" },
      { must: "Ch <= Bc", level: "warn", msg: "Chồng mí rộng hơn đố đứng: kính cánh biên bị che" },
      { must: "Bw <= 1500 mm", level: "warn", msg: "Cánh rộng hơn 1500 mm: nặng, vượt tải bánh xe trượt thông dụng" },
      // warn như #3: Thử co giãn Tw x 0,5 = 100 < Kd 110
      { must: "Ek + Kd <= Tw", level: "warn", msg: "Khuôn lọt ra mặt sau tường (Ek + Kd > Tw)" },
      { must: "or(not(DaNguong), Hn <= 20 mm)", level: "warn", msg: "Ngạch cao quá 20 mm" },
      { must: "or(not(NemChen), Nk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn đứng quá 700 mm" },
      { must: "or(not(NemChen), Ntk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn trên quá 700 mm" },
      { must: "or(not(LanhTo), Glt >= 200 mm)", level: "warn", msg: "Gối lanh tô dưới 200 mm (tường xây)" },
      { must: "or(not(and(BoTru, LanhTo)), Glt >= Bt)", level: "warn", msg: "Lanh tô không gối hết bổ trụ (Glt nhỏ hơn Bt)" },
      { must: "or(not(TiepCan), Btt >= 800 mm)", level: "warn", msg: "Thông thủy dưới 800 mm (QCVN 10:2024 2.3.1)" },
      { must: "or(not(CuaChinh), Btt >= 900 mm)", level: "warn", msg: "Thông thủy cửa ra vào công trình dưới 900 mm (QCVN 10:2024 2.3.1)" },
    ],
    types: { cols: ["W", "H"], rows: [["3000x2400", 3000, 2400], ["3600x2400", 3600, 2400]], default: "3000x2400" },
  },
  {
    // Theo ảnh bản vẽ 2850 x 2600 (2026-12-11): khuôn 50, cánh 1 rộng 944, thông thủy 1806 → Ch = (3 * 944 - 2750) / 2 = 41
    nhom: "CuaDi", cua: true, lod: true, canh: 3, rev: 1, name: "INB-CuaDi-Nhom-Truot3Canh", id: "f8239607c525a67349a1386e4b70f9d0",
    desc: "Cửa đi nhôm kính 3 cánh trượt lồng (telescopic) trên 3 ray, LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh và ray dưới đứng trên mặt đá ngưỡng, khe lắp dựng với tường; cánh 1 cố định ray sau sát khuôn trái, cánh 2 ray giữa, cánh 3 ray trước sát khuôn phải, chồng mí Ch giữa các cánh; mở: cánh 3 kéo cánh 2, cả hai trượt về trái chồng lên cánh 1 (thông thủy = lòng khuôn trừ một cánh); mỗi cánh khung nhôm (2 đố đứng, đố trên, đố dưới) lắp kính; phụ kiện dạng bao: tay nắm + đế khoá cánh 3 (đố sát khuôn phải, mặt trước); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo; khuôn trên 6 nêm), vùng tiếp cận 1400x1400 (bật tắt). Mặt bằng: khung, cánh, kính ở vị trí đóng, mũi tên trượt cánh 2, 3 (bật tắt được); mặt đứng: mũi tên trượt cánh 2, 3.",
    naming: { idc: "INB", mat: "Nhom", sub: "Truot3Canh" }, template: { id: "door", version: 5 },
    so: { W: [2850, 1500, 5000], H: [2600, 1800, 3200], Kb: [50, 30, 150], Kg: [5, 2, 50], Hr: [50, 5, 80], Td: [45, 30, 80],
          Kt: [10, 4, 40], Ch: [41, 20, 150], Bc: [80, 40, 200], Bd: [100, 40, 400], Tk: [8, 4, 24], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: { Bc: "Bề rộng đố đứng và đố trên của cánh" },
    doi: {
      Kt: { name: "Khe giữa 2 ray cánh kề nhau", tip: "Khe giữa mặt trước cánh ray sau và mặt sau cánh ray kề trước nó (2 khe)" },
      Ch: { name: "Chồng mí", tip: "Đoạn 2 cánh kề nhau chồng lên nhau khi đóng (cánh 1-2, cánh 2-3)" },
      Kd: { formula: "3 * Td + 2 * Kt + 2 * Kg", tip: "Chiều sâu khuôn theo bề dày tường: 3 cánh, 2 khe giữa 3 ray, gờ khuôn 2 bên; luôn đủ chứa 3 ray cánh" },
      Bw: { formula: "(W - 2 * Kb + 2 * Ch) / 3", tip: "Bề rộng một cánh (3 cánh bằng nhau), tính cả phần chồng mí" },
      Btt: { tip: "Lòng khuôn trừ một cánh: cánh 2, 3 trượt hết về trái chồng lên cánh 1 cố định (QCVN 10:2024 2.3.1)" },
      En: { tip: "Từ mép cánh 3 sát khuôn phải: giữa đố đứng" },
      KyHieuTruot: { tip: "Mũi tên hướng trượt cánh 2, 3 trên mặt bằng" },
    },
    rules: [
      { must: "Bw > 2 * Bc + 200 mm", level: "error", msg: "Cánh quá hẹp: phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "Ch <= Bc", level: "warn", msg: "Chồng mí rộng hơn đố đứng: kính cánh kề bị che" },
      { must: "Bw <= 1500 mm", level: "warn", msg: "Cánh rộng hơn 1500 mm: nặng, vượt tải bánh xe trượt thông dụng" },
      // warn như #3: Thử co giãn Tw x 0,5 = 100 < Kd 165
      { must: "Ek + Kd <= Tw", level: "warn", msg: "Khuôn lọt ra mặt sau tường (Ek + Kd > Tw)" },
      { must: "or(not(DaNguong), Hn <= 20 mm)", level: "warn", msg: "Ngạch cao quá 20 mm" },
      { must: "or(not(NemChen), Nk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn đứng quá 700 mm" },
      { must: "or(not(NemChen), Ntk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn trên quá 700 mm" },
      { must: "or(not(LanhTo), Glt >= 200 mm)", level: "warn", msg: "Gối lanh tô dưới 200 mm (tường xây)" },
      { must: "or(not(and(BoTru, LanhTo)), Glt >= Bt)", level: "warn", msg: "Lanh tô không gối hết bổ trụ (Glt nhỏ hơn Bt)" },
      { must: "or(not(TiepCan), Btt >= 800 mm)", level: "warn", msg: "Thông thủy dưới 800 mm (QCVN 10:2024 2.3.1)" },
      { must: "or(not(CuaChinh), Btt >= 900 mm)", level: "warn", msg: "Thông thủy cửa ra vào công trình dưới 900 mm (QCVN 10:2024 2.3.1)" },
    ],
    types: { cols: ["W", "H"], rows: [["2850x2600", 2850, 2600], ["2400x2400", 2400, 2400], ["3600x2600", 3600, 2600]], default: "2850x2600" },
  },
  {
    // Theo ảnh bản vẽ 6125 x 3100 (2026-12-11): khuôn 50, cánh 1032 rộng, 949 = cánh giữa trừ phần chồng 83 → Ch = 83; 6 * 1032,17 - 2 * 83 = 6025
    nhom: "CuaDi", cua: true, lod: true, canh: 6, nv: 5, nh: 10, rev: 1, name: "INB-CuaDi-Nhom-Truot6Canh", id: "a3d70e5b1c924f86b0e2d4f6a8c1e357",
    desc: "Cửa đi nhôm kính 6 cánh trượt (lùa) trên 3 ray, LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh và ray dưới đứng trên mặt đá ngưỡng, khe lắp dựng với tường; 2 cánh biên (1, 6) ray sau sát khuôn, 2 cánh giữa (2, 5) ray giữa kề cánh biên, 2 cánh trước (3, 4) ray trước gặp nhau ở tim cửa và chồng lên cánh giữa một đoạn Ch; mở: cánh 3, 4 trượt ra hai bên (thông thủy = 2 * (Bw - Ch)); mỗi cánh khung nhôm (2 đố đứng, đố trên, đố dưới) lắp kính; phụ kiện dạng bao: tay nắm + đế khoá chỉ ở cánh 3, 4 (đố ở tim cửa, mặt trước); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo; khuôn đứng 5 nêm, khuôn trên 10 nêm), vùng tiếp cận 1400x1400 (bật tắt). Mặt bằng: khung, cánh, kính ở vị trí đóng, mũi tên trượt cánh 3, 4 (bật tắt được); mặt đứng: mũi tên trượt cánh 3, 4.",
    naming: { idc: "INB", mat: "Nhom", sub: "Truot6Canh" }, template: { id: "door", version: 5 },
    so: { W: [6125, 3000, 9000], H: [3100, 2200, 3600], Kb: [50, 30, 150], Kg: [5, 2, 50], Hr: [50, 5, 80], Td: [45, 30, 80],
          Kt: [10, 4, 40], Ch: [83, 20, 200], Bc: [80, 40, 200], Bd: [100, 40, 400], Tk: [8, 4, 24], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: { Bc: "Bề rộng đố đứng và đố trên của cánh" },
    doi: {
      Kt: { name: "Khe giữa 2 ray cánh kề nhau", tip: "Khe giữa mặt trước cánh ray sau và mặt sau cánh ray kề trước nó (2 khe)" },
      Ch: { name: "Chồng mí", tip: "Đoạn cánh trước (3, 4) chồng lên cánh giữa (2, 5) khi đóng; cánh giữa kề cánh biên, không chồng" },
      Kd: { formula: "3 * Td + 2 * Kt + 2 * Kg", tip: "Chiều sâu khuôn theo bề dày tường: 3 cánh, 2 khe giữa 3 ray, gờ khuôn 2 bên; luôn đủ chứa 3 ray cánh" },
      Bw: { formula: "(W - 2 * Kb + 2 * Ch) / 6", tip: "Bề rộng một cánh (6 cánh bằng nhau), tính cả phần chồng mí" },
      Btt: { formula: "W - 2 * Kb - 4 * Bw", tip: "Cánh 3, 4 trượt hết ra hai bên chồng lên cánh giữa, phần hở giữa cánh 2 và cánh 5 (QCVN 10:2024 2.3.1)" },
      En: { tip: "Từ tim cửa tới tâm tay nắm mỗi cánh trước: giữa đố đứng ở tim cửa" },
      KyHieuTruot: { tip: "Mũi tên hướng trượt cánh 3, 4 trên mặt bằng" },
    },
    rules: [
      { must: "Bw > 2 * Bc + 200 mm", level: "error", msg: "Cánh quá hẹp: phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      // không có rule Tk < Td: Tk max 24 < Td min 30, không xảy ra được
      { must: "Ch <= 2 * Bc", level: "warn", msg: "Chồng mí rộng hơn 2 đố đứng: kính cánh kề bị che" },
      { must: "Bw <= 1500 mm", level: "warn", msg: "Cánh rộng hơn 1500 mm: nặng, vượt tải bánh xe trượt thông dụng" },
      // warn như #3: Thử co giãn Tw x 0,5 = 100 < Kd 165
      { must: "Ek + Kd <= Tw", level: "warn", msg: "Khuôn lọt ra mặt sau tường (Ek + Kd > Tw)" },
      { must: "or(not(DaNguong), Hn <= 20 mm)", level: "warn", msg: "Ngạch cao quá 20 mm" },
      { must: "or(not(NemChen), Nk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn đứng quá 700 mm" },
      { must: "or(not(NemChen), Ntk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn trên quá 700 mm" },
      { must: "or(not(LanhTo), Glt >= 200 mm)", level: "warn", msg: "Gối lanh tô dưới 200 mm (tường xây)" },
      { must: "or(not(and(BoTru, LanhTo)), Glt >= Bt)", level: "warn", msg: "Lanh tô không gối hết bổ trụ (Glt nhỏ hơn Bt)" },
      { must: "or(not(TiepCan), Btt >= 800 mm)", level: "warn", msg: "Thông thủy dưới 800 mm (QCVN 10:2024 2.3.1)" },
      { must: "or(not(CuaChinh), Btt >= 900 mm)", level: "warn", msg: "Thông thủy cửa ra vào công trình dưới 900 mm (QCVN 10:2024 2.3.1)" },
    ],
    types: { cols: ["W", "H"], rows: [["6125x3100", 6125, 3100], ["4800x2700", 4800, 2700]], default: "6125x3100" },
  },
  {
    // Cửa trượt góc 90 độ (#35): hình học dungGoc(); tham số = bộ LOD 350 chung + them (W2, cánh trượt, nhánh 2) + doi (tên, tip nhánh)
    nhom: "CuaDi", cua: true, lod: true, goc: true, rev: 1, name: "INB-CuaDi-Nhom-TruotGoc", id: "7c3e91a05b2d4f86a1e0c94d2b7f5a13",
    desc: "Cửa đi nhôm kính trượt góc 90 độ (góc mở, không trụ góc), LOD 350 (mau-cua-di.md mục 6): 2 nhánh vuông góc; nhánh 1 trong tường chủ (W), nhánh 2 vuông góc về phía mặt trước (W2, Space lật về phía sau); mỗi nhánh 1 cánh cố định phía ngoài góc + 1 cánh trượt phía trong, 2 cánh trượt gặp nhau ở góc và trượt ra xa góc; khuôn nhôm (đứng đầu nhánh, trên, ray dưới) đứng trên mặt đá ngưỡng; mỗi cánh khung nhôm (2 đố đứng, đố trên, đố dưới) lắp kính; phụ kiện dạng bao: tay nắm + đế khoá ở đố phía chồng mí mỗi cánh trượt (mặt trong góc); tiếp giáp: lỗ chờ đúng kích thước thật, khe lắp, lanh tô chữ L trên 2 nhánh gối ở 2 đầu ngoài, bổ trụ ở 2 đầu ngoài (góc không trụ), nêm chèn, đá ngưỡng chữ L, vùng tiếp cận (bật tắt). Tường nhánh 2 giả định dày Tw, khuôn lùi Ek như nhánh 1; chỉ tường chủ bị khoét (tới góc ngoài tường), tường nhánh 2 phải mở lỗ riêng. Mặt bằng: khung, cánh ở vị trí đóng, mũi tên hướng trượt (bật tắt); mặt đứng: mũi tên cánh trượt nhánh 1.",
    naming: { idc: "INB", mat: "Nhom", sub: "TruotGoc" }, template: { id: "door", version: 5 },
    so: { W: [1900, 1200, 3000], H: [2500, 1800, 3000], Kb: [50, 30, 150], Kg: [5, 2, 50], Hr: [50, 5, 80], Td: [45, 30, 80],
          Kt: [10, 4, 40], Ch: [50, 20, 150], Bc: [80, 40, 200], Bd: [100, 40, 400], Tk: [8, 4, 24], Tw: [200, 50, 2000], Lv: [20, 0, 200] },
    tip: {
      Kg: "Thành khuôn ngoài 2 ray cánh, mỗi bên", Hr: "Chiều cao ray dưới tính từ mặt sàn hoàn thiện (mặt đá ngưỡng)",
      Kt: "Khe giữa cánh cố định và cánh trượt", Ch: "Đoạn cánh trượt chồng lên cánh cố định khi đóng, quanh tim mỗi nhánh",
      Bc: "Bề rộng đố đứng và đố trên của cánh",
    },
    them: {
      W: [ts.L("W2", "Bề rộng nhánh 2", [2100, 1200, 3000], "Nhánh vuông góc (về phía mặt trước): từ mặt ngoài góc (mặt sau khuôn nhánh 1) tới mép ngoài khuôn đầu nhánh")],
      Bw: [
        ts.F("Bs", "Bề rộng cánh trượt nhánh 1", "type", "W / 2 + Ch / 2 - Kg - Td - Kt", "Kích thước", "Từ tim nhánh 1 trừ nửa chồng mí tới mặt ngoài cánh trượt nhánh 2 (gặp nhau ở góc)"),
        ts.F("Bw2", "Bề rộng cánh cố định nhánh 2", "type", "(W2 - 2 * Kb + Ch) / 2", "Kích thước", "Từ khuôn đầu nhánh 2 tới tim nhánh 2 cộng nửa chồng mí"),
        ts.F("Bs2", "Bề rộng cánh trượt nhánh 2", "type", "W2 / 2 + Ch / 2 - Kg - 2 * Td - Kt", "Kích thước", "Từ mặt trong cánh trượt nhánh 1 tới tim nhánh 2 cộng nửa chồng mí"),
        "Lk",
      ],
      Btt: [ts.F("Btt2", "Thông thủy nhánh 2", "type", "W2 - Kb - Kd - max(Bw2, Bs2)", "Kích thước", "Từ mép cánh trượt (đã trượt hết về đầu nhánh 2) tới mặt trong khuôn nhánh 1")],
    },
    doi: {
      W: { name: "Bề rộng nhánh 1", tip: "Nhánh trong tường chủ: phủ bì khuôn, từ mép ngoài khuôn trái tới mặt ngoài góc; lỗ chờ tường = W + 2 * Kl" },
      Kl: { tip: `${HS}; Khe giữa khuôn nhánh 1 và tường chủ, mỗi bên và phía trên; chèn nêm + foam/vữa (không dựng foam)` },
      Ek: { tip: "0 = mặt trước khuôn nhánh 1 phẳng mặt tường trước (phía nhánh 2)" },
      Hnt: { tip: "Mặt đá ngưỡng (MatDa) so sàn hoàn thiện; khuôn và ray dưới 2 nhánh đứng trên mặt này" },
      Kd: { tip: "Chiều sâu khuôn mỗi nhánh: 2 cánh, khe giữa 2 ray, gờ khuôn 2 bên" },
      Bw: { name: "Bề rộng cánh cố định nhánh 1", tip: "Từ khuôn trái tới tim nhánh 1 cộng nửa chồng mí" },
      Btt: { name: "Thông thủy nhánh 1", formula: "W - Kb - Kd - max(Bw, Bs)", tip: "Từ mép cánh trượt (đã trượt hết về phía khuôn trái) tới mặt trong khuôn nhánh 2 (QCVN 10:2024 2.3.1)" },
      Nk: { tip: "4 nêm ở khuôn đứng trái, chia đều giữa 2 nêm cách góc Nc" },
      Ltc: { tip: "Khoảng trống trước và sau nhánh 1 (QCVN 10:2024 2.3.2: tối thiểu 1400 x 1400)" },
      En: { tip: "Từ mép cánh trượt phía chồng mí: giữa đố đứng" },
      KyHieuTruot: { tip: "Mũi tên hướng trượt 2 cánh trượt trên mặt bằng" },
      DaNguong: { tip: "Đá dưới khuôn cả 2 nhánh; tắt khi cửa không có ngạch" },
      LanhTo: { tip: "Lanh tô chữ L trên cả 2 nhánh, gối Glt ở 2 đầu ngoài; tắt khi tường bê tông hoặc dầm đã đỡ lỗ" },
      BoTru: { tip: "Trụ bê tông ở 2 đầu ngoài lỗ (trái nhánh 1, đầu nhánh 2); góc không trụ" },
      NemChen: { tip: "Nêm khuôn đứng 2 đầu ngoài và khuôn trên với tường" },
      VungTiepCan: { tip: "Khoảng trống Ltc x Ltc trên sàn trước và sau nhánh 1" },
      MatKhung: { tip: "Khuôn, ray, khung cánh" },
      MatKinh: { tip: undefined },
      CauTao: { default: "Khuôn, cánh nhôm định hình hệ trượt; góc mở không trụ (2 cánh trượt gặp nhau ở góc); kính cường lực đơn" },
      Gioang: { default: "Gioăng EPDM kính, chổi quét chồng mí, ray và mép gặp nhau ở góc" },
    },
    rules: [
      { must: "min(Bw, Bs) > 2 * Bc + 200 mm", level: "error", msg: "Cánh nhánh 1 quá hẹp: mỗi cánh phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "min(Bw2, Bs2) > 2 * Bc + 200 mm", level: "error", msg: "Cánh nhánh 2 quá hẹp: mỗi cánh phải lớn hơn 2 đố đứng cộng 200 mm kính" },
      { must: "Ch <= Bc", level: "warn", msg: "Chồng mí rộng hơn đố đứng: kính cánh trượt và cánh cố định che nhau" },
      { must: "Ek + Kd <= Tw", level: "warn", msg: "Khuôn nhánh 1 lọt ra mặt sau tường (Ek + Kd > Tw)" },
      { must: "or(not(DaNguong), Hn <= 20 mm)", level: "warn", msg: "Ngạch cao quá 20 mm" },
      { must: "or(not(NemChen), Nk <= 700 mm)", level: "warn", msg: "Bước nêm khuôn đứng quá 700 mm" },
      { must: "or(not(LanhTo), Glt >= 200 mm)", level: "warn", msg: "Gối lanh tô dưới 200 mm (tường xây)" },
      { must: "or(not(and(BoTru, LanhTo)), Glt >= Bt)", level: "warn", msg: "Lanh tô không gối hết bổ trụ (Glt nhỏ hơn Bt)" },
      { must: "or(not(TiepCan), min(Btt, Btt2) >= 800 mm)", level: "warn", msg: "Thông thủy dưới 800 mm (QCVN 10:2024 2.3.1)" },
      { must: "or(not(CuaChinh), min(Btt, Btt2) >= 900 mm)", level: "warn", msg: "Thông thủy cửa ra vào công trình dưới 900 mm (QCVN 10:2024 2.3.1)" },
    ],
    types: { cols: ["W", "W2", "H"], rows: [["1900+2100x2500", 1900, 2100, 2500], ["1600+1600x2400", 1600, 1600, 2400]], default: "1900+2100x2500" },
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
