# Tiêu chí family đạt LOD 350

Nguồn: BIMForum LOD Specification (bản 2024 cho cửa đi: [mau-cua-di.md mục 6.0](mau-cua-di.md)); QĐ 348/QĐ-BXD (2021) dùng cùng thang LOD 100–500.
Nội dung dưới đây là diễn giải để áp dụng cho family InnoBIM, không phải văn bản gốc:
đối chiếu với bản BIMForum hiện hành trước khi đưa vào quy định công ty.

Kiểm tự động: `node scripts/kiem-ifa.mjs --lod350 <file|thư mục>` (mục có mã **LD** ở cột "Máy kiểm").

## 1. LOD 350 khác LOD 300 ở đâu

| LOD | Mô hình thể hiện |
|---|---|
| 300 | Đúng đối tượng cụ thể: kích thước, hình dạng, vị trí, hướng thật |
| **350** | **300 + chỗ tiếp giáp với cấu kiện khác**: liên kết, gối đỡ, neo, vùng thao tác, để phối hợp giữa các bộ môn |
| 400 | Đủ để chế tạo, lắp đặt: chi tiết chế tạo của phụ kiện, vít, gioăng |

Câu hỏi kiểm nhanh: **bộ môn khác có phối hợp được với family này mà không phải đoán không?**

## 2. Tiêu chí chung cho mọi family

| # | Tiêu chí | Máy kiểm |
|---|---|---|
| **Hình học** | | |
| 1 | Kích thước bao thật, không dùng khối hộp tượng trưng | |
| 2 | Biên dạng thật của các bộ phận chính (khuôn + cánh cửa, khung + cánh sổ, bệ + két xí) | |
| 3 | Có bộ phận tiếp giáp: bản mã, giá đỡ, đế, khuôn âm tường | |
| 4 | Vùng thao tác/khoảng trống là khối riêng, bật tắt được (cung mở cửa, khoảng trước xí/lavabo, lối bảo trì) | |
| 5 | Điểm chèn và hướng đúng (tim cửa, cao độ sàn) | |
| 6 | Không vẽ chi tiết LOD 400 (vít, vít nở, gioăng, chi tiết chế tạo). Phụ kiện vận hành (bản lề, tay nắm, tay co, thanh thoát hiểm) dựng dạng bao: BIMForum 2024 B2050.10 mức 350 "hardware" | |
| **Tham số** | | |
| 7 | Kích thước là tham số gắn mặt tham chiếu, không ghi số cứng; có min/max; có quy tắc chặn giá trị vô lý | **LD7** |
| 8 | Phân đúng tham số type (kích thước theo mẫu mã) và instance (cao độ đặt, cao lắp) | |
| 9 | Bảng type theo kích thước thật trên thị trường (800×2200, 900×2200...) | |
| **Thông tin** | | |
| 10 | Có vật liệu cho từng bộ phận (khung nhôm, kính 8 mm...) | **LD10** |
| 11 | Mã phân loại (Uniclass/OmniClass) và mô tả | |
| 12 | Thông số chính nếu có: chống cháy (EI), U, cách âm, tải, lưu lượng | |
| 13 | Hãng/model hoặc "chung", tiêu chuẩn (TCVN) | |
| **Thể hiện** | | |
| 14 | Nét ký hiệu mặt bằng theo lối vẽ Việt Nam (cung mở cửa, nét cánh sổ) | |
| 15 | Mặt đứng khi cần | |
| **Tệp** | | |
| 16 | Tên đúng quy ước `INB-<Nhóm>-<Vật liệu>-<Biến thể>`, khớp tên file/thư mục và mục `naming` | **LD16** |
| 17 | Kiểm ĐẠT mọi type (`kiem-ifa.mjs`) | có sẵn |
| 18 | Có ảnh xem trước (`preview.png`), dung lượng hợp lý | **LD18** |

## 3. Yêu cầu riêng theo nhóm

| Nhóm | Yêu cầu thêm ở LOD 350 |
|---|---|
| **Cửa đi / cửa sổ** | Khuôn, cánh theo biên dạng thật; lỗ chờ tường đúng; vị trí khuôn trong bề dày tường; chiều mở/trượt; vùng quét cánh; bậu, ngưỡng, lanh tô, bổ trụ; điểm neo; phụ kiện dạng bao; bề dày kính; cấp chống cháy với cửa chống cháy (cửa đi: [mau-cua-di.md mục 6](mau-cua-di.md); cửa sổ: [mau-cua-so.md mục 5](mau-cua-so.md), đề xuất) |
| **Lan can** | Trụ, tay vịn, thanh/tấm chắn đúng bước; bản đế/neo vào sàn, bậc thang; chiều cao tính từ mặt đi |
| **Cầu thang** | Cốn, mặt bậc, cổ bậc, chiếu nghỉ thật; liên kết với sàn/dầm; gối lan can; vùng thông thủy đầu người |
| **Vách kính** | Đố đứng/ngang đúng tiết diện; bề dày tấm; bát liên kết mép sàn; khe hở với sàn |
| **Tường / sàn / trần** | Từng lớp đúng bề dày; liên kết đỉnh/chân với sàn, dầm, cột; khung trần và vùng ty treo |
| **Nội thất** | Kích thước bao thật; vùng sử dụng; liên kết tường/sàn với đồ treo |
| **Thiết bị vệ sinh** | Hình dạng thật; vị trí điểm cấp/thoát và đường kính; cao lắp và khung đỡ (xí treo tường); khoảng trống sử dụng |
| **Thiết bị cơ điện** | Điểm nối ống/gió/điện kèm kích thước, lưu lượng, điện áp; giá đỡ, ty treo; vùng bảo trì; khối lượng |

