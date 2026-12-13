// Sinh family.json cho cửa đi mở quay LOD 350: #1 Nhom-1Canh, #5 Thep-ChongChay1Canh, #6 Thep-ChongChay2Canh,
// #33 Nhom-LaSach2Canh, #34 Nhom-2CanhKinhTren. Phần tường/sàn (lỗ chờ, khoét, lanh tô, bổ trụ, đá ngưỡng, nêm, vùng tiếp cận,
// khuôn ôm, Btt, rule) lấy từ scripts/lod350-cua.mjs; khuôn, cánh, phụ kiện quay dựng ở đây.
// Mỗi family: một "kho" phần tử (LOD + phần chung cửa quay + phần riêng) và danh sách thứ tự (chuỗi id) cho từng mảng.
// fmt: cách ghi file như bản đang có (i2nl = JSON 2 dấu cách + xuống dòng cuối, i1, i2, c6nl = mỗi phần tử một dòng),
// giữ đúng byte để preview.png (lưu hash family.json) không bị báo cũ.
//
// Dùng: node scripts/sinh-cua-quay.mjs [<Ten> ...] [--so]
//   không tên: cả 5 family. Ghi family/CuaDi/<Ten>/family.json chỉ khi nội dung (byte) khác bản đang có.
//   --so: không ghi, chỉ so; khác → in khoá khác đầu tiên (hoặc "cùng JSON, khác byte"), thoát mã 1.
// Sau khi sinh: node scripts/lam-family.mjs family/CuaDi/<Ten> (thu.json viết tay).
// #33 lấy thư viện lồng lá sách (libs) từ family/CuaSo/INB-CuaSo-Nhom-LaSach/family.json.
import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import { lod350, lay, rect, khoi, thamSo } from "./lod350-cua.mjs";
import { lanhToCon } from "./lanh-to-con.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HS = "Hằng số (sửa trong family.json)";

// ---------- Trợ giúp ----------
const P = (id, name, axis, ref = "weak") => ({ id, name, axis, ref });
const D = (id, from, to, value) => ({ id, from, to, value });
const E = (id, ...eq) => ({ id, eq });
const len = (key, name, group, rest, by = "type") => thamSo(key, name, by, "length", group, rest);
const L = (key, name, group, def, min, max, tip, by = "type") => len(key, name, group, { default: def, min, max, ...(tip ? { tip } : {}) }, by);
const C = (key, name, group, v, tip) => len(key, name, group, { tip: tip ? `${HS}; ${tip}` : HS, formula: `${v} mm` });   // tip trước formula
const Cf = (key, name, group, v, tip) => len(key, name, group, { formula: `${v} mm`, tip: tip ? `${HS}; ${tip}` : HS }); // formula trước tip
const F = (key, name, group, formula, tip, by = "type") => len(key, name, group, { formula, ...(tip ? { tip } : {}) }, by);
const B = (key, name, group, def, tip, by = "instance") => thamSo(key, name, by, "bool", group, { default: def, ...(tip ? { tip } : {}) });
const M = (key, name, def, tip) => thamSo(key, name, "type", "material", "Vật liệu", { default: def, ...(tip ? { tip } : {}) });
const X = (key, name, def, tip) => thamSo(key, name, "type", "text", "Nhận diện", { default: def, ...(tip ? { tip } : {}) });
// Khối kiểu "profile trước" (#33, #34): khoá sau profile theo thứ tự của more
const Ks = (id, name, mat, from, to, profile, more = {}) => ({ id, name, kind: "solid", mat, shape: "extrude", from, to, profile, ...more });
const an = { show: { plan: false } };
const anKhi = (when) => ({ when, show: { plan: false } });
const theo = (arr, k = "id") => Object.fromEntries(arr.map((x) => [x[k], x]));
const ds = (s) => s.trim().split(/\s+/);

// ---------- Phần chung cửa quay (theo #1) ----------
// mt: mặt trước cánh nơi gắn đế khoá, bản lề (nhôm: CanhTruoc; thép phẳng mặt khuôn: KhuonTruoc)
function goc(mt = "CanhTruoc") {
  const params = [
    L("W", "Bề rộng lỗ", "Kích thước", 900, 600, 1200, "Phủ bì khuôn; lỗ chờ tường = W + 2 * Kl"),
    L("H", "Chiều cao lỗ", "Kích thước", 2200, 1800, 3000, "Từ sàn hoàn thiện tới đỉnh khuôn; lỗ chờ tường cao H + Kl"),
    L("Kb", "Bản khuôn", "Kích thước", 50, 30, 150, "Bề rộng mặt khuôn nhôm nhìn từ mặt đứng"),
    L("Kd", "Bề dày khuôn", "Kích thước", 70, 40, 200, "Chiều sâu khuôn nhôm theo bề dày tường"),
    L("Td", "Bề dày cánh", "Kích thước", 55, 30, 100),
    L("Bc", "Bản đố cánh", "Kích thước", 100, 40, 200, "Bề rộng đố đứng và đố trên của cánh"),
    L("Bd", "Bản đố dưới cánh", "Kích thước", 150, 40, 400, "Chiều cao đố dưới (chân cánh)"),
    L("Tk", "Bề dày kính", "Kích thước", 8, 4, 40),
    F("Bw", "Bề rộng cánh", "Kích thước", "W - 2 * Kb"),
    F("Hw", "Chiều cao cánh", "Kích thước", "H - Kb - Hnt - Kc", undefined, "instance"),
    C("Ln", "Dài tay gạt", "Phụ kiện", 130, "Tay gạt chĩa về phía bản lề"),
    Cf("Bn", "Bản tay gạt", "Phụ kiện", 20), Cf("Sn", "Tay gạt nhô khỏi mặt cánh", "Phụ kiện", 65),
    C("En", "Tâm tay nắm cách mép cánh", "Phụ kiện", 50, "Từ mép cánh phía khoá; cửa nhôm khoá đố hẹp: khoảng Bc / 2"),
    C("Zn", "Cao độ tâm tay nắm", "Phụ kiện", 1000, "Tính từ sàn hoàn thiện"),
    Cf("Rde", "Rộng đế khoá", "Phụ kiện", 40), Cf("Cde", "Cao đế khoá", "Phụ kiện", 200), Cf("Dde", "Dày đế khoá", "Phụ kiện", 10),
    Cf("Cbl", "Cao bản lề", "Phụ kiện", 100), C("Dbl", "Cỡ lõi bản lề", "Phụ kiện", 20, "Cạnh hình bao lõi bản lề"),
    C("Zb1", "Cao độ tâm bản lề dưới", "Phụ kiện", 250, "Tính từ sàn hoàn thiện"),
    F("Zb2", "Cao độ tâm bản lề giữa", "Phụ kiện", "(Zb1 + Zb3) / 2", "Giữa bản lề dưới và trên"),
    F("Zb3", "Cao độ tâm bản lề trên", "Phụ kiện", "H - Kb - Zb1", "Cách đỉnh cánh bằng Zb1"),
    B("ThoatHiem", "Thanh thoát hiểm", "Phụ kiện", false, "Cửa trên lối thoát nạn: thanh đẩy mặt sau cánh (phía đẩy), thay tay nắm mặt sau", "type"),
    Cf("Ztt", "Cao độ tâm thanh thoát hiểm", "Phụ kiện", 1000), Cf("Ctt", "Cao thanh thoát hiểm", "Phụ kiện", 60),
    F("Ltt", "Dài thanh thoát hiểm", "Phụ kiện", "Bw - 2 * En"),
    B("CungMo", "Hiện cung mở cánh", "Hiển thị", true, "Vùng quét cánh trên mặt bằng"),
    M("MatKhung", "Vật liệu khung", "Nhôm sơn tĩnh điện ghi", "Vật liệu của khuôn và khung cánh"),
    M("MatKinh", "Vật liệu kính", "Kính trong", "Vật liệu của tấm kính"),
    M("MatPhuKien", "Vật liệu phụ kiện", "Inox 304", "Tay nắm, đế khoá, bản lề, thanh thoát hiểm"),
    X("HangSX", "Hãng / hệ nhôm", "Chung", "Hãng, hệ profile nhôm; để Chung khi chưa chọn"),
    X("CauTao", "Cấu tạo", "Khuôn, cánh nhôm định hình; kính cường lực đơn", "Hệ nhôm, dày profile, loại kính"),
    X("Gioang", "Gioăng", "Gioăng EPDM khuôn và kính", "Không dựng hình gioăng (LOD 400)"),
    X("MaPhanLoai", "Mã phân loại", "C1030.10", "Cửa trong C1030.10 (OmniClass 21-03 10 30 10, Uniclass Ss_25_30_20_25); cửa ngoài B2050.10 / B2050.20"),
    X("TieuChuan", "Tiêu chuẩn", "TCVN 9366-2:2012"),
  ];
  const planes = [
    P("Trai", "Mép trái khuôn", "x", "strong"), P("Phai", "Mép phải khuôn", "x", "strong"), P("Dinh", "Đỉnh khuôn", "z", "strong"),
    P("KhuonTrai", "Khuôn trái", "x"), P("KhuonPhai", "Khuôn phải", "x"), P("KhuonDinh", "Khuôn trên", "z"),
    P("KhuonSau", "Khuôn mặt sau", "y"), P("KhuonTruoc", "Khuôn mặt trước", "y"), P("TimKhuon", "Tim khuôn theo bề dày", "y"),
    P("DoTrai", "Đố đứng trái cánh", "x"), P("DoPhai", "Đố đứng phải cánh", "x"), P("DoTren", "Đố trên cánh", "z"), P("DoDuoi", "Đố dưới cánh", "z"),
    P("CanhSau", "Cánh mặt sau", "y"), P("CanhTruoc", "Cánh mặt trước", "y"), P("KinhSau", "Kính mặt sau", "y"), P("KinhTruoc", "Kính mặt trước", "y"),
    P("TnX", "Tâm tay nắm (ngang)", "x"), P("TnZ", "Tâm tay nắm (cao)", "z"),
    P("DeTrai", "Đế khoá trái", "x"), P("DePhai", "Đế khoá phải", "x"), P("DeDuoi", "Đế khoá dưới", "z"), P("DeTren", "Đế khoá trên", "z"),
    P("DeTruoc", "Đế khoá mặt trước", "y"), P("DeSau", "Đế khoá mặt sau", "y"),
    P("NamTrai", "Tay gạt đầu trái", "x"), P("NamPhai", "Tay gạt đầu phải", "x"), P("NamDuoi", "Tay gạt dưới", "z"), P("NamTren", "Tay gạt trên", "z"),
    P("NamTruoc", "Tay gạt mặt trước", "y"), P("NamSau", "Tay gạt mặt sau", "y"),
    P("BlTrai", "Bản lề trái", "x"), P("BlPhai", "Bản lề phải", "x"), P("BlTruoc", "Bản lề mặt trước", "y"),
    ...[["1", "dưới"], ["2", "giữa"], ["3", "trên"]].flatMap(([i, t]) => [P(`Bl${i}`, `Tâm bản lề ${t}`, "z"), P(`Bl${i}Duoi`, `Bản lề ${t} đáy`, "z"), P(`Bl${i}Tren`, `Bản lề ${t} đỉnh`, "z")]),
    P("TtTrai", "Thanh thoát hiểm đầu trái", "x"), P("TtPhai", "Thanh thoát hiểm đầu phải", "x"), P("TtZ", "Tâm thanh thoát hiểm", "z"),
    P("TtDuoi", "Thanh thoát hiểm dưới", "z"), P("TtTren", "Thanh thoát hiểm trên", "z"), P("TtSau", "Thanh thoát hiểm mặt sau", "y"),
  ];
  const dims = [
    D("d1", "Trai", "Phai", "W"), E("d2", "Trai", "TimCua", "Phai"), D("d3", "Nguong", "Dinh", "H"),
    D("d4", "Trai", "KhuonTrai", "Kb"), D("d5", "KhuonPhai", "Phai", "Kb"), D("d6", "KhuonDinh", "Dinh", "Kb"),
    D("d7", "KhuonSau", "KhuonTruoc", "Kd"), E("d8", "KhuonSau", "TimKhuon", "KhuonTruoc"),
    D("d9", "CanhSau", mt, "Td"), E("d10", "CanhSau", "TimKhuon", "CanhTruoc"),
    D("d11", "KhuonTrai", "DoTrai", "Bc"), D("d12", "DoPhai", "KhuonPhai", "Bc"), D("d13", "DoTren", "KhuonDinh", "Bc"),
    D("d14", "ChanCanh", "DoDuoi", "Bd"), D("d15", "KinhSau", "KinhTruoc", "Tk"), E("d16", "KinhSau", "TimKhuon", "KinhTruoc"),
    D("dn1", "TnX", "KhuonPhai", "En"), D("dn2", "DeTrai", "DePhai", "Rde"), E("dn3", "DeTrai", "TnX", "DePhai"),
    D("dn4", "TnX", "NamPhai", "Bn / 2"), D("dn5", "NamTrai", "NamPhai", "Ln"), D("dn6", "Nguong", "TnZ", "Zn"),
    D("dn7", "NamDuoi", "NamTren", "Bn"), E("dn8", "NamDuoi", "TnZ", "NamTren"),
    D("dn9", "DeDuoi", "DeTren", "Cde"), E("dn10", "DeDuoi", "TnZ", "DeTren"),
    D("dn11", mt, "DeTruoc", "Dde"), D("dn12", "DeSau", "CanhSau", "Dde"), D("dn13", mt, "NamTruoc", "Sn"), D("dn14", "NamSau", "CanhSau", "Sn"),
    D("db1", "BlTrai", "BlPhai", "Dbl"), E("db2", "BlTrai", "KhuonTrai", "BlPhai"), D("db3", mt, "BlTruoc", "Dbl"),
    ...[1, 2, 3].flatMap((i) => [D(`db${3 * i + 1}`, "Nguong", `Bl${i}`, `Zb${i}`), D(`db${3 * i + 2}`, `Bl${i}Duoi`, `Bl${i}Tren`, "Cbl"), E(`db${3 * i + 3}`, `Bl${i}Duoi`, `Bl${i}`, `Bl${i}Tren`)]),
    D("dt1", "KhuonTrai", "TtTrai", "En"), D("dt2", "TtTrai", "TtPhai", "Ltt"), D("dt3", "Nguong", "TtZ", "Ztt"),
    D("dt4", "TtDuoi", "TtTren", "Ctt"), E("dt5", "TtDuoi", "TtZ", "TtTren"), D("dt6", "TtSau", "CanhSau", "Sn"),
  ];
  const canh = ["CanhSau", "CanhTruoc"], kh = ["KhuonSau", "KhuonTruoc"];
  const solids = [
    khoi("KhuonTrai_", "Khuôn đứng trái", "MatKhung", ...kh, rect("Trai", "KhuonTrai", "MatDa", "Dinh")),
    khoi("KhuonPhai_", "Khuôn đứng phải", "MatKhung", ...kh, rect("KhuonPhai", "Phai", "MatDa", "Dinh")),
    khoi("KhuonTren", "Khuôn trên", "MatKhung", ...kh, rect("KhuonTrai", "KhuonPhai", "KhuonDinh", "Dinh")),
    khoi("DoDungTrai", "Đố đứng trái cánh", "MatKhung", ...canh, rect("KhuonTrai", "DoTrai", "ChanCanh", "KhuonDinh"), an),
    khoi("DoDungPhai", "Đố đứng phải cánh", "MatKhung", ...canh, rect("DoPhai", "KhuonPhai", "ChanCanh", "KhuonDinh"), an),
    khoi("DoNgangTren", "Đố trên cánh", "MatKhung", ...canh, rect("DoTrai", "DoPhai", "DoTren", "KhuonDinh"), an),
    khoi("DoNgangDuoi", "Đố dưới cánh", "MatKhung", ...canh, rect("DoTrai", "DoPhai", "ChanCanh", "DoDuoi"), an),
    khoi("Kinh", "Kính cánh", "MatKinh", "KinhSau", "KinhTruoc", rect("DoTrai", "DoPhai", "DoDuoi", "DoTren"), an),
    ...phuKien({ mt, de: ["DeTrai", "DePhai"], nam: ["NamTrai", "NamPhai"], bl: ["BlTrai", "BlPhai"], tt: ["TtTrai", "TtPhai"] }),
  ];
  return { params: theo(params, "key"), planes: theo(planes), dims: theo(dims), solids: theo(solids) };
}

