// Phần LOD 350 tiếp giáp tường, sàn mà mọi family cửa đi lặp lại (mau-cua-di.md mục 6.1, 6.2):
// lỗ chờ + khối khoét, khe lắp dựng Kl, khe chân cánh Kc, vị trí khuôn Ek, đá ngưỡng, lanh tô + khoét, bổ trụ + khoét,
// nêm chèn (điểm neo), vùng tiếp cận 1400x1400, khuôn ôm tường (nẹp), chiều rộng thông thủy Btt, các bool, vật liệu, rule.
// Hàm thuần: chỉ trả các mảnh JSON, không đọc/ghi file. Nội dung và thứ tự khoá trong từng phần tử theo CuaDi/INB-CuaDi-Nhom-1Canh.
//
// Dùng:  import { lod350, lay } from "./lod350-cua.mjs";
//   const L = lod350({ ...tuỳ chọn });
//   L.params   { key: tham số }        (Tw, Ek, Kl, Kc, Lv, Tv, Hn, Dn, Hnt, Btt, Hlt, Glt, Bt, Nc, Nd, Nk, [Nkt|Ntk], Ltc, Hvt, [Ko, To],
//                                       DaNguong, LanhTo, BoTru, NemChen, VungTiepCan, TiepCan, CuaChinh, MatDa, MatLanhTo, MatNem, MatVung)
//   L.rules    { ek, hn, nk, [nkt], glt, bt, tiepcan, cuachinh }
//   L.planes / L.dims / L.solids: { id: phần tử }, thứ tự chuẩn; L.nhom.<planes|dims|solids>.<nhóm> = mảng id theo khối liền nhau:
//     planes: lo (LoTrai..DayDa), chan (ChanCanh), tuong (MatTuongSau, MatTuongTruoc), khoet, nem, nemThem, vtc, nep
//     dims:   khoet (dk1, dk2), tuong (dw1..dw3, dl1..dl8, dz1, dz2, [dz3]), nem (dm1..dm12), nemThem, vtc (dv1..dv5), nep (dp1..dp4)
//     solids: tuong (đá ngưỡng, lanh tô, bổ trụ + khoét), nem, vung, khoet (Khoet), nep
//   lay(L.planes, "LoTrai LoPhai ...") hoặc lay(map, [...]): lấy theo thứ tự, thiếu id thì báo lỗi.
//
// Tuỳ chọn (mặc định = cửa quay 1 cánh, bảng 6.2):
//   so:       { key: [default, min, max] } đổi miền tham số sửa được (Tw, Ek, Hn, Hlt, Glt, Bt, Nc, Nd, Ltc, Hvt, Ko, To)
//   tip:      { key: "..." } đổi tip (vd. cửa trượt: Ek "phía ray trước", Hnt "khuôn và ray dưới")
//   btt:      { formula, tip } chiều rộng thông thủy (mặc định 1 cánh: W - 2 * Kb - Td)
//   chanCanh: true  → Kc, mặt ChanCanh, dz3 (cửa trượt: false, cánh đứng trên ray)
//   nep:      false → true: khuôn ôm tường Ko/To, mặt Nep*, dp1..dp4, khối NepTrai_/NepPhai_/NepTren_ (thép DF-01)
//   nemTren:  2 (2 nêm cách góc) | 4 (thêm 2 nêm giữa NtB/NtC, bước Nkt, như #34) | 6 (cửa trượt rộng: Nt1a..Nt6b, bước Ntk, như sinh-truot)
//   ekLevel:  "error" | "warn" (cửa trượt: Kd công thức, Thử co giãn Tw 100 < Kd)
//   day:      mặt đáy khuôn/nẹp (mặc định "MatDa")
const HS = "Hằng số (sửa trong family.json)";
const P = (id, name, axis) => ({ id, name, axis, ref: "weak" });
const D = (id, from, to, value) => ({ id, from, to, value });
const E = (id, ...eq) => ({ id, eq });
export const rect = (x1, x2, z1, z2) => [[x1, z1], [x2, z1], [x2, z2], [x1, z2]];
// Khối đặc / rỗng: khoá theo thứ tự id, name, kind, mat, shape, from, to, (when, cuts, show), profile
export const khoi = (id, name, mat, from, to, profile, more = {}) =>
  ({ id, name, kind: "solid", mat, shape: "extrude", from, to, ...more, profile });
