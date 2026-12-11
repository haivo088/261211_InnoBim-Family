# Mẫu cửa sổ (template `window`): cách viết family

Đọc file này trước khi viết một cửa sổ mới; sau đó chỉ đọc MỘT family cùng kiểu ở bảng mục 3.
Phần giống cửa đi (khung chung, nét `path`, quy tắc và ca thử) xem [mau-cua-di.md](mau-cua-di.md) mục 2, 4, 5; ở đây chỉ ghi chỗ khác.
Nguồn: `viewer/js/family/templates/window.json` (bản cài), `INB-CuaSo-Nhom-2Canh` (bản cài), `INB-CuaSo-Nhom-1Canh`.

## 1. Mẫu window cho sẵn

- Mặt có sẵn, không khai lại: `TimCua` (x = 0), `TimTuong` (y = 0), `Nguong` (z = 0, **đáy lỗ = bậu**, không phải sàn).
- Đặt vào tường, `hostParam: "Tw"`, `flip: true` (Space lật hướng), như door.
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
- Bậu, lanh tô: chưa dựng trong family (thuộc tường / hoàn thiện); ghi "Chưa có" khi bàn giao.

## 3. Theo kiểu cửa sổ

| # | Kiểu | Family mẫu | Khác khung chung |
|---|---|---|---|
| 8 | Mở quay 1 cánh | `CuaSo/INB-CuaSo-Nhom-1Canh` | Bản lề trái, mở ra mặt trước (+Y); nét cánh, cung chép từ `CuaDi/INB-CuaDi-Nhom-1Canh`; `elev` tam giác đỉnh tại `KhuonTrai` giữa cao; cảnh báo `W > 900` |
| – | Mở quay 2 cánh | bản cài `INB-CuaSo-Nhom-2Canh` | Không có khung cánh: đố giữa `DoTrai`/`DoPhai` quanh `TimCua`, 2 tam giác `elev` |
| 9 | Mở hất (đề xuất) | – | Bản lề trên: `elev` tam giác đỉnh tại giữa `KhuonDinh`; mặt bằng cánh hất nghiêng chưa rõ cách vẽ (chỉ nét kính?) |
| 10 | Trượt 2 cánh (đề xuất) | – | Lấy ray, chồng mí từ `CuaDi/INB-CuaDi-Nhom-Truot2Canh`, thêm khuôn dưới; mũi tên mặt bằng dùng `sub: "glass"` |
| 11 | Cố định (đề xuất) | – | Không cánh: kính lắp thẳng vào khuôn; không `elev` |
| 12 | Lá sách (đề xuất) | – | Lá kính/nhôm nghiêng lặp theo chiều cao: cần cách lặp (family lồng hoặc mảng) |

Kiểu đã làm xong thì sửa dòng "đề xuất" thành family mẫu và điều đã kiểm.

## 4. Ca thử riêng cửa sổ

- `plane`: kiểm `KhuonDay = Kb`, `GiuaCao = H / 2` và mặt tay nắm (vd. 800x1400: `TayDuoi` 640, `TayTren` 760).
- `size` tay nắm: `[Bc / 3, Ln, Tn]`.
- Bool `CungMo` mặc định false: ca mặc định có `hide: ["CanhMo", "CungMo"]`, thêm ca bật `true` có `show`.
- Vẽ ảnh, kiểm, đóng gói một lệnh: `node scripts/lam-family.mjs family/CuaSo/<Ten>/family.json`.
