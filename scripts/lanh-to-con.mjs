// Lanh tô dạng thư viện con lồng (nested) cho cửa đi: 2 kiểu, chọn bằng tham số type `KieuLanhTo`.
//   1 = lanh tô + cục thí: lanh tô vươn khỏi lỗ mỗi bên `Glt` (300), 4 cục thí vuông `Nd` x `Nd` mỗi bên lỗ trong tường,
//       dày `Dc` theo loại tường (`LoaiTuong` 1: 180 x 180 x 80; 2: 180 x 180 x 180)
//   2 = lanh tô + bổ trụ: lanh tô liền 2 bổ trụ, không vươn ra ngoài (gối `Gle` = `Bt`)
// Hàm thuần: trả { params, rules, planes, dims, solids, libs, nested, ... } để sinh-cua-quay.mjs ghép vào family cha.
// Khối rỗng cắt tường chủ để ở family cha (khối rỗng của cha không cắt thư viện con, nhưng cắt tường chủ), nên hình khoét viết lại ở đây.
import { khoi, rong, rect, thamSo } from "./lod350-cua.mjs";

const HS = "Hằng số (sửa trong family.json)";
// Mã cố định (32 hex) của 2 thư viện con: đổi mã = family khác
export const ID_CUC_THI = "c0e1a7d3b5f24c6e9a8b1d2f3e4c5a60";
export const ID_BO_TRU = "b07a3c91d5e84f2a96c1e8d0a4b7f352";

const P = (id, name, axis) => ({ id, name, axis, ref: "strong" });
const D = (id, from, to, value) => ({ id, from, to, value });
const E = (id, ...eq) => ({ id, eq });
const dai = (key, name, def, min, max, tip) => ({ key, name, kind: "family", by: "type", data: "length", group: "Kích thước", default: def, min, max, ...(tip ? { tip } : {}) });
const mat = (key, name, def) => ({ key, name, kind: "family", by: "type", data: "material", group: "Vật liệu", default: def });
// Điểm (x, z) lệch khỏi tim X và mặt đặt (z = 0 của thư viện con)
const pt = (x, z) => ({ at: ["TimX", "MatDat"], d: [x, z] });
const hcn = (x1, x2, z1, z2) => [pt(x1, z1), pt(x2, z1), pt(x2, z2), pt(x1, z2)];
const thuVien = (id, name, desc, params, planes, dims, solids, cot = ["Hlt", 150]) => ({
  format: "innofamily/3", id, rev: 1, name, desc, author: "BIMTech", naming: { idc: "INB", mat: "BeTong", sub: name.split("-").pop() },
  template: { id: "generic", version: 1 }, units: { length: "mm", angle: "deg" }, params, planes, dims, rules: [], solids,
  types: { cols: [cot[0]], rows: [["Chuan", cot[1]]], default: "Chuan" },
});

// Cục thí đơn (thư viện con của lib1): khối + khối rỗng cắt tường chủ cùng hình; tim X, tim Y giữa cục, đáy cục ở mặt đặt
export const ID_CUC = "5d2f8a64c1b349e7a0f6d3b8e9c14a27";
const libCuc = () => thuVien(ID_CUC, "INB-MoHinh-BeTong-CucThi", "Cục thí bê tông (thư viện con của lanh tô + cục thí): khối vuông Nd x Nd dày Dc, kèm khối rỗng cắt tường chủ cùng hình để tường không tính trùng; tim X, tim Y giữa cục, đáy cục ở mặt đặt.",
  [dai("Nd", "Cạnh cục thí", 180, 100, 300), dai("Dc", "Dày cục thí", 180, 50, 400), mat("Mat", "Vật liệu cục thí", "Bê tông cốt thép")],
  [P("Sau", "Mặt sau", "y"), P("Truoc", "Mặt trước", "y")],
  [D("d1", "Sau", "Truoc", "Dc"), E("d2", "Sau", "TimY", "Truoc")],
  [khoi("Khoi", "Cục thí", "Mat", "Sau", "Truoc", hcn("-(Nd / 2)", "Nd / 2", "0 mm", "Nd")),
   rong("KhoiKhoet", "Khoét tường chỗ cục thí", "Sau", "Truoc", hcn("-(Nd / 2)", "Nd / 2", "0 mm", "Nd"))], ["Nd", 180]);