export const rong = (id, name, from, to, profile, more = {}) =>
  ({ id, name, kind: "void", shape: "extrude", from, to, ...more, cuts: "host", profile });
// Tham số: phần sau group giữ đúng thứ tự khoá của `rest`
export const thamSo = (key, name, by, data, group, rest = {}) => ({ key, name, kind: "family", by, data, group, ...rest });

const map = (arr, k = "id") => Object.fromEntries(arr.map((x) => [x[k], x]));
export function lay(m, ids) {
  const ds = Array.isArray(ids) ? ids : ids.trim().split(/\s+/);
  return ds.map((id) => { if (!(id in m)) throw new Error(`lay: không có "${id}"`); return m[id]; });
}

export function lod350(o = {}) {
  const chanCanh = o.chanCanh ?? true, nep = o.nep ?? false, n = o.nemTren ?? 2, day = o.day ?? "MatDa";
  if (![2, 4, 6].includes(n)) throw new Error(`nemTren ${n}: chỉ có 2, 4, 6`);
  const so = (k, d) => { const [def, min, max] = o.so?.[k] ?? d; return { default: def, min, max }; };
  const tip = (k, t) => o.tip?.[k] ?? t;
  const len = (key, name, by, group, rest) => thamSo(key, name, by, "length", group, rest);
  // Tiếp giáp (bảng 6.2): sửa được theo type, không công thức; tip (nếu có) đứng trước default
  const T = (key, name, d, t) => len(key, name, "type", "Tiếp giáp", { ...(tip(key, t) ? { tip: tip(key, t) } : {}), ...so(key, d) });
  const bool = (key, name, group, def, t) => thamSo(key, name, "instance", "bool", group, { default: def, ...(tip(key, t) ? { tip: tip(key, t) } : {}) });
  const mat = (key, name, def) => thamSo(key, name, "type", "material", "Vật liệu", { default: def });

  const params = [
    len("Tw", "Bề dày tường chủ", "instance", "Kích thước", { ...so("Tw", [200, 50, 2000]), tip: tip("Tw", "Lấy theo bề dày tường chủ khi đặt vào tường") }),
    len("Ek", "Khuôn lùi so mặt tường trước", "instance", "Kích thước", { ...so("Ek", [0, 0, 1000]), tip: tip("Ek", "0 = mặt trước khuôn phẳng mặt tường trước (phía cánh mở ra)") }),
    len("Kl", "Khe lắp dựng", "type", "Kích thước", { tip: `${HS}; ${tip("Kl", "Khe giữa khuôn và tường, mỗi bên và phía trên; chèn nêm + foam/vữa (không dựng foam)")}`, formula: "10 mm" }),
    ...(chanCanh ? [len("Kc", "Khe chân cánh", "type", "Kích thước", { tip: `${HS}; ${tip("Kc", "Khe giữa đáy cánh và mặt sàn/đá ngưỡng")}`, formula: "10 mm" })] : []),
    len("Lv", "Lề khối khoét", "type", "Kích thước", { tip: `${HS}; ${tip("Lv", "Khối khoét thò ra mỗi mặt tường chủ để cắt thủng chắc chắn; cửa nhôm: 20 mm")}`, formula: "20 mm" }),
    len("Tv", "Bề dày khối khoét", "instance", "Kích thước", { formula: "Tw + 2 * Lv", tip: tip("Tv", "Khối khoét dày hơn tường chủ một lề mỗi bên cho chắc thủng") }),
    len("Hn", "Cao mặt đá ngưỡng so sàn", "instance", "Kích thước", { ...so("Hn", [0, 0, 50]), tip: tip("Hn", "Chỉ có tác dụng khi bật DaNguong; WC 15–20; lối vào cho người khuyết tật: 0 (QCVN 10:2024 2.2.6)") }),
    len("Dn", "Bề dày đá ngưỡng", "type", "Kích thước", { formula: "20 mm", tip: HS }),
    len("Hnt", "Cao ngạch thực tế", "instance", "Kích thước", { formula: "if(DaNguong, Hn, 0 mm)", tip: tip("Hnt", "Mặt đá ngưỡng (MatDa) so sàn hoàn thiện; khuôn đứng trên mặt này") }),
    len("Btt", "Chiều rộng thông thủy", "type", "Kích thước", { formula: o.btt?.formula ?? "W - 2 * Kb - Td", tip: o.btt?.tip ?? "Lòng khuôn trừ bề dày cánh mở 90 độ (QCVN 10:2024 2.3.1)" }),
    T("Hlt", "Cao lanh tô", [150, 100, 400]), T("Glt", "Gối lanh tô mỗi bên", [200, 100, 500], "Từ mép lỗ chờ vào tường"),
    T("Bt", "Rộng bổ trụ", [200, 100, 400]),
    T("Nc", "Nêm cách góc khuôn", [200, 100, 400]), T("Nd", "Dài nêm", [100, 50, 200]),
    len("Nk", "Bước nêm khuôn đứng", "instance", "Tiếp giáp", { formula: "(H - Hnt - 2 * Nc - Nd) / 3", tip: tip("Nk", "4 nêm mỗi khuôn đứng, chia đều giữa 2 nêm cách góc Nc") }),
    ...(n === 4 ? [len("Nkt", "Bước nêm khuôn trên", "instance", "Tiếp giáp", { formula: "(W - 2 * Nc - Nd) / 3", tip: "4 nêm khuôn trên, chia đều giữa 2 nêm cách góc Nc" })] : []),
    ...(n === 6 ? [len("Ntk", "Bước nêm khuôn trên", "type", "Tiếp giáp", { formula: "(W - 2 * Nc - Nd) / 5", tip: "6 nêm trên khuôn trên (cửa rộng), chia đều giữa 2 nêm cách góc Nc" })] : []),
    T("Ltc", "Cạnh vùng tiếp cận", [1400, 1400, 2000], "Khoảng trống trước và sau cửa (QCVN 10:2024 2.3.2: tối thiểu 1400 x 1400)"),
    T("Hvt", "Cao khối vùng tiếp cận", [10, 5, 50]),
    ...(nep ? [T("Ko", "Khuôn ôm tường rộng", [30, 10, 80], "Nẹp ôm mặt tường che khe lắp (DF-01)"), T("To", "Khuôn ôm tường dày", [10, 5, 20], "DF-01")] : []),
    bool("DaNguong", "Có đá ngưỡng", "Hiển thị", false, "Tắt khi cửa không có ngạch"),
    bool("LanhTo", "Có lanh tô", "Hiển thị", true, "Tắt khi tường bê tông hoặc dầm đã đỡ lỗ"),
    bool("BoTru", "Có bổ trụ", "Hiển thị", false, "Trụ bê tông hai bên lỗ trong tường xây"),
    bool("NemChen", "Hiện nêm chèn (điểm neo)", "Hiển thị", true),
    bool("VungTiepCan", "Hiện vùng tiếp cận", "Hiển thị", false, "Khoảng trống Ltc x Ltc trên sàn trước và sau cửa"),
    bool("TiepCan", "Cửa cho người khuyết tật tiếp cận", "Quy chuẩn", false, "Bật để cảnh báo thông thủy < 800 (QCVN 10:2024 2.3.1)"),
    bool("CuaChinh", "Cửa ra vào công trình", "Quy chuẩn", false, "Bật để cảnh báo thông thủy < 900 (QCVN 10:2024 2.3.1)"),
    mat("MatDa", "Vật liệu đá ngưỡng", "Đá granite"), mat("MatLanhTo", "Vật liệu lanh tô, bổ trụ", "Bê tông cốt thép"),
    mat("MatNem", "Vật liệu nêm chèn", "Nêm nhựa"), mat("MatVung", "Vật liệu vùng tiếp cận", "Vùng thao tác"),
  ];

  const R = (must, level, msg) => ({ must, level, msg });
  const rules = {
    ek: R("Ek + Kd <= Tw", o.ekLevel ?? "error", "Khuôn lọt ra mặt sau tường (Ek + Kd > Tw)"),
    hn: R("or(not(DaNguong), Hn <= 20 mm)", "warn", "Ngạch cao quá 20 mm"),
    nk: R("or(not(NemChen), Nk <= 700 mm)", "warn", "Bước nêm khuôn đứng quá 700 mm"),
    ...(n === 4 ? { nkt: R("or(not(NemChen), Nkt <= 700 mm)", "warn", "Bước nêm khuôn trên quá 700 mm") } : {}),
    ...(n === 6 ? { ntk: R("or(not(NemChen), Ntk <= 700 mm)", "warn", "Bước nêm khuôn trên quá 700 mm") } : {}),
    glt: R("or(not(LanhTo), Glt >= 200 mm)", "warn", "Gối lanh tô dưới 200 mm (tường xây)"),
    bt: R("or(not(and(BoTru, LanhTo)), Glt >= Bt)", "warn", "Lanh tô không gối hết bổ trụ (Glt nhỏ hơn Bt)"),
    tiepcan: R("or(not(TiepCan), Btt >= 800 mm)", "warn", "Thông thủy dưới 800 mm (QCVN 10:2024 2.3.1)"),
    cuachinh: R("or(not(CuaChinh), Btt >= 900 mm)", "warn", "Thông thủy cửa ra vào công trình dưới 900 mm (QCVN 10:2024 2.3.1)"),
  };

  // ---- Nêm khuôn trên: n = 2 cách góc Nc; 4: thêm NtB, NtC bước Nkt (#34); 6: Nt1a..Nt6b bước Ntk (cửa trượt rộng)
  const s6 = [1, 2, 3, 4, 5, 6];
  const ntPlanes = n === 6
    ? s6.flatMap((i) => [P(`Nt${i}a`, `Nêm trên ${i} đầu 1`, "x"), P(`Nt${i}b`, `Nêm trên ${i} đầu 2`, "x")])
    : [P("NtT1", "Nêm trên trái đầu 1", "x"), P("NtT2", "Nêm trên trái đầu 2", "x"), P("NtP1", "Nêm trên phải đầu 1", "x"), P("NtP2", "Nêm trên phải đầu 2", "x")];
  const ntThem = n === 4 ? [P("NtB1", "Nêm khuôn trên 2, mép trái", "x"), P("NtB2", "Nêm khuôn trên 2, mép phải", "x"),
    P("NtC1", "Nêm khuôn trên 3, mép trái", "x"), P("NtC2", "Nêm khuôn trên 3, mép phải", "x")] : [];
  const ntDims = n === 6
    ? [D("dm9", "Trai", "Nt1a", "Nc"), ...s6.map((i) => D(`dm${9 + i}`, `Nt${i}a`, `Nt${i}b`, "Nd")),
       ...[1, 2, 3, 4].map((i) => D(`dm${15 + i}`, `Nt${i}a`, `Nt${i + 1}a`, "Ntk")), D("dm20", "Nt6b", "Phai", "Nc")]
    : [D("dm9", "Trai", "NtT1", "Nc"), D("dm10", "NtT1", "NtT2", "Nd"), D("dm11", "NtP2", "Phai", "Nc"), D("dm12", "NtP1", "NtP2", "Nd")];
  const ntDimThem = n === 4 ? [D("dm13", "NtT1", "NtB1", "Nkt"), D("dm14", "NtB1", "NtB2", "Nd"), D("dm15", "NtB1", "NtC1", "Nkt"), D("dm16", "NtC1", "NtC2", "Nd")] : [];
  const nt = n === 6 ? s6.map((i) => [`Nt${i}a`, `Nt${i}b`, `Nêm khuôn trên ${i}`])
    : n === 4 ? [["NtT1", "NtT2"], ["NtB1", "NtB2"], ["NtC1", "NtC2"], ["NtP1", "NtP2"]].map(([a, b], i) => [a, b, `Nêm khuôn trên ${i + 1}`])
    : [["NtT1", "NtT2", "Nêm khuôn trên trái"], ["NtP1", "NtP2", "Nêm khuôn trên phải"]];

  const n4 = [1, 2, 3, 4];
  const planes = [
    P("LoTrai", "Mép trái lỗ chờ", "x"), P("LoPhai", "Mép phải lỗ chờ", "x"), P("LoDinh", "Đỉnh lỗ chờ", "z"),
    P("TruTrai", "Mép ngoài bổ trụ trái", "x"), P("TruPhai", "Mép ngoài bổ trụ phải", "x"),
    P("LtTrai", "Đầu trái lanh tô", "x"), P("LtPhai", "Đầu phải lanh tô", "x"), P("LtDinh", "Đỉnh lanh tô", "z"),
    P("MatDa", "Mặt đá ngưỡng", "z"), P("DayDa", "Đáy đá ngưỡng", "z"),
    ...(chanCanh ? [P("ChanCanh", "Chân cánh", "z")] : []),
    P("MatTuongSau", "Mặt sau tường", "y"), P("MatTuongTruoc", "Mặt trước tường", "y"),
    P("KhoetSau", "Khối khoét mặt sau", "y"), P("KhoetTruoc", "Khối khoét mặt trước", "y"),
    ...n4.flatMap((i) => [P(`N${i}Duoi`, `Nêm ${i} đáy`, "z"), P(`N${i}Tren`, `Nêm ${i} đỉnh`, "z")]),
    ...ntPlanes, ...ntThem,
    P("VtcTrai", "Vùng tiếp cận trái", "x"), P("VtcPhai", "Vùng tiếp cận phải", "x"),
    P("VtcTruoc", "Vùng tiếp cận mép trước", "y"), P("VtcSau", "Vùng tiếp cận mép sau", "y"), P("VtcTren", "Vùng tiếp cận mặt trên", "z"),
    ...(nep ? [P("NepTrai", "Nẹp ôm tường trái", "x"), P("NepPhai", "Nẹp ôm tường phải", "x"), P("NepTren", "Nẹp ôm tường trên", "z"), P("NepTruoc", "Nẹp ôm tường mặt trước", "y")] : []),
  ];

  const dims = [
    D("dk1", "KhoetSau", "KhoetTruoc", "Tv"), E("dk2", "KhoetSau", "TimTuong", "KhoetTruoc"),
    D("dw1", "MatTuongSau", "MatTuongTruoc", "Tw"), E("dw2", "MatTuongSau", "TimTuong", "MatTuongTruoc"),
    D("dw3", "KhuonTruoc", "MatTuongTruoc", "Ek"),
    D("dl1", "LoTrai", "Trai", "Kl"), D("dl2", "Phai", "LoPhai", "Kl"), D("dl3", "Dinh", "LoDinh", "Kl"),
    D("dl4", "TruTrai", "LoTrai", "Bt"), D("dl5", "LoPhai", "TruPhai", "Bt"),
    D("dl6", "LtTrai", "LoTrai", "Glt"), D("dl7", "LoPhai", "LtPhai", "Glt"), D("dl8", "LoDinh", "LtDinh", "Hlt"),
    D("dz1", "Nguong", "MatDa", "Hnt"), D("dz2", "DayDa", "MatDa", "Dn"),
    ...(chanCanh ? [D("dz3", "MatDa", "ChanCanh", "Kc")] : []),
    D("dm1", "MatDa", "N1Duoi", "Nc"), D("dm2", "N1Duoi", "N1Tren", "Nd"),
    D("dm3", "N1Duoi", "N2Duoi", "Nk"), D("dm4", "N2Duoi", "N2Tren", "Nd"),
    D("dm5", "N2Duoi", "N3Duoi", "Nk"), D("dm6", "N3Duoi", "N3Tren", "Nd"),
    D("dm7", "N3Duoi", "N4Duoi", "Nk"), D("dm8", "N4Duoi", "N4Tren", "Nd"),
    ...ntDims, ...ntDimThem,
    D("dv1", "VtcTrai", "VtcPhai", "Ltc"), E("dv2", "VtcTrai", "TimCua", "VtcPhai"),
    D("dv3", "MatTuongTruoc", "VtcTruoc", "Ltc"), D("dv4", "VtcSau", "MatTuongSau", "Ltc"), D("dv5", "Nguong", "VtcTren", "Hvt"),
    ...(nep ? [D("dp1", "NepTrai", "LoTrai", "Ko"), D("dp2", "LoPhai", "NepPhai", "Ko"), D("dp3", "LoDinh", "NepTren", "Ko"), D("dp4", "KhuonTruoc", "NepTruoc", "To")] : []),
  ];

  const tuong = ["MatTuongSau", "MatTuongTruoc"], khoet = ["KhoetSau", "KhoetTruoc"], khuon = ["KhuonSau", "KhuonTruoc"];
  const lt = rect("LtTrai", "LtPhai", "LoDinh", "LtDinh");
  const tt = rect("TruTrai", "LoTrai", "Nguong", "LoDinh"), tp = rect("LoPhai", "TruPhai", "Nguong", "LoDinh");
  const vtc = rect("VtcTrai", "VtcPhai", "Nguong", "VtcTren"), vung = { when: "VungTiepCan", show: { front: false } };
  const nem = { when: "NemChen" };
  const solids = [
    khoi("DaNguong_", "Đá ngưỡng", "MatDa", ...tuong, rect("LoTrai", "LoPhai", "DayDa", "MatDa"), { when: "DaNguong" }),
    khoi("LanhTo_", "Lanh tô", "MatLanhTo", ...tuong, lt, { when: "LanhTo" }),
    rong("LanhToKhoet", "Khoét tường chỗ lanh tô", ...khoet, lt, { when: "LanhTo" }),
    khoi("BoTruTrai", "Bổ trụ trái", "MatLanhTo", ...tuong, tt, { when: "BoTru" }),
    khoi("BoTruPhai", "Bổ trụ phải", "MatLanhTo", ...tuong, tp, { when: "BoTru" }),
    rong("BoTruKhoetTrai", "Khoét tường chỗ bổ trụ trái", ...khoet, tt, { when: "BoTru" }),
    rong("BoTruKhoetPhai", "Khoét tường chỗ bổ trụ phải", ...khoet, tp, { when: "BoTru" }),
    ...n4.map((i) => khoi(`NemTrai${i}`, `Nêm khuôn trái ${i}`, "MatNem", ...khuon, rect("LoTrai", "Trai", `N${i}Duoi`, `N${i}Tren`), nem)),
    ...n4.map((i) => khoi(`NemPhai${i}`, `Nêm khuôn phải ${i}`, "MatNem", ...khuon, rect("Phai", "LoPhai", `N${i}Duoi`, `N${i}Tren`), nem)),
    ...nt.map(([a, b, ten], i) => khoi(`NemTren${i + 1}`, ten, "MatNem", ...khuon, rect(a, b, "Dinh", "LoDinh"), nem)),
    khoi("VungTruoc", "Vùng tiếp cận trước cửa", "MatVung", "MatTuongTruoc", "VtcTruoc", vtc, vung),
    khoi("VungSau", "Vùng tiếp cận sau cửa", "MatVung", "VtcSau", "MatTuongSau", vtc, vung),
    ...(nep ? [
      khoi("NepTrai_", "Khuôn ôm tường trái", "MatKhung", "KhuonTruoc", "NepTruoc", rect("NepTrai", "Trai", day, "NepTren")),
      khoi("NepPhai_", "Khuôn ôm tường phải", "MatKhung", "KhuonTruoc", "NepTruoc", rect("Phai", "NepPhai", day, "NepTren")),
      khoi("NepTren_", "Khuôn ôm tường trên", "MatKhung", "KhuonTruoc", "NepTruoc", rect("Trai", "Phai", "Dinh", "NepTren")),
    ] : []),
    { id: "Khoet", name: "Khối khoét lỗ chờ tường", kind: "void", shape: "extrude", from: "KhoetSau", to: "KhoetTruoc", cuts: "host", profile: rect("LoTrai", "LoPhai", "Nguong", "LoDinh") },
  ];

  const ids = (a) => a.map((x) => x.id);
  const tu = (arr, a, b) => { const i = arr.findIndex((x) => x.id === a), j = arr.findIndex((x) => x.id === b); return i < 0 ? [] : ids(arr.slice(i, j + 1)); };
  const nhom = {
    planes: {
      lo: tu(planes, "LoTrai", "DayDa"), chan: chanCanh ? ["ChanCanh"] : [], tuong: ["MatTuongSau", "MatTuongTruoc"], khoet: ["KhoetSau", "KhoetTruoc"],
      nem: [...n4.flatMap((i) => [`N${i}Duoi`, `N${i}Tren`]), ...ids(ntPlanes)], nemThem: ids(ntThem),
      vtc: tu(planes, "VtcTrai", "VtcTren"), nep: nep ? tu(planes, "NepTrai", "NepTruoc") : [],
    },
    dims: {
      khoet: ["dk1", "dk2"], tuong: tu(dims, "dw1", chanCanh ? "dz3" : "dz2"), nem: [...tu(dims, "dm1", "dm8"), ...ids(ntDims)],
      nemThem: ids(ntDimThem), vtc: tu(dims, "dv1", "dv5"), nep: nep ? tu(dims, "dp1", "dp4") : [],
    },
    solids: {
      tuong: tu(solids, "DaNguong_", "BoTruKhoetPhai"), nem: ids(solids.filter((s) => s.id.startsWith("Nem"))),
      vung: ["VungTruoc", "VungSau"], khoet: ["Khoet"], nep: nep ? ["NepTrai_", "NepPhai_", "NepTren_"] : [],
    },
  };
  return { params: map(params, "key"), rules, planes: map(planes), dims: map(dims), solids: map(solids), nhom };
}