// Phụ kiện 1 cánh (#1, #5; #6 cánh trái/phải với hậu tố): đế khoá + tay gạt 2 mặt, 3 bản lề, thanh thoát hiểm
function phuKien({ mt, de, nam, bl, tt, hau = "", ten = "", blTen = ["dưới", "giữa", "trên"], blId = (i) => `BanLe${i}` }) {
  return [
    khoi(`DeKhoaTruoc${hau}`, `Đế khoá mặt trước${ten}`, "MatPhuKien", mt, "DeTruoc", rect(...de, "DeDuoi", "DeTren"), an),
    khoi(`TayNamTruoc${hau}`, `Tay gạt mặt trước${ten}`, "MatPhuKien", "DeTruoc", "NamTruoc", rect(...nam, "NamDuoi", "NamTren"), an),
    khoi(`DeKhoaSau${hau}`, `Đế khoá mặt sau${ten}`, "MatPhuKien", "DeSau", "CanhSau", rect(...de, "DeDuoi", "DeTren"), anKhi("not(ThoatHiem)")),
    khoi(`TayNamSau${hau}`, `Tay gạt mặt sau${ten}`, "MatPhuKien", "NamSau", "DeSau", rect(...nam, "NamDuoi", "NamTren"), anKhi("not(ThoatHiem)")),
    ...[1, 2, 3].map((i) => khoi(blId(i), `Bản lề ${blTen[i - 1]}${ten}`, "MatPhuKien", mt, "BlTruoc", rect(...bl, `Bl${i}Duoi`, `Bl${i}Tren`), an)),
    khoi(`ThanhThoatHiem${hau}`, `Thanh thoát hiểm${ten}`, "MatPhuKien", "TtSau", "CanhSau", rect(...tt, "TtDuoi", "TtTren"), anKhi("ThoatHiem")),
  ];
}

// Nét 2D: 1 cánh bản lề trái mở ra mặt trước
const lines1 = [
  { id: "CanhMo", name: "Cánh mở 90 độ", view: "plan", sub: "leaf", closed: true, path: [["KhuonTrai", "KhuonTruoc"],
    { at: ["KhuonTrai", "KhuonTruoc"], d: ["Td", "0 mm"] }, { at: ["KhuonTrai", "KhuonTruoc"], d: ["Td", "W - 2 * Kb"] }, { at: ["KhuonTrai", "KhuonTruoc"], d: ["0 mm", "W - 2 * Kb"] }] },
  { id: "CungMo", name: "Cung mở cánh", view: "plan", sub: "swing", when: "CungMo", path: [["KhuonPhai", "KhuonTruoc"],
    { arc: { c: ["KhuonTrai", "KhuonTruoc"], dir: "ccw" } }, { at: ["KhuonTrai", "KhuonTruoc"], d: ["0 mm", "W - 2 * Kb"] }] },
  { id: "MoCanhDung", name: "Tam giác mở cánh (mặt đứng)", view: "front", sub: "elev", path: [["KhuonPhai", "ChanCanh"],
    { at: ["KhuonTrai", "ChanCanh"], d: ["0 mm", "Hw / 2"] }, ["KhuonPhai", "KhuonDinh"]] },
];
// 2 cánh bằng nhau gặp nhau ở tim cửa, bản lề 2 bên, mở ra mặt trước
const canhMo2 = (b, s, ten) => ({ id: `CanhMo${b}`, name: `Cánh ${ten} mở 90 độ`, view: "plan", sub: "leaf", closed: true, path: [[`Khuon${b}`, "KhuonTruoc"],
  { at: [`Khuon${b}`, "KhuonTruoc"], d: [`${s}Td`, "0 mm"] }, { at: [`Khuon${b}`, "KhuonTruoc"], d: [`${s}Td`, "Bw"] }, { at: [`Khuon${b}`, "KhuonTruoc"], d: ["0 mm", "Bw"] }] });
const cungMo2 = (b, dir, ten) => ({ id: `CungMo${b}`, name: `Cung mở cánh ${ten}`, view: "plan", sub: "swing", when: "CungMo", path: [["TimCua", "KhuonTruoc"],
  { arc: { c: [`Khuon${b}`, "KhuonTruoc"], dir } }, { at: [`Khuon${b}`, "KhuonTruoc"], d: ["0 mm", "Bw"] }] });
const moDung2 = (b, ten) => ({ id: `Mo${b}Dung`, name: `Tam giác mở cánh ${ten} (mặt đứng)`, view: "front", sub: "elev", path: [["TimCua", "ChanCanh"],
  { at: [`Khuon${b}`, "ChanCanh"], d: ["0 mm", "Hw / 2"] }, ["TimCua", "KhuonDinh"]] });
const lines2 = [canhMo2("Trai", "", "trái"), canhMo2("Phai", "-", "phải"), cungMo2("Trai", "ccw", "trái"), cungMo2("Phai", "cw", "phải"), moDung2("Trai", "trái"), moDung2("Phai", "phải")];

const R = (must, level, msg) => ({ must, level, msg });
const RULE = {
  tk: R("Tk < Td", "error", "Kính phải mỏng hơn cánh"),
  td: R("Td <= Kd", "warn", "Cánh dày hơn khuôn"),
};
const dau = (m) => ({ format: "innofamily/3", id: m.id, rev: m.rev, name: m.name, desc: m.desc, author: "BIMTech", naming: m.naming, template: { id: "door", version: 5 }, units: { length: "mm", angle: "deg" } });
// Gộp kho: các map sau đè map trước
const gop = (...ms) => Object.assign({}, ...ms);
// Thứ tự khối LOD dùng chung
const lodPlanes = (Ld) => `${Ld.nhom.planes.lo.join(" ")} ChanCanh MatTuongSau MatTuongTruoc`;
const lodDims = (Ld) => `${Ld.nhom.dims.khoet.join(" ")} ${Ld.nhom.dims.tuong.join(" ")}`;
const lodSolids = (Ld) => [...Ld.nhom.solids.tuong, ...Ld.nhom.solids.nem, ...Ld.nhom.solids.vung, "Khoet"].join(" ");
const nemVtc = (Ld) => [...Ld.nhom.planes.nem, ...Ld.nhom.planes.vtc].join(" ");
const nemVtcDims = (Ld) => [...Ld.nhom.dims.nem, ...Ld.nhom.dims.vtc].join(" ");

