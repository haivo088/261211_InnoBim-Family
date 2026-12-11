# Mẫu cửa sổ (template `window`): cách viết family

Đọc file này trước khi viết một cửa sổ mới; sau đó chỉ đọc MỘT family cùng kiểu ở bảng mục 3.
Phần giống cửa đi (khung chung, nét `path`, quy tắc và ca thử, cách viết LOD 350) xem [mau-cua-di.md](mau-cua-di.md) mục 2, 4, 5, 6; ở đây chỉ ghi chỗ khác.
Quy ước chung: [quy-uoc-family.md](quy-uoc-family.md). Nguồn: `viewer/js/family/templates/window.json` (bản cài), `INB-CuaSo-Nhom-2Canh` (bản cài) và 5 family đã làm (bảng mục 3).

## 1. Mẫu window cho sẵn

- Mặt có sẵn, không khai lại: `TimCua` (x = 0), `TimTuong` (y = 0), `Nguong` (z = 0, **đáy lỗ = bậu**, không phải sàn).
- Đặt vào tường, `hostParam: "Tw"`, `flip: true` (Space lật hướng), như door.
- Hướng: +Y là mặt trước = phía cánh mở ra = **phía ngoài nhà** (cửa sổ mở quay, mở hất mở ra ngoài); mặt đứng: +X bên phải hình.
- Tham số có sẵn (không khai): `sill` Cao độ đáy lỗ (instance, mặc định 900, tính từ chân tường), `hostOffset`, `facing`, `mark`, `typeMark`, `desc`.
- `lines[].sub` chỉ có `glass` (mặt bằng) và `elev` (view `front`). Không có `leaf`, `swing`: cánh mở, cung mở, mũi tên trên mặt bằng
  đều dùng `sub: "glass"` (sub khác bị chặn, mã NK03).
- Mặt bằng xem-truoc cắt ở +1200 tính từ `Nguong` (đáy lỗ), nên cửa sổ thấp hơn 1200 không bị cắt trong ảnh xem trước.

## 2. Khung chung cửa sổ (khác cửa đi)

- Khuôn 4 cạnh: thêm khối `KhuonDuoi` và mặt `KhuonDay` (`Nguong → KhuonDay = Kb`); đố cánh dựng từ `KhuonDay`, không từ `Nguong`.
- Cánh khung nhôm: 4 đố bằng nhau `Bc` (không có `Bd`); rule chiều cao `H > 2 * Kb + 2 * Bc + 200 mm`.
- Khối khuôn và cánh HIỆN trên mặt bằng (phần bị cắt); khối kính `show: {plan: false}`, thay bằng nét `glass` dọc `TimTuong` từ `KhuonTrai` tới `KhuonPhai`.
- Cánh mở 90° + cung mở trên mặt bằng: bool `CungMo`, mặc định **false** (bản vẽ cửa sổ thường không vẽ vùng quét).
- Tay nắm: tham số `Ln` (dài), `Tn` (nhô), group "Phụ kiện", vật liệu `MatPhuKien`; đặt mặt sau cánh (phía ngược hướng mở), giữa cao lỗ
  (mặt `GiuaCao`: `eq [Nguong, GiuaCao, Dinh]`), rộng 1/3 đố bằng `eq [DoPhai, TayTrai, TayPhai, KhuonPhai]` (eq 4 mặt chạy được).
- Bậu, lanh tô, điểm neo: 5 family đã làm chưa có (ghi "Chưa có" khi bàn giao); cách dựng ở mục 5.

## 3. Theo kiểu cửa sổ

