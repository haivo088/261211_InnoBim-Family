# Đánh giá InnoBIM ra shop drawing lỗ chờ cửa đi

Theo [ke-hoach-shop-drawing.md](ke-hoach-shop-drawing.md). Bước 8 sẽ thêm bảng chấm từng mục của tờ 10.

## 1. Rủi ro mục 5 (bước 3, 2026-12-13)

| # | Rủi ro | Kết quả | Bằng chứng | Còn phải làm |
|---|---|---|---|---|
| a | Bộ phận trong thư viện con lanh tô (`LtCucThi`, `LtBoTru`) hiện trên mặt đứng, có hatch riêng | **Có, chưa tách hatch** | Ảnh người dùng 2026-12-13 `MĐ D1 800x2200`, `MĐ D5 1600x2200-BoTru` ("336 nét cắt"): lanh tô, 4 cục thí/bên, bổ trụ suốt cao hiện đủ nét cắt, đúng cỡ (đo trên ảnh: lanh tô ≈200/300, bổ trụ ≈200, lỗ ≈W+40); cánh, khuôn ẩn. Hatch `btct` có, nhưng **tường gạch cũng tô `btct`** vì tường không gán vật liệu (`layers` rỗng → `elemFillKey` mặc định `btct`) | Gán vật liệu gạch (mẫu cắt gạch hoặc để trống) cho tường để lanh tô, cục thí nổi lên như tờ 10 |
| b | Kích thước bắt được vào mặt tham chiếu của family | **Có** (người dùng báo 2026-12-13) | Người dùng tự thử trong InnoBIM; chưa có ảnh kích thước | Bước 4: chụp ảnh chuỗi kích thước `300 \| 20+W+20 \| 300`, EQ cục thí; thử đổi W (bước 7) |
| c | Bảng thống kê đọc được `VLanhTo`, `VBoTru`, `VCucThi` | **Có** (người dùng báo 2026-12-13) | Người dùng tự thử trong InnoBIM; chưa có ảnh bảng | Bước 5: chụp ảnh bảng, AI đối chiếu số với công thức family |

## 2. Ghi chép bước 2–3

- Dự án thử sinh bằng script (không qua giao diện) từ bản sao `dist/TESTER.inb` (không sửa bản gốc): `dist/ShopDrawing-Test.inb`.
  Tường gạch 200 dài 22 m, sàn ở −0.050, cao độ `FFL ±0.000`, `SFL -0.050`, `Đỉnh lỗ +2.220`, `Tầng 2`; 6 cửa #1 rev 5, `HienCanhKhuon = false`:
  800, 900, 1000, 1200 (`KieuLanhTo` 1, Hlt 200), 1600, 1800 (`KieuLanhTo` 2, Hlt 300).
- 6 mặt đứng `MĐ D1…D6`, crop `300 + 20 + W + 20 + 300` cộng lề 350 mỗi bên, cao −0.45 → đỉnh lanh tô + 0.45.
  Đường mặt đứng đặt ở **tim tường** (y = 0), Far Clip 0.5: đặt trước tường thì không cắt gì, không có hatch.
- So với tờ 10 (ảnh người dùng): hình lỗ chờ, lanh tô, cục thí, bổ trụ khớp; đường cao độ (nét gạch chấm) có ở FFL, SFL, đỉnh lỗ
  nhưng ký hiệu và tên cao độ nằm ngoài vùng crop (đầu phải) → chưa thấy; chưa có kích thước, ghi chú (bước 4).
- 1600, 1800 vượt `W` max 1200 nhưng InnoBIM vẫn dựng đúng (D5: lỗ ≈1640, bổ trụ 200, lanh tô 300).
- InnoBIM mở được dự án: có 4 cao độ, 6 cửa trên mặt bằng, 10 view (4 mặt đứng tự tạo + 6 mặt đứng). Bấm đúp mặt đứng trên cây Browser 2 lần không mở tab → dừng điều khiển bằng AI.
- Cao độ đỉnh lỗ làm bằng một tầng giả (`Đỉnh lỗ +2.220`), sẽ hiện thêm mặt bằng tầng đó.
- Chưa kiểm: `model.ifc` trong dự án vẫn là bản cũ (3 cấu kiện), manifest `innoIfc` chưa cập nhật; InnoBIM mở vẫn thấy 6 cửa.