// Lanh tô + cục thí: lanh tô vươn Gle mỗi bên; mỗi bên lỗ một dãy cục thí (mảng theo z, số Nn, bước Nk)
const lib1 = () => {
  const l = thuVien(ID_CUC_THI, "INB-MoHinh-BeTong-LanhToCucThi", "Lanh tô và cục thí (thư viện con của cửa đi): lanh tô vươn khỏi lỗ mỗi bên Gle; mỗi bên lỗ một dãy cục thí Nd x Nd dày Dc (thư viện con lồng, mảng theo z): tâm cục đầu cách sàn Nc, tâm cục cuối cách đáy lanh tô Nc, bước Nk <= Sc; tim X và tim Y ở giữa lỗ và bề dày tường, mặt đặt ở sàn hoàn thiện.",
    [dai("Wlo", "Rộng lỗ chờ", 1000, 100, 6000), dai("Hlo", "Cao lỗ chờ từ mặt đặt", 2200, 1000, 6000), dai("Gle", "Gối lanh tô mỗi bên", 300, 100, 500),
     dai("Hlt", "Cao lanh tô", 150, 100, 400), dai("Tw", "Bề dày lanh tô (= tường)", 200, 50, 2000), dai("Nc", "Tâm cục thí cách sàn và cách đáy lanh tô", 200, 100, 400),
     dai("Nk", "Bước cục thí", 450, 100, 1500), { key: "Nn", name: "Số cục thí mỗi bên", kind: "family", by: "type", data: "integer", group: "Kích thước", default: 5, min: 2, max: 40 },
     dai("Nd", "Cạnh cục thí", 180, 100, 300), dai("Dc", "Dày cục thí", 180, 50, 400),
     mat("MatL", "Vật liệu lanh tô", "Bê tông cốt thép"), mat("MatC", "Vật liệu cục thí", "Bê tông cốt thép")],
    [P("Sau", "Lanh tô mặt sau", "y"), P("Truoc", "Lanh tô mặt trước", "y")],
    [D("d1", "Sau", "Truoc", "Tw"), E("d2", "Sau", "TimY", "Truoc")],
    [khoi("LanhTo", "Lanh tô", "MatL", "Sau", "Truoc", hcn("-(Wlo / 2) - Gle", "Wlo / 2 + Gle", "Hlo", "Hlo + Hlt"))]);
  const cuc = (id, name, x) => ({ id, name, lib: ID_CUC, type: "Chuan", at: ["TimX", "TimY", "MatDat"], off: [x, "", "Nc - Nd / 2"],
    params: { Nd: "Nd", Dc: "Dc", Mat: "MatC" }, array: { n: "Nn", axis: "z", step: "Nk" } });
  l.nested = [cuc("CtTrai", "Dãy cục thí trái", "-(Wlo / 2) - Nd / 2"), cuc("CtPhai", "Dãy cục thí phải", "Wlo / 2 + Nd / 2")];
  l.libs = { [ID_CUC]: libCuc() };
  return l;
};

// Bổ trụ: 2 trụ rộng Gle (= Bt) từ mặt đặt tới đỉnh lỗ chờ, lanh tô nằm trên 2 trụ, liền khối
const lib2 = () => thuVien(ID_BO_TRU, "INB-MoHinh-BeTong-LanhToBoTru", "Lanh tô và bổ trụ (thư viện con của cửa đi): 2 bổ trụ rộng Gle hai bên lỗ chờ, lanh tô nằm trên 2 trụ không vươn ra ngoài; mặt đặt ở sàn hoàn thiện.",
  [dai("Wlo", "Rộng lỗ chờ", 1000, 100, 6000), dai("Hlo", "Cao lỗ chờ từ mặt đặt", 2200, 1000, 6000), dai("Gle", "Rộng bổ trụ mỗi bên", 200, 100, 500),
   dai("Hlt", "Cao lanh tô", 150, 100, 400), dai("Tw", "Bề dày (= tường)", 200, 50, 2000), mat("Mat", "Vật liệu lanh tô, bổ trụ", "Bê tông cốt thép")],
  [P("Sau", "Mặt sau", "y"), P("Truoc", "Mặt trước", "y")],
  [D("d1", "Sau", "Truoc", "Tw"), E("d2", "Sau", "TimY", "Truoc")],
  [khoi("LanhTo", "Lanh tô", "Mat", "Sau", "Truoc", hcn("-(Wlo / 2) - Gle", "Wlo / 2 + Gle", "Hlo", "Hlo + Hlt")),
   khoi("BoTruTrai", "Bổ trụ trái", "Mat", "Sau", "Truoc", hcn("-(Wlo / 2) - Gle", "-(Wlo / 2)", "0 mm", "Hlo")),
   khoi("BoTruPhai", "Bổ trụ phải", "Mat", "Sau", "Truoc", hcn("Wlo / 2", "Wlo / 2 + Gle", "0 mm", "Hlo"))]);