| # | Kiểu | Family mẫu | Khác khung chung |
|---|---|---|---|
| 8 | Mở quay 1 cánh | `CuaSo/INB-CuaSo-Nhom-1Canh` | Bản lề trái, mở ra mặt trước (+Y); nét cánh, cung chép từ `CuaDi/INB-CuaDi-Nhom-1Canh`; `elev` tam giác đỉnh tại `KhuonTrai` giữa cao; cảnh báo `W > 900` |
| – | Mở quay 2 cánh | bản cài `INB-CuaSo-Nhom-2Canh` | Không có khung cánh: đố giữa `DoTrai`/`DoPhai` quanh `TimCua`, 2 tam giác `elev` |
| 9 | Mở hất | `CuaSo/INB-CuaSo-Nhom-MoHat` | Bản lề trên: `elev` tam giác đỉnh `[TimCua, KhuonDinh]`; tay nắm nằm ngang giữa đố dưới (`eq [KhuonDay, TayDuoi, TayTren, DoDuoi]`, `eq [TayTrai, TimCua, TayPhai]`); mặt bằng: nét kính + chữ nhật `CanhMo` từ `CanhTruoc` ra `Dm` (bool `CungMo`, không dùng sin); cảnh báo `H > 900` |
| 10 | Trượt 2 cánh | `CuaSo/INB-CuaSo-Nhom-Truot2Canh` | **Sinh bằng `scripts/sinh-truot.mjs`** (cùng bộ cánh với cửa đi trượt 2 cánh; sửa script, không sửa family.json tay): chân cánh `KhuonDay = Kb` thay ray `Hr`, đố dưới `Bc` (không `Bd`); kính ẩn mặt bằng, nét `glass` giữa kính mỗi cánh; mũi tên mặt bằng `sub: "glass"`; thêm rule `H`, `Tk < Td`; cảnh báo `Bw > 1200` |
| 11 | Cố định | `CuaSo/INB-CuaSo-Nhom-CoDinh` | Không cánh, không tay nắm, không bool: khối `Kinh` từ `KhuonTrai`/`KhuonDay` tới `KhuonPhai`/`KhuonDinh`, dày `Tk` quanh `TimTuong`; chỉ nét `glass`, không `elev`; rule `W, H > 2 * Kb + 200 mm`, `Tk < Kd`; cảnh báo `W > 2000`, `H > 2400` |
| 12 | Lá sách cố định | `CuaSo/INB-CuaSo-Nhom-LaSach` | Không cánh, không `elev`. Lá là thư viện con (`generic`, nhúng trong `libs`) lồng 1 dòng `nested` có `array {n: SoLa, axis: z, step: Sl}`; `SoLa = rounddown((H - 2 Kb - Dz - Dl) / Sl) + 1`, lá dưới cách `KhuonDay` `Zl` để dãy lá nằm giữa. Lá nghiêng: biên dạng hình bình hành (đỉnh dời `d`, `Dy = Bl cos Gn`, `Dz = Bl sin Gn`), mép trước thấp. **Khoá `L` trong `nested.params` là chiều dài dựng sẵn của con: đừng đặt tham số con tên `L`** (bị bỏ qua, không báo). Ca thử phần tử lồng: `La.<k>.La` |

Kiểu đã làm xong thì sửa dòng "đề xuất" thành family mẫu và điều đã kiểm. Cả 5 family trên mới ở mức khung chung, chưa có phần LOD 350 (mục 5).

## 4. Ca thử riêng cửa sổ

- `plane`: kiểm `KhuonDay = Kb`, `GiuaCao = H / 2` và mặt tay nắm (vd. 800x1400: `TayDuoi` 640, `TayTren` 760).
- `size` tay nắm: `[Bc / 3, Ln, Tn]`.
- Bool `CungMo` mặc định false: ca mặc định có `hide: ["CanhMo", "CungMo"]`, thêm ca bật `true` có `show`.
- Phần LOD 350: ca thử thêm ở mục 5.3.
- Vẽ ảnh, kiểm, đóng gói một lệnh: `node scripts/lam-family.mjs family/CuaSo/<Ten>/family.json`.

## 5. Cửa sổ LOD 350: bộ phận, tiếp giáp, lắp dựng

Mục đích như cửa đi ([mau-cua-di.md mục 6](mau-cua-di.md)): bộ môn khác (kết cấu, tường, hoàn thiện, mặt ngoài) đọc được lỗ chờ, bậu, lanh tô, điểm neo
mà không phải đoán. **Toàn bộ mục này là đề xuất, chờ duyệt**; số trong ngoặc là mặc định đề xuất. Chưa family cửa sổ nào có phần này;
đề xuất làm thử trên `CuaSo/INB-CuaSo-Nhom-1Canh` (cùng kiểu với cửa đi mẫu `CuaDi/INB-CuaDi-Nhom-1Canh`), kiểm xong mới chép sang kiểu khác.
**Tham số sửa được** như cửa đi: kích thước chính (`W`, `H`, khuôn, cánh, kính) + `Tw`, `Ek` + bool + vật liệu/text,
và nhóm "Tiếp giáp" của lanh tô, bổ trụ, nêm (`Hlt`, `Glt`, `Bt`, `Nc`, `Nd`): type, `default` + `min`/`max`, không `formula` (cách viết và khoảng giá trị: mau-cua-di mục 6).
Khe `Kl`, bậu, lưới là **hằng số** (`"formula": "10 mm"`). Khoá trùng cửa đi (`Kl`, `Ek`, `LanhTo`, `Hlt`, `Glt`, `BoTru`, `Bt`, `NemChen`, `Nc`, `Nd`, `MatLanhTo`, `MatNem`) dùng đúng nghĩa ở mau-cua-di mục 6.2.