// ---------- #1 Nhom-1Canh ----------
function nhom1() {
  // Lanh tô thành thư viện con lồng (lanh-to-con.mjs): Glt mặc định 300, cục thí thay nêm, bổ trụ thành kiểu lanh tô 2
  const G = goc(), Ld = lod350({ so: { Glt: [300, 100, 500], Hlt: [200, 100, 400] }, tip: { Glt: "Lanh tô vươn khỏi lỗ chờ mỗi bên (kiểu 1: lanh tô + cục thí)", Hlt: "Kiểu 1 (cục thí): 200; kiểu 2 (bổ trụ): 300 (type 900x2200-BoTru)" } }), T = lanhToCon();
  // Shop drawing lỗ chờ (ke-hoach-shop-drawing bước 1): khe lắp dựng 20 theo bản vẽ RICONS; HienCanhKhuon = false ẩn cánh, khuôn, phụ kiện, nét ký hiệu
  Ld.params.Kl = { ...Ld.params.Kl, formula: "20 mm" };
  const HCK = "HienCanhKhuon", anCK = (x) => ({ ...x, when: x.when ? `and(${HCK}, ${x.when})` : HCK });
  const hck = { [HCK]: B(HCK, "Hiện cánh, khuôn, phụ kiện", "Hiển thị", true, "Tắt: view chỉ còn lỗ chờ, lanh tô, cục thí / bổ trụ, đá ngưỡng (shop drawing lỗ chờ)") };
  Ld.dims.dl6 = D("dl6", "LtTrai", "LoTrai", "Gle"); Ld.dims.dl7 = D("dl7", "LoPhai", "LtPhai", "Gle");
  Ld.params.LanhTo = { ...Ld.params.LanhTo, name: "Có lanh tô + cục thí / bổ trụ", tip: "Tắt khi tường bê tông hoặc dầm đã đỡ lỗ" };
  Ld.params.MatNem = { ...Ld.params.MatNem, name: "Vật liệu cục thí", default: "Bê tông cốt thép" };
  const kp = gop(G.params, Ld.params, T.params, hck);
  const kpl = gop(G.planes, Ld.planes), kd = gop(G.dims, Ld.dims), ks = gop(G.solids, Ld.solids, T.solids);
  for (const id of ds("KhuonTrai_ KhuonPhai_ KhuonTren DoDungTrai DoDungPhai DoNgangTren DoNgangDuoi Kinh DeKhoaTruoc TayNamTruoc DeKhoaSau TayNamSau BanLe1 BanLe2 BanLe3 ThanhThoatHiem")) ks[id] = anCK(ks[id]);
  return {
    ...dau({ id: "12229fc079a14de48ce865e1ee2a784e", rev: 5, name: "INB-CuaDi-Nhom-1Canh", naming: { idc: "INB", mat: "Nhom", sub: "1Canh" },
      desc: "Cửa đi nhôm kính 1 cánh mở quay, LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh đứng trên mặt đá ngưỡng, khe lắp dựng với tường, cánh khung nhôm lắp kính, khe chân cánh; phụ kiện dạng bao (tay nắm gạt + đế khoá 2 mặt, 3 bản lề, thanh thoát hiểm bật tắt); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, đá ngưỡng, vùng tiếp cận 1400x1400 (bật tắt); lanh tô là 2 thư viện con lồng chọn theo KieuLanhTo (1 = lanh tô cao 200 + 4 cục thí mỗi bên chia đều, 180 x 180 x 80 hoặc 180, 2 = lanh tô cao 300 + bổ trụ); khe lắp dựng 20; HienCanhKhuon tắt: chỉ còn lỗ chờ, lanh tô, cục thí / bổ trụ, đá ngưỡng (shop drawing); khối lượng lanh tô, bổ trụ, cục thí, diện tích cửa, dài ngạch, dài trát khuôn. Mặt bằng: cánh mở 90 độ, cung mở cánh; mặt đứng: tam giác đỉnh về phía bản lề." }),
    params: lay(kp, "W H Kb Kd Td Bc Bd Tk Kl Kc Tw Ek Lv Tv Hn Dn Hnt Bw Hw Btt Hlt Glt Bt LoaiTuong KieuLanhTo Gle Nc Nn Nk Nd Dc Ltc Hvt Ln Bn Sn En Zn Rde Cde Dde Cbl Dbl Zb1 Zb2 Zb3 ThoatHiem Ztt Ctt Ltt CungMo DaNguong LanhTo VungTiepCan TiepCan CuaChinh HienCanhKhuon VLanhTo VBoTru VCucThi SCua SCanh LNguong LTratKhuon MatKhung MatKinh MatPhuKien MatDa MatLanhTo MatNem MatVung HangSX CauTao Gioang MaPhanLoai TieuChuan"),
    planes: lay(kpl, `Trai Phai Dinh ${lodPlanes(Ld)} KhuonTrai KhuonPhai KhuonDinh KhuonSau KhuonTruoc TimKhuon DoTrai DoPhai DoTren DoDuoi CanhSau CanhTruoc KinhSau KinhTruoc KhoetSau KhoetTruoc
      TnX TnZ DeTrai DePhai DeDuoi DeTren DeTruoc DeSau NamTrai NamPhai NamDuoi NamTren NamTruoc NamSau BlTrai BlPhai BlTruoc Bl1 Bl1Duoi Bl1Tren Bl2 Bl2Duoi Bl2Tren Bl3 Bl3Duoi Bl3Tren
      TtTrai TtPhai TtZ TtDuoi TtTren TtSau ${Ld.nhom.planes.vtc.join(" ")}`),
    dims: lay(kd, `d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 d11 d12 d13 d14 d15 d16 ${lodDims(Ld)}
      dn1 dn2 dn3 dn4 dn5 dn6 dn7 dn8 dn9 dn10 dn11 dn12 dn13 dn14 db1 db2 db3 db4 db5 db6 db7 db8 db9 db10 db11 db12 dt1 dt2 dt3 dt4 dt5 dt6 ${Ld.nhom.dims.vtc.join(" ")}`),
    rules: [R("W > 2 * Kb + 2 * Bc + 200 mm", "error", "Bề rộng lỗ phải lớn hơn 2 bản khuôn, 2 đố đứng cộng 200 mm kính"), RULE.tk, RULE.td,
      ...lay(Ld.rules, "ek hn"), ...lay(T.rules, "glt dc"), ...lay(Ld.rules, "tiepcan cuachinh")],
    solids: lay(ks, `KhuonTrai_ KhuonPhai_ KhuonTren DoDungTrai DoDungPhai DoNgangTren DoNgangDuoi Kinh DeKhoaTruoc TayNamTruoc DeKhoaSau TayNamSau BanLe1 BanLe2 BanLe3 ThanhThoatHiem
      DaNguong_ LanhToKhoet BoTruKhoetTrai BoTruKhoetPhai VungTruoc VungSau Khoet`),
    lines: lines1.map(anCK),
    types: { cols: ["W", "H", "KieuLanhTo", "Hlt"], rows: [["800x2200", 800, 2200, 1, 200], ["900x2200", 900, 2200, 1, 200], ["900x2200-BoTru", 900, 2200, 2, 300]], default: "900x2200" },
    nested: T.nested,
    libs: T.libs,
  };
}

// ---------- Thép chống cháy (#5, #6): tham số chung ----------
function thepParams(G, Ld, hai) {
  return gop(G.params, Ld.params, theo([
    L("W", "Bề rộng lỗ", "Kích thước", ...(hai ? [1100, 1100, 2400, "Phủ bì khuôn; lỗ chờ tường = W + 2 * Kl. Min 1100: mỗi cánh ≥ 500 để tay co + tay đòn nằm gọn trong cánh"] : [900, 700, 1300, "Phủ bì khuôn; lỗ chờ tường = W + 2 * Kl"])),
    L("H", "Chiều cao lỗ", "Kích thước", 2200, 1800, 2700, "Từ sàn hoàn thiện tới đỉnh khuôn; lỗ chờ tường cao H + Kl"),
    L("Kb", "Bản khuôn", "Kích thước", 50, 30, 150, "Bề rộng mặt khuôn thép nhìn từ mặt đứng"),
    L("Kd", "Bề dày khuôn", "Kích thước", 100, 60, 250, "Chiều sâu khuôn thép theo bề dày tường"),
    L("Gc", "Bản gờ chặn", "Kích thước", 15, 5, 50, "Gờ chặn của khuôn chữ Z thò vào lỗ phía sau cánh"),
    L("Td", "Bề dày cánh", "Kích thước", 50, 40, 80, "Cánh thép 2 lớp tôn, lõi chống cháy; mặt trước phẳng với mặt trước khuôn"),
    ...(hai ? [F("Bw", "Bề rộng mỗi cánh", "Kích thước", "(W - 2 * Kb) / 2", "Hai cánh bằng nhau, gặp nhau ở tim cửa")] : []),
    B("OKinh", "Có ô kính", "Ô kính", false, "Ô kính chống cháy trên cánh", "type"),
    L("Rk", "Bề rộng ô kính", "Ô kính", 300, 100, 600, hai ? "Mỗi cánh một ô kính, nằm giữa bề rộng cánh" : "Ô kính nằm giữa bề rộng cánh"),
    L("Ck", "Chiều cao ô kính", "Ô kính", 500, 100, 1500), L("Zk", "Cao độ đáy ô kính", "Ô kính", 1100, 200, 2000, "Tính từ sàn hoàn thiện"),
    L("Tk", "Bề dày kính", "Ô kính", 20, 5, 40, "Kính chống cháy cùng cấp với cửa"),
    len("Lk", "Lề kính trong cánh", "Ô kính", { tip: "Kính nằm giữa bề dày cánh", formula: "(Td - Tk) / 2" }),
    len("Rkt", "Bề rộng ô kính thực", "Ô kính", { tip: "Rk, thu lại khi cánh hẹp để mỗi bên còn 100 mm thép", formula: "min(Rk, Bw - 200 mm)" }),
    len("Zkt", "Cao độ đáy ô kính thực", "Ô kính", { tip: "Zk, hạ xuống khi cánh thấp để còn chỗ cho kính cao 100 mm và 200 mm thép phía trên", formula: "min(Zk, H - Kb - 300 mm)" }),
    len("Ckt", "Chiều cao ô kính thực", "Ô kính", { tip: "Ck, thu lại để phía trên kính còn 200 mm thép", formula: "min(Ck, H - Kb - 200 mm - Zkt)" }),
    C("TcL", "Dài thân tay co", "Phụ kiện", 180, "DF-01"), C("TcC", "Cao thân tay co", "Phụ kiện", 60, "DF-01"),
    C("TcD", "Sâu thân tay co", "Phụ kiện", 40, "DF-01; phần thò ra khỏi mặt trước cánh"),
    C("TcX", "Tay co cách mép bản lề", "Phụ kiện", 81, `DF-01; từ mép cánh phía bản lề tới đầu thân tay co${hai ? " (mỗi cánh một tay co)" : ""}`),
    C("TcA", "Dài tay đòn", "Phụ kiện", 200, "Giá trị đề xuất, chờ đo lại từ DF-01; hình bao tay đòn nằm ngang về phía khoá"),
    C("Ta", "Dày tay đòn", "Phụ kiện", 20), C("Tb", "Cao tay đòn", "Phụ kiện", 20),
    C("Ln", "Dài tay gạt", "Phụ kiện", 136, "DF-01; tay gạt chĩa về phía bản lề"), C("Bn", "Bản tay gạt", "Phụ kiện", 21, "DF-01"),
    C("Sn", "Tay gạt nhô khỏi mặt cánh", "Phụ kiện", 79, "DF-01"), C("En", "Tâm tay nắm cách mép cánh", "Phụ kiện", 81, "DF-01; từ mép cánh phía khoá"),
    C("Zn", "Cao độ tâm tay nắm", "Phụ kiện", 995, "DF-01; tính từ sàn hoàn thiện"),
    C("Rde", "Rộng đế khoá", "Phụ kiện", 50, "DF-01"), C("Cde", "Cao đế khoá", "Phụ kiện", 144, "DF-01"), C("Dde", "Dày đế khoá", "Phụ kiện", 10),
    C("Cbl", "Cao bản lề", "Phụ kiện", 150, "DF-01"), C("Dbl", "Cỡ lõi bản lề", "Phụ kiện", 17, "DF-01; cạnh hình bao lõi bản lề"),
    C("Zb1", "Cao độ tâm bản lề dưới", "Phụ kiện", 252, "DF-01; tính từ sàn hoàn thiện"),
    B("NganKhoi", "Ngăn khói", "Chống cháy", false, "Thông tin: cửa có chèn kín khói (gioăng ngăn khói)", "type"),
    B("TuDong", "Tự đóng", "Chống cháy", true, "Cửa chống cháy có cơ cấu tự đóng (QCVN 06:2022/BXD); tay co luôn dựng", "type"),
    M("MatKhung", "Vật liệu khuôn", "Thép sơn tĩnh điện ghi", "Khuôn, gờ chặn, nẹp ôm tường"),
    M("MatCanh", "Vật liệu cánh", "Thép sơn tĩnh điện ghi", "Mặt tôn cánh; lõi chống cháy không dựng riêng"),
    M("MatKinh", "Vật liệu kính", "Kính chống cháy"), M("MatTayCo", "Vật liệu tay co", "Hợp kim nhôm bạc", "Thân tay co, tay đòn"),
    X("ChongChay", "Cấp chống cháy", "EI90", "Theo chứng nhận kiểm định của hãng (EI45, EI60, EI90, EI120)"),
    X("HangSX", "Hãng / model", "Chung", "Hãng, model cửa; để Chung khi chưa chọn"),
    X("CauTao", "Cấu tạo", "Khuôn thép chữ Z; cánh thép 2 lớp tôn, lõi chống cháy", "Dày tôn khuôn/cánh, loại lõi: theo chứng nhận của hãng"),
    X("Gioang", "Gioăng", "Gioăng chống cháy nở nhiệt khuôn và cánh", "Không dựng hình gioăng (LOD 400)"),
    X("TieuChuan", "Tiêu chuẩn", "TCVN 9366-2:2012; QCVN 06:2022/BXD"),
  ], "key"));
}
const THEP_PARAMS = "W H Kb Kd Gc Td Kl Kc Tw Ek Lv Tv Hn Dn Hnt Bw Hw Btt OKinh Rk Ck Zk Tk Lk Rkt Zkt Ckt Hlt Glt Bt Nc Nd Nk Ltc Hvt Ko To TcL TcC TcD TcX TcA Ta Tb Ln Bn Sn En Zn Rde Cde Dde Cbl Dbl Zb1 Zb2 Zb3 ThoatHiem Ztt Ctt Ltt CungMo DaNguong LanhTo BoTru NemChen VungTiepCan TiepCan CuaChinh NganKhoi TuDong MatKhung MatCanh MatKinh MatPhuKien MatTayCo MatDa MatLanhTo MatNem MatVung ChongChay HangSX CauTao Gioang MaPhanLoai TieuChuan";
const thepRules = (Ld, dau1, cuoi) => [dau1, R("Td < Kd", "error", "Khuôn phải dày hơn cánh để có gờ chặn"), RULE.tk, Ld.rules.ek,
  R("or(not(OKinh), Rk + 200 mm <= Bw)", "warn", "Ô kính quá rộng: mỗi bên nên còn 100 mm thép (kính đã tự thu lại)"),
  R("or(not(OKinh), Zk + Ck + 200 mm <= H - Kb)", "warn", "Ô kính quá cao: phía trên nên còn 200 mm thép (kính đã tự thu lại)"),
  ...lay(Ld.rules, "hn nk glt bt tiepcan cuachinh"), cuoi];