## 3. Bước 4–5: ghi chú mặt đứng, tờ A3 (AI, 2026-12-13, chưa mở trong InnoBIM)

Không điều khiển giao diện: InnoBIM đang mở bản gốc `ShopDrawing-Test` có thay đổi chưa lưu (`*`), thao tác vào đó có thể làm mất việc của người dùng hoặc ghi đè bản gốc.
Đi vòng: đọc mã InnoBIM (`viewer/js/plan/plan-anno.js`, `plan/view/dims.js`, `sheet/*.js`) để biết cách lưu, rồi sinh bằng script từ bản sao:
`python -I scripts/sinh-ghi-chu-shop.py <bản sao ShopDrawing-Test.inb> dist/ShopDrawing-Test-B45.inb` (có `--dry`; không ghi đè). Bản gốc kiểm hash không đổi.
Dự án đã lưu (21:57) chưa có ghi chú, tờ, bảng nào: lần thử (b), (c) trước của người dùng không được lưu.

| Mục (tờ 10) | Kết quả | Bằng chứng / cách làm | Thời gian |
|---|---|---|---|
| Chuỗi ngang `300 \| 20+W+20 \| 300` + tổng | **Có (sinh bằng script)** | Kích thước `lin` chuỗi liên tục, `tot` cho đường tổng, điểm đo ở đỉnh lanh tô; thêm chuỗi dưới `180 \| 20+W+20 \| 180` như tờ 10 | AI ~5 ph |
| Chuỗi đứng `50 \| 200 \| EQ \| EQ \| EQ \| 200`, tổng `2270 \| Hlt` | **Có** | Số cục thí lấy từ family (`Nn` = 4 cố định, bước `Nk` = (H + Kl − 2·Nc)/3 = 607) → 3 đoạn EQ bằng `tx` thay chữ từng đoạn; cửa bổ trụ: `50 \| 2220 \| 300` | |
| Kích thước bắt vào mặt tham chiếu của family (rủi ro b) | **Một phần** | Theo mã: trên mặt cắt/mặt đứng, kích thước chỉ bắt điểm trên nét đang thấy và bám cấu kiện theo GlobalId + vị trí tương đối trong hộp bao (`hostDim`); đường bám cấu kiện InnoBIM (`elHrAt`) tắt khi `sn.sec`. Family không có mặt tham chiếu nào lộ ra view. Đổi W: điểm ở mép hộp bao chạy đúng, điểm giữa (mép cục thí, khe) chạy theo tỉ lệ → có thể lệch | Chưa thử thật |
| Ghi chú có đường dẫn (LANH TÔ ĐỈNH CỬA, CỤC THÍ CẠNH CỬA, BỔ TRỤ CỬA) | **Có** | Text `t25` leader mũi tên, 2 dòng, đặt trong lỗ cửa (lỗ không có cánh) cho khỏi tràn | |
| Cao độ FFL ±0.000, SFL −0.050, đỉnh lỗ | **Có** | Spot Elevation (`dk: elev`) tiền tố "FFL "/"SFL "; ngoài ra vẫn có đường cao độ tầng (nét gạch chấm) | |
| Tên dưới hình "CỬA ĐI NHÔM (1000x2200) TƯƠNG TỰ CỬA: D3" | **Một phần** | Tên khung nhìn trên tờ = chữ do script ghép từ tên kiểu + `typeMark` (không gõ tay, nhưng là chữ tĩnh: đổi kiểu không tự đổi). Thử thêm: tag trong view (kiểu `gCuaSD`: "Tên kiểu (rút gọn)" + "Name") bám cửa theo GlobalId; chữ tạm "TAG CHƯA ĐỌC MÔ HÌNH" — InnoBIM đọc được thì đổi thành `CỬA ĐI NHÔM (800x2200) TƯƠNG TỰ CỬA: D1-1` (Name là mark cửa `D1-1`, không phải mark kiểu) | |
| Ghi chú chung "ĐỈNH CỬA CHẠM ĐÁY DẦM…" | **Một phần** | Tờ không có chữ tự do (chỉ khung tên, khung nhìn, bảng) → đặt làm text trong view D1, dưới hình | |
| Tờ A3, khung tên, 6 khung nhìn 1:25 | **Có (sinh), chưa xem** | Tờ `SD-01`, khung tên `tc` (dải đứng 52 mm), hàng 1 D1–D3, hàng 2 D4–D6, vùng cắt theo ghi chú; tỉ lệ ghi cả `innoPlan.scale`. 6 hình 1:25 có ghi chú vừa A3 nhưng sát (cao 278/283 mm); tờ 10 xếp 4 + 3 hình | |
| Bảng thống kê `VLanhTo`, `VBoTru`, `VCucThi` + số lượng (rủi ro c) | **Một phần: số liệu Có, bảng chưa** | Bảng thống kê cấu kiện là bảng WPF (`b3d_Schedules`, trống) → không sinh bằng script, người dùng làm tay. IFC dự án có Pset "Khối lượng": `Thể tích lanh tô/cục thí/bổ trụ (m3)` đúng công thức family cả 6 cửa (bảng dưới). Chừa chỗ trên tờ: x 283–359, y 9–143 mm | |
| Lỗi phát hiện thêm | — | IFC: `Bề rộng (mm)` = 0, `Rộng (m)` = 0 (W không ra IFC); `Số cục thí mỗi bên` ghi "4.000" (dễ đọc thành 4000); "Chiều cao (mm)" 2310 | |