### 5.0 Danh mục bộ phận và căn cứ (tra 2026-12-11)

Căn cứ:
- **BIMForum LOD Spec 2024 Part I** ([PDF](https://bimforum.org/wp-content/uploads/2024/11/LOD-Spec-2024-Part-I-official-English.pdf), trang 60–62, 80):
  B2020.10 Exterior Operating Windows: "Includes: Window screens and storm windows"; mức 300: "Specific type and size", "Direction of opening";
  mức 350: "Attachment elements of window to structure"; mức 400: "Detailed frame extrusion profiles", "Fasteners".
  B2020.20 cửa cố định, B2020.50 cửa chức năng đặc biệt: "See B2020.10". C1020.10 cửa sổ trong nhà: như B2020.10 (mức 300 thêm "Type and size of glazing and framing").
  C1020.90 phụ kiện cửa sổ trong nhà: "Frames, sills, operating hardware, glazing". Bậu, lanh tô ngoài thuộc B2010.90 "Exterior Wall Opening Supplementary Components" (theo ghi chú chung: thường không dựng).
  Khác cửa đi: BIMForum **không** ghi phụ kiện ("hardware") ở mức 350 cho cửa sổ → phụ kiện không bắt buộc, chỉ giữ tay nắm đã có.
- **QCVN 04:2021/BXD** (nhà chung cư; trích theo [qlda.gxd.vn](https://qlda.gxd.vn/van-ban/nha-o/thong-tu-03-2021-TT-BXD.html), chưa đối chiếu bản gốc):
  2.2.11 "Cửa sổ chỉ được làm cửa trượt hoặc cửa lật có cữ an toàn khi mở"; căn hộ không có ban công, lô gia: ít nhất một cửa sổ tường ngoài có
  "lỗ cửa thông thủy không nhỏ hơn (600x600) mm phục vụ cứu nạn, cứu hộ". 2.2.12: chiều cao thông thủy "tính từ sàn đến mặt dưới lỗ cửa/bậu cửa sổ"
  trong nhà chung cư, nhà chung cư hỗn hợp "không được nhỏ hơn 1,4 m"; vị trí khác theo QCXDVN 05:2008/BXD.
- **QCXDVN 05:2008/BXD**: chưa đọc → chưa có số cho bậu thấp ngoài nhà chung cư.
- Điểm neo: bước 700 lấy theo cửa đi (giá trị công ty, chưa có căn cứ tiêu chuẩn; TCVN 9366-2:2012 chưa đọc).
- [tieu-chi-lod350.md](tieu-chi-lod350.md): mục 2 (tiêu chí chung), mục 3 dòng "Cửa đi / cửa sổ".

**A. Bản thân cửa sổ**

| # | Bộ phận | Dựng bằng | Căn cứ | Mục |
|---|---|---|---|---|
| 1 | Khuôn 4 cạnh (hộp `Kb × Kd`, không biên dạng nhôm chi tiết) | Khối | BIMForum 300 "type and size"; 400 mới có "frame extrusion profiles" | 2 |
| 2 | Cánh, đố cánh, kính đúng kích thước, bề dày | Khối | BIMForum C1020.10 300 "glazing and framing" | 2, 3 |
| 3 | Chiều mở (ký hiệu mặt đứng, mặt bằng), vùng quét cánh | Nét 2D, bool `CungMo` | BIMForum 300 "Direction of opening"; tieu-chi mục 2 dòng 4 | 2, 3 |
| 4 | Tay nắm (đã có) | Khối bao | Thói quen hiện có; BIMForum không bắt buộc ở 350 | 2 |
| 5 | Lưới chống côn trùng | Khối mỏng, bool | BIMForum B2020.10 "Window screens" | 5.2 |
| 6 | Cữ an toàn (giới hạn độ mở cánh mở hất) | Không dựng; `Dm` = độ mở tối đa; bool thông tin `CuAnToan` | QCVN 04:2021 2.2.11 | 5.2 |
| 7 | Lỗ thông thủy cứu nạn 600 × 600 | Tham số công thức + rule | QCVN 04:2021 2.2.11 | 5.2 |

**B. Tiếp giáp tường**

| # | Bộ phận | Dựng bằng | Căn cứ | Mục |
|---|---|---|---|---|
| 8 | Lỗ chờ tường đúng kích thước thật (`W + 2 * Kl` × `H + 2 * Kl`) | Khối rỗng cắt tường | BIMForum tường 350 "rough opening dimensions" (mau-cua-di 6.0) | 5.1 |
| 9 | Điểm neo khuôn vào tường (nêm / bát neo) 4 cạnh | Khối bao, bool | **BIMForum B2020.10 350 "Attachment elements of window to structure"** | 5.2 |
| 10 | Vị trí khuôn trong bề dày tường | Mặt tham chiếu `KhuonTruoc`, tham số `Ek` | tieu-chi mục 3 | 5.1 |
| 11 | Bậu ngoài (nhô khỏi mặt tường ngoài), bậu trong | Khối + rỗng, bool | BIMForum C1020.90 "sills"; tieu-chi mục 3 "bậu" | 5.2 |
| 12 | Lanh tô, bổ trụ | Khối + rỗng, bool | Như cửa đi (mau-cua-di 6.0 #13, #14) | 5.2 |
| 13 | Cao độ bậu so sàn (≥ 1400 trong chung cư) | Tham số có sẵn `sill` + rule | QCVN 04:2021 2.2.12 | 5.2 |

**C. Chỉ là thông tin (tham số text/bool, không dựng hình)**

| # | Thông tin | Khoá đề xuất | Căn cứ |
|---|---|---|---|
| 14 | Dùng trong nhà chung cư | `ChungCu` instance bool | QCVN 04:2021 2.2.11, 2.2.12 |
| 15 | Vật liệu, cấu tạo (hệ nhôm, kính hộp/dán, gioăng, keo) | `Mat...`, `CauTao`, `Gioang` text | tieu-chi mục 2 dòng 6, 10 |
| 16 | Mã phân loại: cửa sổ ngoài mở được B2020.10 / OmniClass 21-02 20 20 10 / Uniclass Ss_25_30_95_26; cố định B2020.20; trong nhà C1020.10 / 21-03 10 20 10 / Ss_25_30_95_41 | `MaPhanLoai` text | Mã in ở đầu mục BIMForum 2024; tieu-chi mục 2 dòng 11 |
| 17 | Hãng / model / hệ nhôm | `HangSX`, `TieuChuan` text | tieu-chi mục 2 dòng 13 |

**Không dựng (LOD 400):** biên dạng nhôm chi tiết, vít, vít nở, bát neo chi tiết, keo, gioăng, foam/vữa chèn khe, tấm chống thấm (flashing),
độ dốc và rãnh nhỏ giọt của bậu ngoài (bậu dựng phẳng), ray và khung lưới chống côn trùng.

### 5.1 Mốc và chuỗi kích thước

- `W`, `H` là **phủ bì khuôn** (như cửa đi 6.1). `Nguong` (z = 0) = **đáy khuôn**; `sill` khi đó là cao độ đáy khuôn so chân tường.
  Family cũ không có khe lắp (`Kl` = 0) nên phủ bì khuôn = lỗ tường: vẫn đúng.
- Khác cửa đi: lỗ chờ có khe lắp **cả phía dưới** (khuôn 4 cạnh): khối khoét `LoTrai`→`LoPhai` × `LoDay`→`LoDinh`, cỡ `W + 2 * Kl` × `H + 2 * Kl`.
- Theo X: như cửa đi: `TruTrai` ─Bt─ `LoTrai` ─Kl─ `Trai` ─Kb─ `KhuonTrai` … `KhuonPhai` ─Kb─ `Phai` ─Kl─ `LoPhai` ─Bt─ `TruPhai`; `LtTrai = LoTrai - Glt`, `LtPhai = LoPhai + Glt`.
- Theo Z: `BauDay` ─Dbn─ `LoDay` ─Kl─ `Nguong` ─Kb─ `KhuonDay` … `KhuonDinh` ─Kb─ `Dinh` (= `H`) ─Kl─ `LoDinh` ─Hlt─ `LtDinh`.
- Theo Y: `MatTuongSau` / `MatTuongTruoc` cách nhau `Tw`, `eq [MatTuongSau, TimTuong, MatTuongTruoc]`; `MatTuongTruoc` = mặt tường ngoài.
  Khuôn: `KhuonTruoc` lùi `Ek` từ `MatTuongTruoc` (instance), thay cho `eq [KhuonSau, TimTuong, KhuonTruoc]` của family cũ.
  **Chờ duyệt** mặc định `Ek`: 0 (phẳng mặt tường ngoài, như cửa đi) hay `(Tw - Kd) / 2` của tường 220 (= 75, khuôn giữa tường như family cũ).
- Bậu ngoài: `MatTuongTruoc` ─Nbn─ `BauNgoai`; bậu trong: `BauTrong` ─Nbt─ `MatTuongSau`.

### 5.2 Bộ phận

Tiếp giáp tường (khoá trùng cửa đi: tham số, quy tắc như mau-cua-di 6.2, chỉ ghi chỗ khác):

| Bộ phận | Tham số (mặc định) | Khối, nét | Quy tắc |
|---|---|---|---|
| Khe lắp dựng | `Kl` hằng số (10) | Không khối; lỗ chờ `Lo*` rộng hơn khuôn `Kl` mỗi bên, **trên và dưới** | — |
| Vị trí khuôn | `Ek` instance (chờ duyệt, 5.1; 0–1000) | Mặt `KhuonTruoc` | error `Ek + Kd <= Tw` |
| Bậu ngoài | `BauNgoai` instance bool (true); `Dbn` dày (30), `Nbn` nhô khỏi mặt tường ngoài (40), `Gb` tai bậu mỗi bên lỗ (30): hằng số; `MatBau` "Đá granite" | Khối `LoTrai - Gb`→`LoPhai + Gb` × `BauDay`→`LoDay` × `KhuonTruoc`→`MatTuongTruoc + Nbn`; khối rỗng phần nằm trong tường `cuts: host`; cả hai `when: BauNgoai`. Dựng phẳng (độ dốc, rãnh nhỏ giọt: LOD 400) | — (hằng số) |
| Bậu trong | `BauTrong` instance bool (false); `Dbt` dày (20), `Nbt` nhô khỏi mặt tường trong (20): hằng số; dùng `MatBau` | Khối như bậu ngoài, Y `MatTuongSau - Nbt`→`KhuonSau`, đáy `LoDay - Dbt`; rỗng + `when: BauTrong` | — |
| Lanh tô | Như cửa đi (`LanhTo` true, `Hlt` 150, `Glt` 200) | Như cửa đi, từ `LoDinh` | Như cửa đi |
| Bổ trụ | Như cửa đi (`BoTru` false, `Bt` 200) | 2 khối `LoDay`→`LoDinh` (không từ `Nguong`) + rỗng | Như cửa đi |
| Điểm neo (nêm chèn) | `NemChen` instance bool (true); `Nc` cách góc khuôn (150; 100–400), `Nd` dài nêm (100; 50–200): sửa được. Số nêm mỗi cạnh theo chiều dài, công thức: `Nn = rounddown((W - 2 * Nc - Nd) / 700 mm) + 2` (cạnh ngang), `Nh` tương tự theo `H` (cạnh đứng) | Khác cửa đi (số nêm cố định 4 + 2): cửa sổ dài ngắn khác nhau nhiều → nêm là **thư viện con lồng có `array`** (cách làm như lá của `INB-CuaSo-Nhom-LaSach`), 4 dòng `nested` (dưới, trên: `axis: x`; trái, phải: `axis: z`), bước `(W - 2 * Nc - Nd) / (Nn - 1)`; nêm dày `Kl`, sâu `Kd`, `when: NemChen` | Bước ≤ 700 luôn đúng theo công thức → không cần rule. **Chờ kiểm**: `array` nhận `n` là công thức và bước là biểu thức |

Phụ kiện, an toàn sử dụng:

| Bộ phận | Tham số (mặc định) | Khối | Quy tắc |
|---|---|---|---|
| Tay nắm | Có sẵn `Ln`, `Tn` | Như mục 2 | — |
| Lưới chống côn trùng | `LuoiChong` instance bool (false); `Tl` dày (10) hằng số; `MatLuoi` | 1 khối mỏng phủ lòng khuôn `KhuonTrai`→`KhuonPhai` × `KhuonDay`→`KhuonDinh`, áp mặt `KhuonSau` (phía trong nhà, cánh mở ra ngoài); `show: {plan: false}`; `when: LuoiChong`. Cửa trượt: đặt trong khuôn phía sau cánh sau (kiểm lại `Kd` đủ chỗ) | Cửa cố định, lá sách: không có |
| Cữ an toàn | `CuAnToan` type bool (thông tin); mở hất: `Dm` hiểu là độ mở tối đa theo cữ | Không dựng | warn `or(not(ChungCu), CuAnToan)` (mở hất). Mở quay: warn `not(ChungCu)` (QCVN 04 2.2.11 chỉ cho cửa trượt / cửa lật). **Chờ duyệt**: mở hất có tính là "cửa lật" không |
| Lỗ cứu nạn | `CuuNan` instance bool (false); `Btt`, `Htt` công thức = lòng thông thủy khi mở (mở quay: `W - 2 * Kb - Td` × `H - 2 * Kb`; trượt: `Bw - Ch - Kb` × `H - 2 * Kb`, kiểm lại theo family) | — | warn `or(not(CuuNan), and(Btt >= 600 mm, Htt >= 600 mm))`. Cố định, lá sách: warn `not(CuuNan)` |
| Cao bậu chung cư | `ChungCu` instance bool (false); dùng `sill` có sẵn | — | warn `or(not(ChungCu), sill >= 1400 mm)`. **Chờ kiểm**: rule đọc được `sill` chưa (chưa script/family nào dùng); `sill` tính từ chân tường, không phải sàn hoàn thiện → cộng chiều dày lớp hoàn thiện sàn khi kiểm |

Ghi chú:
- Điểm neo là **bộ phận LOD 350 bắt buộc** của cửa sổ theo BIMForum (khác cửa đi, nơi nó chỉ là "Connections and interfaces"). Vít nở, bát neo chi tiết không dựng.
- Bậu, lanh tô, bổ trụ thuộc tường nhưng dựng trong family để đi theo lỗ; bật tắt được (tắt khi tường bê tông, mặt ngoài kính, hoặc hoàn thiện vẽ riêng).
- Mặt bằng: bậu, nêm, bổ trụ hiện bằng khối khi bị cắt; cửa sổ thấp hơn 1200 so `Nguong` không bị cắt trong xem-truoc (mục 1).
- Lan can bảo vệ khi bậu thấp: không dựng trong cửa sổ (family lan can riêng); chỉ có rule cao bậu.

### 5.3 Ca thử thêm (`thu.json`)

- Mặc định: `plane` `LoTrai` = `-W/2 - Kl`, `LoDay` = `-Kl`, `LoDinh` = `H + Kl`, `KhuonTruoc` theo `Ek`; `size` khối khoét `[W + 2*Kl, H + 2*Kl, Tv]`,
  bậu ngoài `[W + 2*Kl + 2*Gb, Ek + Nbn, Dbn]` (đổi trục theo cách `size` báo), lanh tô, 1 nêm `[Kl, Nd, Kd]`; `value` `Nn`, `Nh`, `Btt`, `Htt`.
- Số nêm: thêm một type rộng (vd. W 2000) để `Nn` đổi; kiểm số phần tử lồng `Neo<k>`.
- Mỗi bool (`BauNgoai`, `BauTrong`, `LanhTo`, `BoTru`, `NemChen`, `LuoiChong`) một ca bật và một ca tắt (`show`/`hide` khối thật và khối rỗng).
- Mỗi rule ở 5.2 một ca: `ChungCu` + `sill` 900 → warn; `CuuNan` + W nhỏ → warn; error `Ek + Kd <= Tw` → `ok: false`.