// Gờ chặn khuôn chữ Z (sau cánh) + tay co, tay đòn
const thepPlanes = () => [
  P("GoTrai", "Gờ chặn trái", "x"), P("GoPhai", "Gờ chặn phải", "x"), P("GoTren", "Gờ chặn trên", "z"),
  P("KinhDuoi", "Ô kính đáy", "z"), P("KinhTren", "Ô kính đỉnh", "z"),
  P("TayCoDuoi", "Tay co đáy", "z"), P("TayCoTruoc", "Tay co mặt trước", "y"), P("TayDonTruoc", "Tay đòn mặt trước", "y"), P("TayDonDuoi", "Tay đòn đáy", "z"),
];
const thepDims = () => [
  D("dg1", "KhuonTrai", "GoTrai", "Gc"), D("dg2", "GoPhai", "KhuonPhai", "Gc"), D("dg3", "GoTren", "KhuonDinh", "Gc"),
  D("dq3", "Nguong", "KinhDuoi", "Zkt"), D("dq4", "KinhDuoi", "KinhTren", "Ckt"), D("dq5", "CanhSau", "KinhSau", "Lk"), D("dq6", "KinhSau", "KinhTruoc", "Tk"),
  D("dc3", "TayCoDuoi", "KhuonDinh", "TcC"), D("dc4", "KhuonTruoc", "TayCoTruoc", "TcD"), D("dc6", "KhuonTruoc", "TayDonTruoc", "Ta"), D("dc7", "TayDonDuoi", "KhuonDinh", "Tb"),
];
const goChan = () => [
  khoi("GoChanTrai", "Gờ chặn khuôn trái", "MatKhung", "KhuonSau", "CanhSau", rect("KhuonTrai", "GoTrai", "MatDa", "KhuonDinh")),
  khoi("GoChanPhai", "Gờ chặn khuôn phải", "MatKhung", "KhuonSau", "CanhSau", rect("GoPhai", "KhuonPhai", "MatDa", "KhuonDinh")),
  khoi("GoChanTren", "Gờ chặn khuôn trên", "MatKhung", "KhuonSau", "CanhSau", rect("GoTrai", "GoPhai", "GoTren", "KhuonDinh")),
];
// Cánh thép đặc giữa x1..x2, ô kính ka..kb (OKinh): 1 khối khi không kính, 4 khối quanh ô kính + kính khi có
function canhThep(x1, x2, ka, kb, id, ten) {
  const c = ["CanhSau", "KhuonTruoc"];
  return [
    khoi(id.dac, ten.dac, "MatCanh", ...c, rect(x1, x2, "ChanCanh", "KhuonDinh"), anKhi("not(OKinh)")),
    khoi(id.trai, ten.trai, "MatCanh", ...c, rect(x1, ka, "ChanCanh", "KhuonDinh"), anKhi("OKinh")),
    khoi(id.phai, ten.phai, "MatCanh", ...c, rect(kb, x2, "ChanCanh", "KhuonDinh"), anKhi("OKinh")),
    khoi(id.tren, ten.tren, "MatCanh", ...c, rect(ka, kb, "KinhTren", "KhuonDinh"), anKhi("OKinh")),
    khoi(id.duoi, ten.duoi, "MatCanh", ...c, rect(ka, kb, "ChanCanh", "KinhDuoi"), anKhi("OKinh")),
    khoi(id.kinh, ten.kinh, "MatKinh", "KinhSau", "KinhTruoc", rect(ka, kb, "KinhDuoi", "KinhTren"), anKhi("OKinh")),
  ];
}
const tayCo = (id, ten, a, b, idDon, tenDon, c, d) => [
  khoi(id, ten, "MatTayCo", "KhuonTruoc", "TayCoTruoc", rect(a, b, "TayCoDuoi", "KhuonDinh"), an),
  khoi(idDon, tenDon, "MatTayCo", "KhuonTruoc", "TayDonTruoc", rect(c, d, "TayDonDuoi", "KhuonDinh"), an),
];

// ---------- #5 Thep-ChongChay1Canh (DF-01) ----------
function thep1() {
  const G = goc("KhuonTruoc"), Ld = lod350({ nep: true });
  const kpl = gop(G.planes, Ld.planes, theo([...thepPlanes(),
    P("KinhTrai", "Ô kính trái", "x"), P("KinhPhai", "Ô kính phải", "x"), P("TayCoTrai", "Tay co đầu trái", "x"), P("TayCoPhai", "Tay co đầu phải", "x"), P("TayDonPhai", "Tay đòn đầu phải", "x")]));
  const kd = gop(G.dims, Ld.dims, theo([...thepDims(),
    D("dq1", "KinhTrai", "KinhPhai", "Rkt"), E("dq2", "KinhTrai", "TimCua", "KinhPhai"),
    D("dc1", "KhuonTrai", "TayCoTrai", "TcX"), D("dc2", "TayCoTrai", "TayCoPhai", "TcL"), D("dc5", "TayCoPhai", "TayDonPhai", "TcA")]));
  const ks = gop(G.solids, Ld.solids, theo([...goChan(),
    ...canhThep("KhuonTrai", "KhuonPhai", "KinhTrai", "KinhPhai", { dac: "Canh", trai: "CanhTraiKinh", phai: "CanhPhaiKinh", tren: "CanhTrenKinh", duoi: "CanhDuoiKinh", kinh: "Kinh" },
      { dac: "Cánh thép đặc", trai: "Cánh phần trái ô kính", phai: "Cánh phần phải ô kính", tren: "Cánh phần trên ô kính", duoi: "Cánh phần dưới ô kính", kinh: "Ô kính chống cháy" }),
    ...tayCo("TayCo", "Thân tay co thủy lực", "TayCoTrai", "TayCoPhai", "TayDon", "Tay đòn (hình bao)", "TayCoPhai", "TayDonPhai")]));
  return {
    ...dau({ id: "278603382729420f813634b2ba04701c", rev: 2, name: "INB-CuaDi-Thep-ChongChay1Canh", naming: { idc: "INB", mat: "Thep", sub: "ChongChay1Canh" },
      desc: "Cửa đi thép chống cháy 1 cánh mở quay, LOD 350 (mau-cua-di.md mục 6, theo bản vẽ DF-01): khuôn thép chữ Z 3 cạnh đứng trên mặt đá ngưỡng, gờ chặn phía sau, khuôn ôm mặt tường che khe; cánh thép đặc phẳng mặt trước khuôn, khe chân cánh; ô kính chống cháy bật tắt theo type; phụ kiện dạng bao (tay co + tay đòn, tay nắm gạt + đế khoá 2 mặt, 3 bản lề, thanh thoát hiểm bật tắt); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo), vùng tiếp cận 1400x1400 (bật tắt); thông tin chống cháy (cấp, ngăn khói, tự đóng). Mặt bằng: cánh mở 90 độ, cung mở cánh; mặt đứng: tam giác đỉnh về phía bản lề." }),
    params: lay(thepParams(G, Ld, false), THEP_PARAMS),
    planes: lay(kpl, `Trai Phai Dinh ${lodPlanes(Ld)} KhuonTrai KhuonPhai KhuonDinh KhuonSau KhuonTruoc CanhSau KinhSau KinhTruoc KhoetSau KhoetTruoc
      TnX TnZ DeTrai DePhai DeDuoi DeTren DeTruoc DeSau NamTrai NamPhai NamDuoi NamTren NamTruoc NamSau BlTrai BlPhai BlTruoc Bl1 Bl1Duoi Bl1Tren Bl2 Bl2Duoi Bl2Tren Bl3 Bl3Duoi Bl3Tren
      TtTrai TtPhai TtZ TtDuoi TtTren TtSau ${nemVtc(Ld)} GoTrai GoPhai GoTren KinhTrai KinhPhai KinhDuoi KinhTren TayCoTrai TayCoPhai TayCoDuoi TayCoTruoc TayDonPhai TayDonTruoc TayDonDuoi
      ${Ld.nhom.planes.nep.join(" ")}`),
    dims: lay(kd, `d1 d2 d3 d4 d5 d6 d7 d9 ${lodDims(Ld)} dn1 dn2 dn3 dn4 dn5 dn6 dn7 dn8 dn9 dn10 dn11 dn12 dn13 dn14 db1 db2 db3 db4 db5 db6 db7 db8 db9 db10 db11 db12
      dt1 dt2 dt3 dt4 dt5 dt6 ${nemVtcDims(Ld)} dg1 dg2 dg3 dq1 dq2 dq3 dq4 dq5 dq6 dc1 dc2 dc3 dc4 dc5 dc6 dc7 ${Ld.nhom.dims.nep.join(" ")}`),
    rules: thepRules(Ld, R("Bw >= 500 mm", "error", "Cánh phải rộng từ 500 mm (bề rộng lỗ trừ 2 bản khuôn)"),
      R("and(W <= 1200 mm, H <= 2400 mm)", "warn", "Lỗ lớn hơn 1200x2400: kiểm cỡ cửa có trong chứng nhận chống cháy của hãng")),
    solids: lay(ks, `KhuonTrai_ KhuonPhai_ KhuonTren GoChanTrai GoChanPhai GoChanTren ${Ld.nhom.solids.nep.join(" ")} Canh CanhTraiKinh CanhPhaiKinh CanhTrenKinh CanhDuoiKinh Kinh TayCo TayDon
      DeKhoaTruoc TayNamTruoc DeKhoaSau TayNamSau BanLe1 BanLe2 BanLe3 ThanhThoatHiem ${lodSolids(Ld)}`),
    lines: lines1,
    types: { cols: ["W", "H"], rows: [["900x2200", 900, 2200], ["1000x2200", 1000, 2200]], default: "900x2200" },
  };
}

