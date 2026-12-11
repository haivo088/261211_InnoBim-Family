# Quy ước family InnoBIM (.ifa)

Định dạng tìm hiểu từ bản cài InnoBIM (khảo sát 2026-12-11). InnoBIM là phần mềm riêng, không phải Revit.
Mục đánh dấu **[cần chốt]** là đề xuất, chưa duyệt. Tiêu chí chất lượng: [tieu-chi-lod350.md](tieu-chi-lod350.md).

## 1. Nơi để file

| Đường dẫn | Nội dung |
|---|---|
| `family\<Nhom>\<Ten>\family.json` (trong dự án này) | Family mới do AI viết |
| `family\<Nhom>\<Ten>\thu.json` | Ca thử hành vi (rules, bật tắt, kích thước); định dạng ở đầu `scripts/thu-family.mjs` |
| `%LOCALAPPDATA%\InnoBIM\current\INB\Libraries\<Nhom>\*.ifa` | 44 family mẫu đi kèm bản cài |
| `C:\ProgramData\InnoPro\INB\Libraries\<Nhom>\` | Thư viện dùng chung (cùng nhóm thư mục) |
| `%LOCALAPPDATA%\InnoBIM\current\viewer\js\family\templates\*.json` | 16 mẫu family (template) |
| `%LOCALAPPDATA%\InnoBIM\current\viewer\js\family\*.js` | Bộ dựng family (JS, chạy được trong Node) |

## 2. Cấu trúc file

`.ifa` = file ZIP gồm `family.json` (bắt buộc), `preview.png` (không bắt buộc), `assets/`.

`family.json` (`"format": "innofamily/3"`; dùng mặt xiên, blend, revolve, sweep thì ghi /4 hoặc /5):

| Mục | Ý nghĩa | Tương đương Revit |
|---|---|---|
| `template.id` | Mẫu: door, window, opening, wall, floor, ceiling, roof, column, beam, footing, stripfooting, pile, stair, railing, curtainwall, generic | Family template |
| `params` | Tham số: `key`, `name`, `by` (type/instance), `data` (length, angle, number, integer, bool, text, material), `default`, `min`, `max`, `formula`, `when` | Family parameters |
| `planes` | Mặt tham chiếu: `id`, `axis` (x/y/z), `ref` (strong/weak) | Reference planes |
| `dims` | Kích thước gắn tham số (`from`, `to`, `value`) hoặc chia đều (`eq`) | Dimension + label, EQ |
| `rules` | Điều kiện (`must`, `level` error/warn, `msg`) | (Revit không có sẵn) |
| `solids` | Khối đặc/rỗng: `shape` extrude, blend, revolve, sweep, sweptblend; đỉnh biên dạng = giao 2 mặt tham chiếu; `cuts: "host"` để khoét chủ | Solid/void forms |
| `lines` | Nét ký hiệu trên `plan`/`front` | Symbolic lines |
| `types` | Bảng type: `cols`, `rows`, `default` | Type catalog |

Mặt có sẵn trong mẫu (vd. mẫu door có `TimCua`, `TimTuong`, `Nguong`) dùng được mà không cần khai lại.

Mã lỗi của bộ dựng: TV tệp, TS tham số, CT công thức, MP mặt tham chiếu, KT kích thước, QT quy tắc,
BD biên dạng, KH khối, LO bảng loại, MA yêu cầu của mẫu, NK nét ký hiệu.

Ví dụ tham khảo: `INB-CuaDi-Go-1Canh.ifa` (10 tham số, 12 mặt, 12 kích thước, 2 quy tắc, 4 khối đặc + 1 khối khoét, 3 nét ký hiệu, 4 type).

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

## 6. Mức chi tiết hiển thị **[cần chốt]**

Coarse: nét ký hiệu 2D · Medium: khối đơn giản · Fine: khung, nẹp, tay nắm.
Lưu ý: .ifa chưa thấy cơ chế bật tắt theo mức chi tiết (xem [tieu-chi-lod350.md §4](tieu-chi-lod350.md)).

## 7. Tiêu chí đạt

- `node scripts/kiem-ifa.mjs` ĐẠT với mọi type (thêm `--lod350` theo [tieu-chi-lod350.md](tieu-chi-lod350.md)).
- Có `desc`, có `rules` chặn bộ giá trị vô lý.
- Có `thu.json`: mỗi rule một ca bị chặn/cảnh báo, mỗi tham số bool một ca bật tắt, ít nhất một ca kiểm kích thước khối chính.
- Tên đúng mục 4; có `preview.png` (tạo bằng `node scripts/xem-truoc.mjs`, máy kiểm LD18).