Khối lượng mong đợi (m³, Tw 200, Kl 20; IFC làm tròn 3 số lẻ, khớp):

| Kiểu | SL | VLanhTo | VCucThi | VBoTru |
|---|---|---|---|---|
| 800x2200 | 1 | 0,0576 | 0,0467 | 0 |
| 900x2200 | 1 | 0,0616 | 0,0467 | 0 |
| 1000x2200 | 1 | 0,0656 | 0,0467 | 0 |
| 1200x2200 | 1 | 0,0736 | 0,0467 | 0 |
| 1600x2200-BoTru | 1 | 0,1224 | 0 | 0,1776 |
| 1800x2200-BoTru | 1 | 0,1344 | 0 | 0,1776 |
| Tổng | 6 | 0,5152 | 0,1866 | 0,3552 |

Người dùng cần làm (mở `dist/ShopDrawing-Test-B45.inb`, không lưu đè bản gốc):
1. Mở `MĐ D3 1000x2200`: xem chuỗi kích thước, EQ, cao độ, ghi chú, tag (còn chữ "TAG CHƯA ĐỌC MÔ HÌNH" = tag không bám được). Chụp 1 ảnh.
2. Rủi ro (b): chọn 1 kích thước → nút Bám cấu kiện; đổi W của kiểu 1000x2200 → 1100: xem điểm đo ở mép cục thí, mép khe có chạy đúng không (màu cam = mất cấu kiện).
3. Rủi ro (c): tạo bảng thống kê loại Cửa đi (IfcDoor), cột: Tên kiểu, Số lượng, 3 cột Thể tích (m3); nhóm theo kiểu, cộng tổng; đặt lên tờ SD-01 ở vùng trống góc trên phải. So với bảng trên.
4. Mở tờ SD-01: kiểm tỉ lệ 1:25 từng khung, tên dưới hình, khung tên; xuất PDF (bước 6).