// ---------- #6 Thep-ChongChay2Canh (2 cánh bằng nhau, bản lề 2 bên) ----------
function thep2() {
  const G = goc("KhuonTruoc"), Ld = lod350({ nep: true, btt: { formula: "W - 2 * Kb - 2 * Td", tip: "Lòng khuôn trừ bề dày 2 cánh mở 90 độ (QCVN 10:2024 2.3.1; tính cả 2 cánh mở)" } });
  const kpl = gop(G.planes, Ld.planes, theo([...thepPlanes(),
    P("TnXT", "Tâm tay nắm cánh trái (ngang)", "x"), P("KTTrai", "Ô kính cánh trái, mép trái", "x"), P("KTPhai", "Ô kính cánh trái, mép phải", "x"),
    P("TcTTrai", "Tay co cánh trái, đầu trái", "x"), P("TcTPhai", "Tay co cánh trái, đầu phải", "x"), P("TdTPhai", "Tay đòn cánh trái, đầu phải", "x"),
    P("TimCanhTrai", "Tim cánh trái", "x"), P("TimCanhPhai", "Tim cánh phải", "x"),
    P("KPTrai", "Ô kính cánh phải, mép trái", "x"), P("KPPhai", "Ô kính cánh phải, mép phải", "x"),
    P("TcPTrai", "Tay co cánh phải, đầu trái", "x"), P("TcPPhai", "Tay co cánh phải, đầu phải", "x"), P("TdPTrai", "Tay đòn cánh phải, đầu trái", "x"),
    P("TnXP", "Tâm tay nắm cánh phải (ngang)", "x"), P("DePTrai", "Đế khoá cánh phải, trái", "x"), P("DePPhai", "Đế khoá cánh phải, phải", "x"),
    P("NamPTrai", "Tay gạt cánh phải, trái", "x"), P("NamPPhai", "Tay gạt cánh phải, phải", "x"),
    P("BrTrai", "Bản lề cánh phải, trái", "x"), P("BrPhai", "Bản lề cánh phải, phải", "x"),
    P("TtPTrai", "Thanh thoát hiểm cánh phải, trái", "x"), P("TtPPhai", "Thanh thoát hiểm cánh phải, phải", "x")]));
  const kd = gop(G.dims, Ld.dims, theo([...thepDims(),
    E("dm13", "KhuonTrai", "TimCanhTrai", "TimCua"), E("dm14", "TimCua", "TimCanhPhai", "KhuonPhai"),
    D("dn1", "TnXT", "TimCua", "En"), E("dn3", "DeTrai", "TnXT", "DePhai"), D("dn4", "TnXT", "NamPhai", "Bn / 2"),
    D("dn1p", "TimCua", "TnXP", "En"), D("dn2p", "DePTrai", "DePPhai", "Rde"), E("dn3p", "DePTrai", "TnXP", "DePPhai"),
    D("dn4p", "NamPTrai", "TnXP", "Bn / 2"), D("dn5p", "NamPTrai", "NamPPhai", "Ln"),
    D("db1p", "BrTrai", "BrPhai", "Dbl"), E("db2p", "BrTrai", "KhuonPhai", "BrPhai"),
    D("dt1p", "TimCua", "TtPTrai", "En"), D("dt2p", "TtPTrai", "TtPPhai", "Ltt"),
    D("dq1", "KTTrai", "KTPhai", "Rkt"), E("dq2", "KTTrai", "TimCanhTrai", "KTPhai"), D("dq1p", "KPTrai", "KPPhai", "Rkt"), E("dq2p", "KPTrai", "TimCanhPhai", "KPPhai"),
    D("dc1", "KhuonTrai", "TcTTrai", "TcX"), D("dc2", "TcTTrai", "TcTPhai", "TcL"), D("dc5", "TcTPhai", "TdTPhai", "TcA"),
    D("dc1p", "TcPPhai", "KhuonPhai", "TcX"), D("dc2p", "TcPTrai", "TcPPhai", "TcL"), D("dc5p", "TdPTrai", "TcPTrai", "TcA")]));
  const tenCanh = (t) => ({ dac: `Cánh ${t} thép đặc`, trai: `Cánh ${t}, phần trái ô kính`, phai: `Cánh ${t}, phần phải ô kính`, tren: `Cánh ${t}, phần trên ô kính`, duoi: `Cánh ${t}, phần dưới ô kính`, kinh: `Ô kính chống cháy cánh ${t}` });
  const idCanh = (b) => ({ dac: `Canh${b}`, trai: `Canh${b}_Trai`, phai: `Canh${b}_Phai`, tren: `Canh${b}_Tren`, duoi: `Canh${b}_Duoi`, kinh: `Kinh${b}` });
  const ks = gop(G.solids, Ld.solids, theo([...goChan(),
    ...canhThep("KhuonTrai", "TimCua", "KTTrai", "KTPhai", idCanh("Trai"), tenCanh("trái")),
    ...canhThep("TimCua", "KhuonPhai", "KPTrai", "KPPhai", idCanh("Phai"), tenCanh("phải")),
    ...tayCo("TayCoTrai", "Thân tay co cánh trái", "TcTTrai", "TcTPhai", "TayDonTrai", "Tay đòn cánh trái (hình bao)", "TcTPhai", "TdTPhai"),
    ...tayCo("TayCoPhai", "Thân tay co cánh phải", "TcPTrai", "TcPPhai", "TayDonPhai", "Tay đòn cánh phải (hình bao)", "TdPTrai", "TcPTrai"),
    ...phuKien({ mt: "KhuonTruoc", de: ["DeTrai", "DePhai"], nam: ["NamTrai", "NamPhai"], bl: ["BlTrai", "BlPhai"], tt: ["TtTrai", "TtPhai"], hau: "T", ten: " cánh trái" }),
    ...phuKien({ mt: "KhuonTruoc", de: ["DePTrai", "DePPhai"], nam: ["NamPTrai", "NamPPhai"], bl: ["BrTrai", "BrPhai"], tt: ["TtPTrai", "TtPPhai"], hau: "P", ten: " cánh phải", blId: (i) => `BanLeP${i}` })]));
  return {
    ...dau({ id: "79e75c409ba5292a289ace20744e22ee", rev: 2, name: "INB-CuaDi-Thep-ChongChay2Canh", naming: { idc: "INB", mat: "Thep", sub: "ChongChay2Canh" },
      desc: "Cửa đi thép chống cháy 2 cánh bằng nhau mở quay cùng chiều, LOD 350 (mau-cua-di.md mục 6, theo bản vẽ DF-02 2 cánh 1100x2200 và #5 1 cánh): khuôn thép chữ Z 3 cạnh đứng trên mặt đá ngưỡng, gờ chặn phía sau, khuôn ôm mặt tường che khe; 2 cánh thép đặc gặp nhau ở tim cửa, phẳng mặt trước khuôn, khe chân cánh; mỗi cánh một ô kính chống cháy (bật tắt theo type); phụ kiện dạng bao mỗi cánh (tay co + tay đòn phía bản lề, tay nắm gạt + đế khoá 2 mặt phía tim cửa, 3 bản lề, thanh thoát hiểm bật tắt); bộ điều phối cánh, chốt âm, gioăng không dựng; tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo), vùng tiếp cận 1400x1400 (bật tắt); thông tin chống cháy (cấp, ngăn khói, tự đóng). Mặt bằng: 2 cánh mở 90 độ, 2 cung mở (bật tắt được); mặt đứng: 2 tam giác đỉnh về phía bản lề." }),
    params: lay(thepParams(G, Ld, true), THEP_PARAMS),
    planes: lay(kpl, `Trai Phai Dinh ${lodPlanes(Ld)} KhuonTrai KhuonPhai KhuonDinh KhuonSau KhuonTruoc CanhSau KinhSau KinhTruoc KhoetSau KhoetTruoc
      TnXT TnZ DeTrai DePhai DeDuoi DeTren DeTruoc DeSau NamTrai NamPhai NamDuoi NamTren NamTruoc NamSau BlTrai BlPhai BlTruoc Bl1 Bl1Duoi Bl1Tren Bl2 Bl2Duoi Bl2Tren Bl3 Bl3Duoi Bl3Tren
      TtTrai TtPhai TtZ TtDuoi TtTren TtSau ${nemVtc(Ld)} GoTrai GoPhai GoTren KTTrai KTPhai KinhDuoi KinhTren TcTTrai TcTPhai TayCoDuoi TayCoTruoc TdTPhai TayDonTruoc TayDonDuoi
      ${Ld.nhom.planes.nep.join(" ")} TimCanhTrai TimCanhPhai KPTrai KPPhai TcPTrai TcPPhai TdPTrai TnXP DePTrai DePPhai NamPTrai NamPPhai BrTrai BrPhai TtPTrai TtPPhai`),
    dims: lay(kd, `d1 d2 d3 d4 d5 d6 d7 d9 ${lodDims(Ld)} dn6 dn7 dn8 dn9 dn10 dn11 dn12 dn13 dn14 db3 db4 db5 db6 db7 db8 db9 db10 db11 db12 dt3 dt4 dt5 dt6
      ${nemVtcDims(Ld)} dg1 dg2 dg3 dq3 dq4 dq5 dq6 dc3 dc4 dc6 dc7 ${Ld.nhom.dims.nep.join(" ")} dm13 dm14 dn1 dn2 dn3 dn4 dn5 dn1p dn2p dn3p dn4p dn5p
      db1 db2 db1p db2p dt1 dt2 dt1p dt2p dq1 dq2 dq1p dq2p dc1 dc2 dc5 dc1p dc2p dc5p`),
    rules: thepRules(Ld, R("TcX + TcL + TcA <= Bw", "error", "Tay co và tay đòn vượt ra ngoài cánh (Bw nhỏ hơn TcX + TcL + TcA)"),
      R("and(W <= 2000 mm, H <= 2400 mm)", "warn", "Lỗ lớn hơn 2000x2400: kiểm cỡ cửa có trong chứng nhận chống cháy của hãng")),
    solids: lay(ks, `KhuonTrai_ KhuonPhai_ KhuonTren GoChanTrai GoChanPhai GoChanTren ${Ld.nhom.solids.nep.join(" ")}
      CanhTrai CanhTrai_Trai CanhTrai_Phai CanhTrai_Tren CanhTrai_Duoi KinhTrai CanhPhai CanhPhai_Trai CanhPhai_Phai CanhPhai_Tren CanhPhai_Duoi KinhPhai
      TayCoTrai TayDonTrai TayCoPhai TayDonPhai DeKhoaTruocT TayNamTruocT DeKhoaSauT TayNamSauT DeKhoaTruocP TayNamTruocP DeKhoaSauP TayNamSauP
      BanLe1 BanLe2 BanLe3 BanLeP1 BanLeP2 BanLeP3 ThanhThoatHiemT ThanhThoatHiemP ${lodSolids(Ld)}`),
    lines: lines2,
    types: { cols: ["W", "H"], rows: [["1100x2200", 1100, 2200], ["1400x2200", 1400, 2200], ["1600x2200", 1600, 2200]], default: "1100x2200" },
  };
}