export function lanhToCon() {
  const len = (key, name, rest) => thamSo(key, name, "type", "length", "Tiếp giáp", rest);
  const so = (key, name, formula, tip) => thamSo(key, name, "instance", "number", "Khối lượng", { formula, tip });
  const dLt = "(W + 2 * Kl + 2 * Gle)";
  const params = {
    LoaiTuong: thamSo("LoaiTuong", "Loại tường (cục thí)", "type", "integer", "Tiếp giáp", { default: 2, min: 1, max: 2,
      tip: "1 = tường 1 gạch, cục thí 180 x 180 x 80; 2 = tường 2 gạch, cục thí 180 x 180 x 180" }),
    KieuLanhTo: thamSo("KieuLanhTo", "Kiểu lanh tô", "type", "integer", "Tiếp giáp", { default: 1, min: 1, max: 2,
      tip: "1 = lanh tô + cục thí (lanh tô vươn ra Glt mỗi bên); 2 = lanh tô + bổ trụ (liền nhau, không vươn ra ngoài)" }),
    Nd: len("Nd", "Cạnh cục thí", { tip: `${HS}; cục thí vuông 180 x 180 (theo mặt tường)`, formula: "180 mm" }),
    Nc: len("Nc", "Tâm cục thí cách sàn, cách đáy lanh tô", { tip: `${HS}; tâm cục thí thấp nhất cách sàn hoàn thiện (Nguong), tâm cục cao nhất cách đáy lanh tô`, formula: "200 mm" }),
    Sc: len("Sc", "Khoảng cách cục thí tối đa", { tip: `${HS}; 1 cục thí mỗi 500 mm theo chiều cao lỗ`, formula: "500 mm" }),
    Nn: thamSo("Nn", "Số cục thí mỗi bên", "instance", "integer", "Tiếp giáp", { formula: "roundup((H + Kl - 2 * Nc) / Sc) + 1", tip: "Chia khoảng giữa 2 tâm cục thí ngoài cùng (H + Kl - 2 Nc) theo Sc, làm tròn lên: bước thực Nk <= Sc" }),
    Nk: thamSo("Nk", "Bước cục thí", "instance", "length", "Tiếp giáp", { formula: "(H + Kl - 2 * Nc) / (Nn - 1)", tip: "Khoảng giữa 2 tâm cục thí liền nhau (<= Sc)" }),
    Dc: len("Dc", "Dày cục thí", { formula: "if(LoaiTuong = 1, 80 mm, 180 mm)", tip: "Theo loại tường: 1 → 80, 2 → 180 (hằng số theo loại tường)" }),
    Gle: len("Gle", "Gối lanh tô thực", { formula: "if(KieuLanhTo = 1, Glt, Bt)", tip: "Kiểu 1: Glt (vươn ra khỏi lỗ); kiểu 2: Bt (liền bổ trụ, không vươn ra ngoài)" }),
    // Khối lượng (m3, m2): công thức theo khối thật; chiều dài (mm) ở dưới
    VLanhTo: so("VLanhTo", "Thể tích lanh tô (m3)", `if(LanhTo, ${dLt} * Hlt * Tw / (1 m * 1 m * 1 m), 0)`, "Bằng 0 khi tắt LanhTo"),
    VBoTru: so("VBoTru", "Thể tích bổ trụ (m3)", "if(and(LanhTo, KieuLanhTo = 2), 2 * Bt * (H + Kl) * Tw / (1 m * 1 m * 1 m), 0)", "2 trụ, từ sàn tới đỉnh lỗ chờ; bằng 0 khi kiểu 1"),
    VCucThi: so("VCucThi", "Thể tích cục thí (m3)", "if(and(LanhTo, KieuLanhTo = 1), 2 * Nn * Nd * Nd * Dc / (1 m * 1 m * 1 m), 0)", "2 * Nn cục thí; bằng 0 khi kiểu 2"),
    SCua: so("SCua", "Diện tích cửa phủ bì (m2)", "W * H / (1 m * 1 m)", "Phủ bì khuôn W x H"),
    SCanh: so("SCanh", "Diện tích cánh một mặt (m2)", "Bw * Hw / (1 m * 1 m)", "Bw x Hw, một mặt cánh"),
    LNguong: thamSo("LNguong", "Dài ngạch chân cửa", "instance", "length", "Khối lượng", { formula: "W + 2 * Kl", tip: "Dài đá ngưỡng / len chân cửa: từ mép lỗ chờ trái tới phải" }),
    LTratKhuon: thamSo("LTratKhuon", "Dài trát hoàn thiện quanh khuôn", "instance", "length", "Khối lượng", { formula: "2 * (2 * H + W)", tip: "Hai mặt tường; mỗi mặt: 2 cạnh đứng + cạnh trên, ôm phủ bì khuôn (không tính chân cửa)" }),
  };
  const rules = {
    glt: { must: "or(not(and(LanhTo, KieuLanhTo = 1)), Glt >= 200 mm)", level: "warn", msg: "Gối lanh tô dưới 200 mm (tường xây)" },
    dc: { must: "or(not(and(LanhTo, KieuLanhTo = 1)), Dc <= Tw)", level: "warn", msg: "Cục thí dày hơn tường (đổi LoaiTuong cho đúng tường)" },
  };
  const k1 = "and(LanhTo, KieuLanhTo = 1)", k2 = "and(LanhTo, KieuLanhTo = 2)";
  const lt = rect("LtTrai", "LtPhai", "LoDinh", "LtDinh");
  const tt = rect("TruTrai", "LoTrai", "Nguong", "LoDinh"), tp = rect("LoPhai", "TruPhai", "Nguong", "LoDinh");
  const solids = {
    LanhToKhoet: rong("LanhToKhoet", "Khoét tường chỗ lanh tô", "KhoetSau", "KhoetTruoc", lt, { when: "LanhTo" }),
    BoTruKhoetTrai: rong("BoTruKhoetTrai", "Khoét tường chỗ bổ trụ trái", "KhoetSau", "KhoetTruoc", tt, { when: k2 }),
    BoTruKhoetPhai: rong("BoTruKhoetPhai", "Khoét tường chỗ bổ trụ phải", "KhoetSau", "KhoetTruoc", tp, { when: k2 }),
  };
  const libs = { [ID_CUC_THI]: lib1(), [ID_BO_TRU]: lib2() };
  const chung = { Wlo: "W + 2 * Kl", Gle: "Gle", Hlt: "Hlt", Tw: "Tw" };
  const nested = [
    { id: "LtCucThi", name: "Lanh tô + cục thí", lib: ID_CUC_THI, type: "Chuan", at: ["TimCua", "TimTuong", "Nguong"],
      params: { ...chung, Hlo: "H + Kl", Nc: "Nc", Nk: "Nk", Nn: "Nn", Nd: "Nd", Dc: "Dc", MatL: "MatLanhTo", MatC: "MatNem" }, when: k1 },
    { id: "LtBoTru", name: "Lanh tô + bổ trụ", lib: ID_BO_TRU, type: "Chuan", at: ["TimCua", "TimTuong", "Nguong"],
      params: { ...chung, Hlo: "H + Kl", Mat: "MatLanhTo" }, when: k2 },
  ];
  return { params, rules, solids, libs, nested };
}
