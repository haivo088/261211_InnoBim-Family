# Quy ước family InnoBIM (.ifa)

Định dạng tìm hiểu từ bản cài InnoBIM (khảo sát 2026-12-11). InnoBIM là phần mềm riêng, không phải Revit.
Mục đánh dấu **[cần chốt]** là đề xuất, chưa duyệt. Tiêu chí chất lượng: [tieu-chi-lod350.md](tieu-chi-lod350.md).

## 1. Nơi để file

| Đường dẫn | Nội dung |
|---|---|
| `family\<Nhom>\<Ten>\family.json` (trong dự án này) | Family mới do AI viết |
| `family\<Nhom>\<Ten>\thu.json` | Ca thử hành vi (rules, bật tắt, kích thước); định dạng ở đầu `scripts/thu-family.mjs` |
| `%LOCALAPPDATA%\InnoBIM\current\INB\Libraries\<Nhom>\*.ifa` | 44 family mẫu đi kèm bản cài |
| `dist\<Nhom>\<Ten>.ifa` (trong dự án này) | .ifa đã đóng gói (`dong-goi-ifa.mjs`), cùng bố cục `Libraries\<Nhom>\`: thư viện của công ty |
| `C:\ProgramData\InnoPro\INB\Libraries\<Nhom>\` | Thư viện hệ thống: InnoBIM chép từ bản cài, ghi danh sách ở `INB\.innobim-system.json`, coi là chỉ đọc. Không chép family của mình vào đây |
| `%LOCALAPPDATA%\InnoBIM\current\viewer\js\family\templates\*.json` | 16 mẫu family (template) |
| `%LOCALAPPDATA%\InnoBIM\current\viewer\js\family\*.js` | Bộ dựng family (JS, chạy được trong Node) |

## 2. Cấu trúc file

`.ifa` = file ZIP gồm `family.json` (bắt buộc), `preview.png` (không bắt buộc), `assets/`.

`family.json` (`"format": "innofamily/3"`; dùng mặt xiên, blend, revolve, sweep thì ghi /4 hoặc /5):

| Mục | Ý nghĩa | Tương đương Revit |
|---|---|---|
| `template.id` | Mẫu: door, window, opening, wall, floor, ceiling, roof, column, beam, footing, stripfooting, pile, stair, railing, curtainwall, generic | Family template |
| `params` | Tham số: `key`, `name`, `kind` (family), `by` (type/instance), `data` (length, angle, number, integer, bool, text, material), `group`, `default`, `min`, `max`, `formula`, `when`, `tip` | Family parameters |
| `planes` | Mặt tham chiếu: `id`, `axis` (x/y/z), `ref` (strong/weak) | Reference planes |
| `dims` | Kích thước gắn tham số (`from`, `to`, `value`) hoặc chia đều (`eq`) | Dimension + label, EQ |
| `rules` | Điều kiện (`must`, `level` error/warn, `msg`) | (Revit không có sẵn) |
| `solids` | Khối đặc/rỗng: `shape` extrude, blend, revolve, sweep, sweptblend; đỉnh biên dạng = giao 2 mặt tham chiếu; `cuts: "host"` để khoét chủ; `when` điều kiện hiện; `show.plan: false` không vẽ trên mặt bằng (cánh cửa đóng); `show.lod` mức chi tiết | Solid/void forms, Visibility |
| `lines` | Nét ký hiệu trên `plan`/`front`; `sub` theo `symbols` của mẫu (cửa: leaf, swing, elev); `when` điều kiện hiện; `lod` mức chi tiết | Symbolic lines |
| `types` | Bảng type: `cols`, `rows`, `default` | Type catalog |

Mặt có sẵn trong mẫu (vd. mẫu door có `TimCua`, `TimTuong`, `Nguong`) dùng được mà không cần khai lại.

Mã lỗi của bộ dựng: TV tệp, TS tham số, CT công thức, MP mặt tham chiếu, KT kích thước, QT quy tắc,
BD biên dạng, KH khối, LO bảng loại, MA yêu cầu của mẫu, NK nét ký hiệu.

Cửa đi: xem [mau-cua-di.md](mau-cua-di.md). Ví dụ tham khảo: `INB-CuaDi-Go-1Canh.ifa` (10 tham số, 12 mặt, 12 kích thước, 2 quy tắc, 4 khối đặc + 1 khối khoét, 3 nét ký hiệu, 4 type).

## 3. Nhóm và mẫu

| Nhóm | Thư mục | Mẫu (template) | Ví dụ |
|---|---|---|---|
| Cửa đi | `CuaDi` | door | 1 cánh, 2 cánh, cửa trượt, cửa kính |
| Cửa sổ | `CuaSo` | window | mở quay, mở hất, trượt, cố định |
| Lỗ mở | `LoMo` | opening | lỗ tròn, lỗ kỹ thuật |
| Lan can | `LanCan` | railing | kính, song thép, lưới |
| Cầu thang | `CauThang` | stair | bản liền, bậc gạch |
| Tường, sàn, trần, mái | `Tuong`, `San`, `Tran`, `Mai` | wall, floor, ceiling, roof | các lớp cấu tạo |
| Vách kính | `VachKinh` | curtainwall | khung nhôm, kính cường lực |
| Đồ đạc, thiết bị | **[cần chốt]** `MoHinh` (như bản cài) hay theo HangMuc (`NoiThat`, `ThietBiVeSinh`...) | generic | bàn, ghế, thiết bị vệ sinh |

## 4. Đặt tên

- Family: `INB-<Nhóm>-<Vật liệu>-<Biến thể>`, không dấu (tiền tố `INB` đã chốt). Vd. `INB-CuaDi-Go-1Canh`.
- Tên thư mục chứa `family.json` = tên family.
- Type: `<Rộng>x<Cao>` (mm), vd. `900x2100`.
- Khoá tham số (`key`): ngắn, không dấu (`W`, `H`, `Kb`); tên hiển thị (`name`) tiếng Việt có dấu.

## 5. Tham số

Tham số dùng chung (mã, tên, kiểu, nhóm): [INB-SharedParameter.json](../../INB-SharedParameter.json).
Tham số có trong file này thì dùng đúng `code` làm `key` và đúng `name`.

Tối thiểu mỗi family:

| Khoá | by, data | Ghi chú |
|---|---|---|
| W, H | type, length | mm, có `min`, `max` |
| Mat... | type, material | mỗi phần một vật liệu |
| Code | type, text | mã cấu kiện / vật tư (nếu cần) |

### 5.1 Bộ tham số cửa đi, cửa sổ (theo `INB-CuaDi-Go-1Canh`, `INB-CuaDi-Nhom-1Canh`)

Dùng đúng khoá dưới đây để các family cửa thống nhất. Số trong ngoặc là mặc định của cửa nhôm 1 cánh (đề xuất, chờ duyệt).

| Khoá | Tên | by | Ghi chú |
|---|---|---|---|
| W, H | Bề rộng lỗ, Chiều cao lỗ | type | kích thước lỗ tường; cửa đi có khe lắp `Kl` ([mau-cua-di.md mục 6.1](mau-cua-di.md)): phủ bì khuôn, lỗ = `W + 2 * Kl` × `H + Kl` |
| Kb, Kd | Bản khuôn, Bề dày khuôn | type | (50, 70) |
| Td | Bề dày cánh | type | (55) |
| Bc, Bd | Bản đố cánh, Bản đố dưới cánh | type | cánh khung + kính (100, 150) |
| Tk | Bề dày kính | type | (8) |
| Tw | Bề dày tường chủ | instance | `hostParam` của mẫu door, lấy theo tường |
| Lv | Lề khối khoét | type | cửa nhôm 20 mm; cửa gỗ, thép có nẹp che 10 mm (theo mẫu door) |
| Tv | Bề dày khối khoét | instance | công thức `Tw + 2 * Lv` |
| CungMo | Hiện cung mở cánh | instance, bool | `when` của nét cung mở (vùng quét cánh, LOD 350 mục 4) |
| MatKhung / MatKhuon, MatCanh, MatKinh | Vật liệu ... | type, material | mỗi bộ phận một vật liệu |
| HangSX | Hãng / hệ nhôm | type, text | mặc định "Chung" |

Mặt tham chiếu đặt tên theo bộ phận + vị trí: `KhuonTrai`, `DoTren`, `KinhSau`, `KhoetTruoc`...

## 6. Mức chi tiết hiển thị **[cần chốt]**

Coarse: nét ký hiệu 2D · Medium: khối đơn giản · Fine: khung, nẹp, tay nắm.

Bộ dựng có sẵn trường (đọc trong `family-core.js`, 2026-12-11):
- `lod` của nét, `show.lod` của khối: danh sách trong `coarse`, `medium`, `fine`. Ghi chú trong code: khung nhìn chưa có Mức chi tiết,
  bản hiện tại vẽ mọi nét. Chưa thử trong InnoBIM.
- Bật tắt theo tham số: tham số `bool` + `when` trên khối, nét. Đã thử bằng bộ dựng (`CungMo` = false ẩn cung mở); chưa thử trong InnoBIM.

Xem [tieu-chi-lod350.md §4](tieu-chi-lod350.md).

## 7. Tiêu chí đạt

- `node scripts/kiem-ifa.mjs` ĐẠT với mọi type (thêm `--lod350` theo [tieu-chi-lod350.md](tieu-chi-lod350.md)).
- Có `desc`, có `rules` chặn bộ giá trị vô lý.
- Qua "Thử co giãn" của InnoBIM (kéo từng tham số chiều dài từ 0,5 tới 1,5 lần giá trị type): rule mức error mà type mặc định chạm được trong khoảng đó
  thì bị báo "chỗ cần xem". Kích thước phụ thuộc nhau (vd. khuôn chứa 2 cánh) thì viết thành công thức, không viết rule (mẫu: `Kd = 2 * Td + Kt + 2 * Kg` ở cửa trượt).
- Có `thu.json`: mỗi rule một ca bị chặn/cảnh báo, mỗi tham số bool một ca bật tắt, ít nhất một ca kiểm kích thước khối chính.
- Tên đúng mục 4; có `preview.png` (tạo bằng `node scripts/xem-truoc.mjs`, máy kiểm LD18).