// Phụ kiện 1 cánh kiểu "profile trước" (#33): đế khoá + tay gạt 2 mặt, thanh thoát hiểm, 3 bản lề; s = "T" | "P"
function phuKien33(s, ten) {
  const ks = (id, name, from, to, x, z, more) => Ks(id, name, "MatPhuKien", from, to, rect(...x, ...z), more);
  const de = [`DeTrai${s}`, `DePhai${s}`], nam = [`NamTrai${s}`, `NamPhai${s}`], dz = ["DeDuoi", "DeTren"], nz = ["NamDuoi", "NamTren"];
  return [
    ks(`DeKhoaTruoc${s}`, `Đế khoá mặt trước cánh ${ten}`, "CanhTruoc", "DeTruoc", de, dz, an),
    ks(`TayNamTruoc${s}`, `Tay gạt mặt trước cánh ${ten}`, "DeTruoc", "NamTruoc", nam, nz, an),
    ks(`DeKhoaSau${s}`, `Đế khoá mặt sau cánh ${ten}`, "DeSau", "CanhSau", de, dz, { ...an, when: "not(ThoatHiem)" }),
    ks(`TayNamSau${s}`, `Tay gạt mặt sau cánh ${ten}`, "NamSau", "DeSau", nam, nz, { ...an, when: "not(ThoatHiem)" }),
    ks(`ThanhThoatHiem${s}`, `Thanh thoát hiểm cánh ${ten}`, "TtSau", "CanhSau", [`Tt${s}Trai`, `Tt${s}Phai`], ["TtDuoi", "TtTren"], { ...an, when: "ThoatHiem" }),
    ...[1, 2, 3].map((i) => ks(`BanLe${s}${i}`, `Bản lề ${i} cánh ${ten}`, "CanhTruoc", "BlTruoc", [`Bl${s}Trai`, `Bl${s}Phai`], [`Bl${i}Duoi`, `Bl${i}Tren`], an)),
  ];
}

// ---------- #33 Nhom-LaSach2Canh (lá sách, thư viện lồng) ----------
function laSach() {
  const G = goc(), Ld = lod350({ so: { Nc: [200, 100, 300], Nd: [100, 50, 100] }, btt: { formula: "W - 2 * Kb - 2 * Td", tip: "Lòng khuôn trừ 2 cánh mở 90 độ" } });
  const LS = "Lá sách";
  const kp = gop(G.params, Ld.params, theo([
    L("W", "Bề rộng lỗ", "Kích thước", 1125, 700, 2400, "Phủ bì khuôn (đã duyệt 2026-12-11)"),
    L("H", "Chiều cao lỗ", "Kích thước", 1400, 1200, 2400, "Từ sàn hoàn thiện tới đỉnh khuôn; lỗ chờ tường cao H + Kl"),
    L("Td", "Bề dày cánh", "Kích thước", 45, 35, 100),
    L("Bc", "Bản đố cánh", "Kích thước", 60, 40, 200, "Bề rộng đố đứng và đố trên của cánh"),
    L("Bd", "Bản đố dưới cánh", "Kích thước", 80, 40, 400, "Chiều cao đố dưới (chân cánh)"),
    F("Bw", "Bề rộng cánh", "Kích thước", "(W - 2 * Kb) / 2", "Hai cánh bằng nhau, gặp nhau ở tim cửa"),
    L("Bl", "Bản lá sách", LS, 55, 30, 100, "Bề rộng bản lá (đo dọc mặt nghiêng)"), L("Dl", "Bề dày lá", LS, 5, 2, 30),
    thamSo("Gn", "Góc nghiêng lá", "type", "angle", LS, { default: 40, min: 20, max: 60, tip: "Mép ngoài (mặt trước) thấp hơn mép trong để thoát nước" }),
    L("Sl", "Bước lá", LS, 60, 25, 150),
    F("Dy", "Chiều sâu lá", LS, "Bl * cos(Gn)"), F("Dz", "Chiều cao lá nghiêng", LS, "Bl * sin(Gn)"),
    F("Dai", "Chiều dài lá", LS, "Bw - 2 * Bc", "Thông thuỷ giữa 2 đố đứng của một cánh"),
    F("Hl", "Chiều cao vùng lá", LS, "Hw - Bd - Bc", "Thông thuỷ giữa đố dưới và đố trên của cánh", "instance"),
    thamSo("SoLa", "Số lá mỗi cánh", "instance", "integer", LS, { formula: "rounddown((Hl - Dz - Dl) / Sl) + 1" }),
    F("Zl", "Lề lá đầu", LS, "(Hl - Dz - Dl - (SoLa - 1) * Sl) / 2", "Dãy lá nằm giữa vùng lá", "instance"),
    len("En", "Tâm tay nắm cách mép cánh", "Phụ kiện", { tip: "Tâm tay nắm cách mép cánh phía khoá = giữa đố đứng", formula: "Bc / 2" }),
    len("Zn", "Cao độ tâm tay nắm", "Phụ kiện", { tip: "Cao độ tâm tay nắm: 1000, hạ theo cửa thấp", formula: "min(1000 mm, H * 3 / 5)" }),
    len("Ztt", "Cao độ tâm thanh thoát hiểm", "Phụ kiện", { formula: "min(1000 mm, H * 3 / 5)", tip: HS }),
    M("MatLa", "Vật liệu lá sách", "Nhôm sơn tĩnh điện ghi"),
    X("CauTao", "Cấu tạo", "Khuôn, cánh, lá sách nhôm định hình sơn tĩnh điện; lá cố định", "Hệ nhôm, dày profile, loại kính"),
  ], "key"));
  const canhT = (s, t) => [`Tâm tay nắm cánh ${t}`, `Đế khoá cánh ${t}, mép trái`, `Đế khoá cánh ${t}, mép phải`, `Tay gạt cánh ${t}, mép trái`, `Tay gạt cánh ${t}, mép phải`,
    `Thanh thoát hiểm cánh ${t}, mép trái`, `Thanh thoát hiểm cánh ${t}, mép phải`, `Bản lề cánh ${t}, mép trái`, `Bản lề cánh ${t}, mép phải`]
    .map((n, i) => P([`TnX${s}`, `DeTrai${s}`, `DePhai${s}`, `NamTrai${s}`, `NamPhai${s}`, `Tt${s}Trai`, `Tt${s}Phai`, `Bl${s}Trai`, `Bl${s}Phai`][i], n, "x"));
  const kpl = gop(G.planes, Ld.planes, theo([
    P("LTr2", "Đố giữa cánh trái, mép ngoài", "x"), P("LPh1", "Đố giữa cánh phải, mép ngoài", "x"),
    P("TamTrai", "Tim cánh trái", "x"), P("TamPhai", "Tim cánh phải", "x"), ...canhT("T", "trái"), ...canhT("P", "phải")]));
  const pk = (s, a, b) => [ // dims tay nắm (a → b: En từ tim cửa), thanh thoát hiểm, bản lề
    D(`dn${s}1`, ...a, "En"), D(`dn${s}2`, `DeTrai${s}`, `DePhai${s}`, "Rde"), E(`dn${s}3`, `DeTrai${s}`, `TnX${s}`, `DePhai${s}`),
    s === "T" ? D(`dn${s}4`, `TnX${s}`, `NamPhai${s}`, "Bn / 2") : D(`dn${s}4`, `NamTrai${s}`, `TnX${s}`, "Bn / 2"), D(`dn${s}5`, `NamTrai${s}`, `NamPhai${s}`, "Ln")];
  const kd = gop(G.dims, Ld.dims, theo([
    E("da1", "KhuonTrai", "TamTrai", "TimCua"), E("da2", "TimCua", "TamPhai", "KhuonPhai"), D("da3", "LTr2", "TimCua", "Bc"), D("da4", "TimCua", "LPh1", "Bc"),
    ...pk("T", ["TnXT", "TimCua"]), ...pk("P", ["TimCua", "TnXP"]),
    D("dtT1", "KhuonTrai", "TtTTrai", "En"), D("dtT2", "TtTTrai", "TtTPhai", "Ltt"), D("dtP1", "TimCua", "TtPTrai", "En"), D("dtP2", "TtPTrai", "TtPPhai", "Ltt"),
    D("dbT1", "BlTTrai", "BlTPhai", "Dbl"), E("dbT2", "BlTTrai", "KhuonTrai", "BlTPhai"), D("dbP1", "BlPTrai", "BlPPhai", "Dbl"), E("dbP2", "BlPTrai", "KhuonPhai", "BlPPhai")]));
  const c = ["CanhSau", "CanhTruoc"], kc = (id, name, x1, x2, z1, z2) => Ks(id, name, "MatKhung", ...c, rect(x1, x2, z1, z2), an);
  const ks = gop(G.solids, Ld.solids, theo([
    kc("DoDungTrai", "Cánh trái, đố đứng ngoài", "KhuonTrai", "DoTrai", "ChanCanh", "KhuonDinh"), kc("DoGiuaTrai", "Cánh trái, đố đứng giữa", "LTr2", "TimCua", "ChanCanh", "KhuonDinh"),
    kc("DoTrenTrai", "Cánh trái, đố trên", "DoTrai", "LTr2", "DoTren", "KhuonDinh"), kc("DoDuoiTrai", "Cánh trái, đố dưới", "DoTrai", "LTr2", "ChanCanh", "DoDuoi"),
    kc("DoGiuaPhai", "Cánh phải, đố đứng giữa", "TimCua", "LPh1", "ChanCanh", "KhuonDinh"), kc("DoDungPhai", "Cánh phải, đố đứng ngoài", "DoPhai", "KhuonPhai", "ChanCanh", "KhuonDinh"),
    kc("DoTrenPhai", "Cánh phải, đố trên", "LPh1", "DoPhai", "DoTren", "KhuonDinh"), kc("DoDuoiPhai", "Cánh phải, đố dưới", "LPh1", "DoPhai", "ChanCanh", "DoDuoi"),
    ...phuKien33("T", "trái"), ...phuKien33("P", "phải")]));
  const la = (id, name, tam) => ({ id, name, lib: "206b7206e90e7c84d1407bebdaec6e4e", type: "80x10", at: [tam, "TimKhuon", "DoDuoi"], off: ["", "", "Zl"],
    params: { Dai: "Dai", B: "Bl", T: "Dl", G: "Gn", Mat: "MatLa" }, array: { n: "SoLa", axis: "z", step: "Sl" } });
  const cuaSo = JSON.parse(fs.readFileSync(path.join(ROOT, "family", "CuaSo", "INB-CuaSo-Nhom-LaSach", "family.json"), "utf8"));
  return {
    ...dau({ id: "b7d2c41e5a9f4e08a3c61d0f2e7b8a95", rev: 2, name: "INB-CuaDi-Nhom-LaSach2Canh", naming: { idc: "INB", mat: "Nhom", sub: "LaSach2Canh" },
      desc: "Cửa đi nhôm lá sách 2 cánh bằng nhau mở quay cùng chiều, LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh đứng trên mặt đá ngưỡng, khe lắp dựng với tường, mỗi cánh khung nhôm 4 đố và dãy lá nhôm nghiêng cố định (thư viện lồng, số lá tự tính theo bước lá, mép ngoài thấp để thoát nước), khe chân cánh; phụ kiện dạng bao (mỗi cánh tay nắm gạt + đế khoá 2 mặt, 3 bản lề, thanh thoát hiểm bật tắt); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo), vùng tiếp cận 1400x1400 (bật tắt). Mặt bằng: 2 cánh mở 90 độ, 2 cung mở; mặt đứng: 2 tam giác đỉnh về phía bản lề." }),
    params: lay(kp, "W H Kb Kd Td Bc Bd Kl Kc Tw Ek Lv Tv Hn Dn Hnt Bw Hw Bl Dl Gn Sl Dy Dz Dai Hl SoLa Zl Btt Hlt Glt Bt Nc Nd Nk Ltc Hvt Ln Bn Sn En Zn Rde Cde Dde Cbl Dbl Zb1 Zb2 Zb3 ThoatHiem Ztt Ctt Ltt CungMo DaNguong LanhTo BoTru NemChen VungTiepCan TiepCan CuaChinh MatKhung MatLa MatPhuKien MatDa MatLanhTo MatNem MatVung HangSX CauTao Gioang MaPhanLoai TieuChuan"),
    planes: lay(kpl, `Trai Phai Dinh ${lodPlanes(Ld)} KhuonTrai KhuonPhai KhuonDinh KhuonSau KhuonTruoc TimKhuon DoTrai DoPhai DoTren DoDuoi CanhSau CanhTruoc KhoetSau KhoetTruoc
      TnZ DeDuoi DeTren DeTruoc DeSau NamDuoi NamTren NamTruoc NamSau BlTruoc Bl1 Bl1Duoi Bl1Tren Bl2 Bl2Duoi Bl2Tren Bl3 Bl3Duoi Bl3Tren TtZ TtDuoi TtTren TtSau ${nemVtc(Ld)}
      LTr2 LPh1 TamTrai TamPhai TnXT DeTraiT DePhaiT NamTraiT NamPhaiT TtTTrai TtTPhai BlTTrai BlTPhai TnXP DeTraiP DePhaiP NamTraiP NamPhaiP TtPTrai TtPPhai BlPTrai BlPPhai`),
    dims: lay(kd, `d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 d11 d12 d13 d14 ${lodDims(Ld)} dn6 dn7 dn8 dn9 dn10 dn11 dn12 dn13 dn14 db3 db4 db5 db6 db7 db8 db9 db10 db11 db12 dt3 dt4 dt5 dt6
      ${nemVtcDims(Ld)} da1 da2 da3 da4 dnT1 dnT2 dnT3 dnT4 dnT5 dnP1 dnP2 dnP3 dnP4 dnP5 dtT1 dtT2 dtP1 dtP2 dbT1 dbT2 dbP1 dbP2`),
    rules: [R("Bw >= 2 * Bc + 100 mm", "error", "Cánh quá hẹp: sau khi trừ 2 đố đứng, lá sách còn dưới 100 mm"), R("Sl > Dl", "error", "Bước lá phải lớn hơn bề dày lá"),
      R("Dy <= Td", "warn", "Lá sách sâu hơn bề dày cánh: lá thò ra ngoài mặt cánh"),
      R("Bw <= 700 mm", "warn", "Cánh rộng hơn 700 mm: cánh nặng, dễ xệ, cần thêm đố ngang hoặc bản lề phụ"),
      RULE.td, ...lay(Ld.rules, "ek hn nk glt bt tiepcan cuachinh")],
    solids: lay(ks, `KhuonTrai_ KhuonPhai_ KhuonTren ${lodSolids(Ld)} DoDungTrai DoGiuaTrai DoTrenTrai DoDuoiTrai DoGiuaPhai DoDungPhai DoTrenPhai DoDuoiPhai
      DeKhoaTruocT TayNamTruocT DeKhoaSauT TayNamSauT ThanhThoatHiemT BanLeT1 BanLeT2 BanLeT3 DeKhoaTruocP TayNamTruocP DeKhoaSauP TayNamSauP ThanhThoatHiemP BanLeP1 BanLeP2 BanLeP3`),
    lines: lines2,
    types: { cols: ["W", "H"], rows: [["1125x1400", 1125, 1400], ["1200x1600", 1200, 1600]], default: "1125x1400" },
    nested: [la("LaTrai", "Lá sách cánh trái", "TamTrai"), la("LaPhai", "Lá sách cánh phải", "TamPhai")],
    libs: cuaSo.libs,
  };
}