## 4. Giới hạn của định dạng .ifa (theo [quy-uoc-family.md](quy-uoc-family.md))

| Yêu cầu | .ifa |
|---|---|
| Tham số, mặt tham chiếu, bảng type, quy tắc | Có |
| Khối đặc/rỗng (extrude, blend, revolve, sweep) | Có |
| Vật liệu | Có (tham số `material`; tường/sàn/trần/mái lấy theo lớp của mẫu; kết cấu dùng `builtin.structMaterial`) |
| Nét ký hiệu mặt bằng/mặt đứng | Có |
| **Điểm nối cơ điện** (connector ống, gió, điện) | **Chưa thấy trong tài liệu**: family cơ điện ghi "LOD350" trong sheet có thể chưa đạt dòng "Thiết bị cơ điện" |
| **Mức chi tiết, bật tắt hiển thị** | Có trường `lod` (nét), `show.lod` (khối): coarse/medium/fine, nhưng bản hiện tại vẽ mọi nét. Bật tắt vùng thao tác: tham số bool + `when` (đã thử bằng bộ dựng với `INB-CuaDi-Nhom-1Canh`) |
| Trường dữ liệu (mã phân loại, chống cháy, hãng) | Không có trường riêng: dùng tham số `text` |

Dòng điểm nối cơ điện và dòng mức chi tiết chưa thử trong InnoBIM.

## 5. Máy kiểm những gì

`scripts/kiem-lod350.mjs` (LD7, LD10, LD16) và `kiem-ifa.mjs` (LD18), cùng chạy trong `kiem-ifa.mjs`. Không cờ: chỉ in ghi chú `lod350:`; có `--lod350`: ghi chú tính là lỗi.

| Mã | Kiểm | Bỏ qua |
|---|---|---|
| LD7 | Tham số chiều dài nhóm "Kích thước" (hoặc không nhóm) không có công thức: phải có min và max, phải điều khiển hình học (dùng trong kích thước, khối, nét, family lồng, mẫu, hoặc qua công thức). Chỉ tính trường biểu thức; id, tên, khoá JSON không tính; ở mẫu chỉ tính giá trị trùng đúng khoá tham số. Kích thước, khối, nét không chứa số mm khác 0 | Tham số có công thức (chỉ để hiển thị); tham số nhóm khác (vd. "Cốt thép"); số trong `rules`. Chưa xét `planes[].offset` |
| LD10 | Mỗi khối đặc có `mat` là tham số kiểu material; family lồng truyền tham số vật liệu cho thư viện con | Khối rỗng; family mà mẫu quản lý vật liệu (có `layers`, `builtin.structMaterial`, `join.mat`) |
| LD16 | `name` khớp `INB-<Nhóm>[-...]` (chữ không dấu, số, gạch nối, tối đa 5 phần), bằng tên file .ifa hoặc tên thư mục chứa family.json; `naming.idc` là tiền tố, `naming.mat`, `naming.sub` có trong tên (so khi bỏ gạch nối) | Thư viện con không so tên file |
| LD18 | Có `preview.png`: trong .ifa, hoặc cạnh family.json; mã nguồn trong ảnh (chunk PNG `InnoBimNguon` = sha256 family.json, bỏ BOM, coi CRLF như LF) khớp family.json (ảnh cũ chưa có mã: so ngày sửa); đúng chữ ký PNG; ≤ 200 KB. Tạo bằng `node scripts/xem-truoc.mjs <family.json>` (256×256, hình 3D, cùng cỡ ảnh mẫu InnoBIM) | |

Tiền tố `INB` (đã chốt) đặt ở hằng `TIEN_TO` đầu `kiem-lod350.mjs`.

## 6. Kết quả trên thư viện bản cài (2026-12-11)

`node scripts/kiem-ifa.mjs --lod350 "%LOCALAPPDATA%/InnoBIM/current/INB/Libraries"` → 39/44 đạt. Không cờ: 44/44 ĐẠT như cũ.
Từ khi có LD18: 5/44 đạt (39 family mẫu không có `preview.png`; bảng dưới chưa ghi LD18).

| Family | Mục chưa đạt |
|---|---|
| INB-VachKinh-CuongLuc-KhongKhung, -KhungNhom-MatDung, -VachNgan-KhungNhom | Thư viện con (DoDung, DoNgang, CuaDi-1Canh...) tên thiếu vật liệu "Nhom"; kích thước d13 ghi `Bc + 60 mm` |
| INB-LanCan-Thep-Luoi | Thư viện con INB-LanCan-TamLuoi tên thiếu "Thep" |
| INB-MoHinh-BeMay | Khối Bệ chưa gán vật liệu; family lồng Hop không truyền MatHop |

Thử family hỏng (thiếu max, tham số thừa, số cứng trong kích thước và nét, khối không vật liệu, tên có dấu/khác thư mục):
bắt đủ 9 mục. InnoBIM tự chặn trước 2 lỗi: số trần không đơn vị (CT07), vật liệu không phải tham số (KH01).