// ---------- #34 Nhom-2CanhKinhTren (2 cánh + ô thoáng kính cố định trên thanh ngang, khuôn trên 4 nêm) ----------
function kinhTren() {
  const G = goc(), Ld = lod350({ nemTren: 4, btt: { formula: "W - 2 * Kb - 2 * Td", tip: "Lòng khuôn trừ bề dày 2 cánh mở 90 độ (QCVN 10:2024 2.3.1)" } });
  const kp = gop(G.params, Ld.params, theo([
    L("W", "Bề rộng lỗ", "Kích thước", 1800, 1000, 3000, "Phủ bì khuôn; lỗ chờ tường = W + 2 * Kl"),
    L("H", "Chiều cao lỗ", "Kích thước", 2520, 1800, 3200, "Từ sàn hoàn thiện tới đỉnh khuôn; lỗ chờ tường cao H + Kl"),
    L("Ht", "Cao kính trên (ô thoáng)", "Kích thước", 220, 100, 800, "Chiều cao thông thủy ô kính cố định phía trên thanh ngang"),
    L("Bc", "Bản đố cánh", "Kích thước", 80, 40, 200, "Bề rộng đố đứng và đố trên của mỗi cánh"),
    L("Bd", "Bản đố dưới cánh", "Kích thước", 100, 40, 400, "Chiều cao đố dưới (chân cánh)"),
    F("Bw", "Bề rộng mỗi cánh", "Kích thước", "(W - 2 * Kb) / 2", "2 cánh bằng nhau, gặp nhau ở tim cửa"),
    F("Hw", "Chiều cao cánh", "Kích thước", "H - 2 * Kb - Ht - Hnt - Kc", "Từ chân cánh tới mặt dưới thanh ngang", "instance"),
    C("Ln", "Dài tay nắm", "Phụ kiện", 1000, "Tay nắm kéo đứng ở đố giữa mỗi cánh, cả 2 mặt"),
    Cf("Sn", "Độ nhô tay nắm", "Phụ kiện", 40, "Phần thò ra khỏi mặt cánh"),
    C("En", "Cách mép thanh thoát hiểm", "Phụ kiện", 50, "Thanh thoát hiểm cách mép cánh"),
    F("Zb3", "Cao độ tâm bản lề trên", "Phụ kiện", "H - 2 * Kb - Ht - Zb1", `${HS}; Đối xứng bản lề dưới qua cao cánh`),
    B("ThoatHiem", "Thanh thoát hiểm", "Phụ kiện", false, "Thanh đẩy ngang mặt sau mỗi cánh, thay tay nắm mặt sau", "type"),
    X("CauTao", "Cấu tạo", "Khuôn, cánh nhôm định hình; kính cường lực đơn; ô thoáng kính cố định", "Hệ nhôm, dày profile, loại kính"),
  ], "key"));
  const kpl = gop(G.planes, Ld.planes, theo([
    P("ThanhTren", "Mặt trên thanh ngang (đáy kính trên)", "z"), P("ThanhDuoi", "Mặt dưới thanh ngang (đỉnh cánh)", "z"), P("GiuaCanh", "Giữa chiều cao cánh", "z"),
    P("DoTrai1", "Đố đứng ngoài, cánh trái", "x"), P("DoTrai2", "Đố đứng giữa, cánh trái", "x"), P("DoPhai1", "Đố đứng giữa, cánh phải", "x"), P("DoPhai2", "Đố đứng ngoài, cánh phải", "x"),
    P("BrTrai", "Bản lề cánh phải, mép trái", "x"), P("BrPhai", "Bản lề cánh phải, mép phải", "x"),
    P("TLTrai", "Tay nắm cánh trái, mép trái", "x"), P("TLPhai", "Tay nắm cánh trái, mép phải", "x"), P("TPTrai", "Tay nắm cánh phải, mép trái", "x"), P("TPPhai", "Tay nắm cánh phải, mép phải", "x"),
    P("TayDuoi", "Tay nắm đáy", "z"), P("TayGiua", "Tâm tay nắm", "z"), P("TayTren", "Tay nắm đỉnh", "z"), P("TaySau", "Tay nắm mặt sau", "y"), P("TayTruoc", "Tay nắm mặt trước", "y"),
    P("TtT1", "Thanh thoát hiểm trái, mép trái", "x"), P("TtT2", "Thanh thoát hiểm trái, mép phải", "x"), P("TtP1", "Thanh thoát hiểm phải, mép trái", "x"), P("TtP2", "Thanh thoát hiểm phải, mép phải", "x")]));
  const kd = gop(G.dims, Ld.dims, theo([
    D("d6c", "ThanhTren", "KhuonDinh", "Ht"), D("d6d", "ThanhDuoi", "ThanhTren", "Kb"), E("d6e", "ChanCanh", "GiuaCanh", "ThanhDuoi"),
    D("d11", "KhuonTrai", "DoTrai1", "Bc"), D("d12", "DoTrai2", "TimCua", "Bc"), D("d12b", "TimCua", "DoPhai1", "Bc"), D("d12c", "DoPhai2", "KhuonPhai", "Bc"),
    D("d13", "DoTren", "ThanhDuoi", "Bc"), D("db1b", "BrTrai", "BrPhai", "Dbl"), E("db2b", "BrTrai", "KhuonPhai", "BrPhai"),
    E("dt1", "DoTrai2", "TLTrai", "TLPhai", "TimCua"), E("dt1b", "TimCua", "TPTrai", "TPPhai", "DoPhai1"),
    D("dn5", "TayDuoi", "TayTren", "Ln"), D("dn6", "Nguong", "TayGiua", "Zn"), E("dn8", "TayDuoi", "TayGiua", "TayTren"),
    D("dn13", "CanhTruoc", "TayTruoc", "Sn"), D("dn14", "TaySau", "CanhSau", "Sn"),
    D("dtt1", "KhuonTrai", "TtT1", "En"), D("dtt2", "TtT1", "TtT2", "Ltt"), D("dtt3", "TimCua", "TtP1", "En"), D("dtt4", "TtP1", "TtP2", "Ltt")]));
  const c = ["CanhSau", "CanhTruoc"], kh = (id, name, x1, x2, z1, z2) => Ks(id, name, "MatKhung", ...c, rect(x1, x2, z1, z2), an);
  const canh = (b, d1, d2) => { const t = b.toLowerCase(); return [ // tên giữ như bản đang có ("cánh trai/phai")
    kh(`DoNgangTren${b}`, `Đố trên cánh ${t}`, d1, d2, "DoTren", "ThanhDuoi"), kh(`DoNgangDuoi${b}`, `Đố dưới cánh ${t}`, d1, d2, "ChanCanh", "DoDuoi"),
    Ks(`Kinh${b}`, `Kính cánh ${t}`, "MatKinh", "KinhSau", "KinhTruoc", rect(d1, d2, "DoDuoi", "DoTren"), an)]; };
  const tay = (b, x1, x2) => { const t = b.toLowerCase(); return [
    Ks(`TayNam${b}Truoc`, `Tay nắm cánh ${t}, mặt trước`, "MatPhuKien", "CanhTruoc", "TayTruoc", rect(x1, x2, "TayDuoi", "TayTren"), an),
    Ks(`TayNam${b}Sau`, `Tay nắm cánh ${t}, mặt sau`, "MatPhuKien", "TaySau", "CanhSau", rect(x1, x2, "TayDuoi", "TayTren"), { when: "not(ThoatHiem)", ...an })]; };
  const bl = (id, name, a, b, i) => Ks(id, name, "MatPhuKien", "CanhTruoc", "BlTruoc", rect(a, b, `Bl${i}Duoi`, `Bl${i}Tren`), an);
  const tt = (b, ten, x1, x2) => Ks(`ThanhThoatHiem${b}`, `Thanh thoát hiểm cánh ${ten}`, "MatPhuKien", "TtSau", "CanhSau", rect(x1, x2, "TtDuoi", "TtTren"), { when: "ThoatHiem", ...an });
  // Nêm khuôn trên (4 nêm): khoá profile trước when như bản đang có
  const nemSau = (s) => { const { profile, when, ...r } = s; return { ...r, profile, when }; };
  const ks = gop(G.solids, Ld.solids, theo([
    khoi("ThanhNgang", "Thanh ngang ngăn ô thoáng", "MatKhung", "KhuonSau", "KhuonTruoc", rect("KhuonTrai", "KhuonPhai", "ThanhDuoi", "ThanhTren")),
    Ks("KinhTren", "Kính cố định ô thoáng", "MatKinh", "KinhSau", "KinhTruoc", rect("KhuonTrai", "KhuonPhai", "ThanhTren", "KhuonDinh"), an),
    kh("DoDungTrai1", "Đố đứng ngoài, cánh trái", "KhuonTrai", "DoTrai1", "ChanCanh", "ThanhDuoi"), kh("DoDungTrai2", "Đố đứng giữa, cánh trái", "DoTrai2", "TimCua", "ChanCanh", "ThanhDuoi"),
    kh("DoDungPhai1", "Đố đứng giữa, cánh phải", "TimCua", "DoPhai1", "ChanCanh", "ThanhDuoi"), kh("DoDungPhai2", "Đố đứng ngoài, cánh phải", "DoPhai2", "KhuonPhai", "ChanCanh", "ThanhDuoi"),
    ...canh("Trai", "DoTrai1", "DoTrai2"), ...canh("Phai", "DoPhai1", "DoPhai2"), ...tay("Trai", "TLTrai", "TLPhai"), ...tay("Phai", "TPTrai", "TPPhai"),
    ...[1, 2, 3].flatMap((i) => [bl(`BanLe${i}`, `Bản lề trái ${i}`, "BlTrai", "BlPhai", i), bl(`BanLeP${i}`, `Bản lề phải ${i}`, "BrTrai", "BrPhai", i)]),
    tt("Trai", "trái", "TtT1", "TtT2"), tt("Phai", "phải", "TtP1", "TtP2"),
    ...Ld.nhom.solids.nem.filter((id) => id.startsWith("NemTren")).map((id) => nemSau(Ld.solids[id]))]));
  return {
    ...dau({ id: "9d35e284fb1d962f7fed739811571b2d", rev: 2, name: "INB-CuaDi-Nhom-2CanhKinhTren", naming: { idc: "INB", mat: "Nhom", sub: "2CanhKinhTren" },
      desc: "Cửa đi nhôm kính 2 cánh mở quay ra mặt trước (bản lề hai bên, hai cánh gặp nhau giữa) kèm ô kính cố định phía trên thanh ngang (ô thoáng), LOD 350 (mau-cua-di.md mục 6): khuôn nhôm 3 cạnh đứng trên mặt đá ngưỡng, thanh ngang, khe lắp dựng với tường, mỗi cánh khung nhôm lắp kính, khe chân cánh; phụ kiện dạng bao (tay nắm kéo đứng 2 mặt, 6 bản lề, thanh thoát hiểm bật tắt); tiếp giáp tường sàn: lỗ chờ đúng kích thước thật, lanh tô, bổ trụ, đá ngưỡng, nêm chèn (điểm neo), vùng tiếp cận 1400x1400 (bật tắt). Mặt bằng: 2 cánh mở 90 độ, cung mở bật tắt; mặt đứng: 2 tam giác đỉnh về phía bản lề." }),
    params: lay(kp, "W H Ht Kb Kd Td Bc Bd Tk Kl Kc Tw Ek Lv Tv Hn Dn Hnt Bw Hw Btt Hlt Glt Bt Nc Nd Nk Nkt Ltc Hvt Ln Sn En Zn Cbl Dbl Zb1 Zb2 Zb3 ThoatHiem Ztt Ctt Ltt CungMo DaNguong LanhTo BoTru NemChen VungTiepCan TiepCan CuaChinh MatKhung MatKinh MatPhuKien MatDa MatLanhTo MatNem MatVung HangSX CauTao Gioang MaPhanLoai TieuChuan"),
    planes: lay(kpl, `Trai Phai Dinh ${lodPlanes(Ld)} KhuonTrai KhuonPhai KhuonDinh KhuonSau KhuonTruoc TimKhuon DoTren DoDuoi CanhSau CanhTruoc KinhSau KinhTruoc KhoetSau KhoetTruoc
      BlTrai BlPhai BlTruoc Bl1 Bl1Duoi Bl1Tren Bl2 Bl2Duoi Bl2Tren Bl3 Bl3Duoi Bl3Tren TtZ TtDuoi TtTren TtSau ${nemVtc(Ld)}
      ThanhTren ThanhDuoi GiuaCanh DoTrai1 DoTrai2 DoPhai1 DoPhai2 BrTrai BrPhai TLTrai TLPhai TPTrai TPPhai TayDuoi TayGiua TayTren TaySau TayTruoc TtT1 TtT2 TtP1 TtP2
      ${Ld.nhom.planes.nemThem.join(" ")}`),
    dims: lay(kd, `d1 d2 d3 d4 d5 d6 d7 d8 d9 d10 d14 d15 d16 ${lodDims(Ld)} db1 db2 db3 db4 db5 db6 db7 db8 db9 ${nemVtcDims(Ld)} db10 db11 db12
      d6c d6d d6e d11 d12 d12b d12c d13 db1b db2b dt1 dt1b dn5 dn6 dn8 dn13 dn14 dtt1 dtt2 dtt3 dtt4 dt3 dt4 dt5 dt6 ${Ld.nhom.dims.nemThem.join(" ")}`),
    rules: [R("W > 2 * Kb + 4 * Bc + 200 mm", "error", "Bề rộng lỗ phải lớn hơn 2 bản khuôn, 4 đố đứng cộng 200 mm kính (2 cánh)"),
      R("Hw > Bd + Bc + 200 mm", "error", "Cánh phải cao hơn đố dưới, đố trên cộng 200 mm kính: tăng chiều cao lỗ hoặc giảm kính trên"),
      R("Tk < Kd", "error", "Kính trên phải mỏng hơn khuôn"), RULE.tk, RULE.td, ...lay(Ld.rules, "ek hn glt bt nk nkt"),
      R("and(Zn - Ln / 2 >= Hnt + Kc + Bd, Zn + Ln / 2 <= H - 2 * Kb - Ht - Bc)", "warn", "Tay nắm vượt ra ngoài khoảng giữa đố dưới và đố trên cánh"),
      R("W <= 2400 mm", "warn", "Lỗ rộng hơn 2400 mm: mỗi cánh rộng hơn 1200 mm, nặng, kiểm bản lề"), ...lay(Ld.rules, "tiepcan cuachinh")],
    solids: lay(ks, `KhuonTrai_ KhuonPhai_ KhuonTren ThanhNgang KinhTren DoDungTrai1 DoDungTrai2 DoDungPhai1 DoDungPhai2 DoNgangTrenTrai DoNgangDuoiTrai KinhTrai
      DoNgangTrenPhai DoNgangDuoiPhai KinhPhai TayNamTraiTruoc TayNamTraiSau TayNamPhaiTruoc TayNamPhaiSau BanLe1 BanLeP1 BanLe2 BanLeP2 BanLe3 BanLeP3
      ThanhThoatHiemTrai ThanhThoatHiemPhai ${lodSolids(Ld)}`),
    lines: [canhMo2("Trai", "", "trái"), cungMo2("Trai", "ccw", "trái"), canhMo2("Phai", "-", "phải"), cungMo2("Phai", "cw", "phải"),
      ...[["Trai", "trái"], ["Phai", "phải"]].map(([b, t]) => ({ id: `MoCanh${b}`, name: `Tam giác mở cánh ${t} (mặt đứng)`, view: "front", sub: "elev",
        path: [["TimCua", "ChanCanh"], [`Khuon${b}`, "GiuaCanh"], ["TimCua", "ThanhDuoi"]] }))],
    types: { cols: ["W", "H"], rows: [["1400x2420", 1400, 2420], ["1800x2520", 1800, 2520]], default: "1800x2520" },
  };
}

// ---------- Ghi file ----------
const c6 = (j) => "{\n" + Object.entries(j).map(([k, v]) => Array.isArray(v) && v.length && typeof v[0] === "object"
  ? `  "${k}": [\n` + v.map((x) => "    " + JSON.stringify(x)).join(",\n") + "\n  ]" : `  "${k}": ` + JSON.stringify(v)).join(",\n") + "\n}";
const FMT = { i2nl: (j) => JSON.stringify(j, null, 2) + "\n", i2: (j) => JSON.stringify(j, null, 2), i1: (j) => JSON.stringify(j, null, 1), c6nl: (j) => c6(j) + "\n" };
const MAU = [
  { name: "INB-CuaDi-Nhom-1Canh", fmt: "i2nl", sinh: nhom1 },
  { name: "INB-CuaDi-Thep-ChongChay1Canh", fmt: "i1", sinh: thep1 },
  { name: "INB-CuaDi-Thep-ChongChay2Canh", fmt: "c6nl", sinh: thep2 },
  { name: "INB-CuaDi-Nhom-LaSach2Canh", fmt: "i2", sinh: laSach },
  { name: "INB-CuaDi-Nhom-2CanhKinhTren", fmt: "i2nl", sinh: kinhTren },
];

function khacDau(a, b, p = "") {
  if (isDeepStrictEqual(a, b)) return null;
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const r = khacDau(a[k], b[k], `${p}.${k}`); if (r) return r; }
  }
  return `${p || "."}: có ${JSON.stringify(b)?.slice(0, 160)} → sinh ${JSON.stringify(a)?.slice(0, 160)}`;
}
// Cùng JSON nhưng khác byte: chỉ ra phần tử đầu tiên khác thứ tự khoá
function khacByte(t, s) {
  let i = 0; while (i < t.length && t[i] === s[i]) i++;
  return `byte ${i}: có ${JSON.stringify(t.slice(Math.max(0, i - 60), i + 60))} → sinh ${JSON.stringify(s.slice(Math.max(0, i - 60), i + 60))}`;
}

const args = process.argv.slice(2);
const so = args.includes("--so");
const la = args.filter((a) => a.startsWith("-") && a !== "--so");
if (la.length) { console.error(`Tham số lạ: ${la.join(" ")}`); process.exit(2); }
const ten = args.filter((a) => !a.startsWith("-"));
const chon = ten.length ? ten.map((t) => MAU.find((m) => m.name === t) || (console.error(`Không có mẫu: ${t} (có: ${MAU.map((m) => m.name).join(", ")})`), process.exit(2))) : MAU;

let loi = 0;
for (const m of chon) {
  const f = m.sinh(), s = FMT[m.fmt](f), file = path.join(ROOT, "family", "CuaDi", m.name, "family.json");
  const t = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null;
  if (t === s) { console.log(`TRÙNG  ${m.name}`); continue; }
  const k = t === null ? "chưa có file" : khacDau(f, JSON.parse(t)) ?? `cùng JSON, khác byte (${khacByte(t, s)})`;
  if (so) { console.log(`KHÁC   ${m.name}: ${k}`); loi++; continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, s);
  console.log(`GHI    ${path.relative(ROOT, file)} (khác: ${k})`);
}
process.exit(loi ? 1 : 0);
