# STATE (ghi đè, ≤50 dòng)

## Đang làm: shop drawing lỗ chờ cửa đi ([ke-hoach-shop-drawing.md](docs/ke-hoach-trien-khai/ke-hoach-shop-drawing.md), kết quả: [danh-gia-shop-drawing.md](docs/ke-hoach-trien-khai/danh-gia-shop-drawing.md))
- Bước 1–3 xong 2026-12-13 (#1 rev 5; `dist/ShopDrawing-Test.inb` từ `scripts/sinh-du-an-shop.py`; MĐ D1, D5 đúng hình tờ 10).
- Bước 4–5 (AI, 2026-12-13, CHƯA mở trong InnoBIM): `python -I scripts/sinh-ghi-chu-shop.py <bản sao ShopDrawing-Test.inb> dist/ShopDrawing-Test-B45.inb`
  → 6 view: chuỗi ngang + tổng, chuỗi dưới, chuỗi đứng 50|200|EQ×3|200 (Nn=4 từ family), 2270|Hlt, cao độ FFL/SFL/đỉnh lỗ, 3 ghi chú leader, tag GlobalId;
  tờ `SD-01` A3 khung `tc`, 6 khung 1:25 (cao 278/283 mm); vùng trống x 283–359, y 9–143 cho bảng. Bản gốc hash không đổi.
- Không điều khiển UI: InnoBIM đang mở bản gốc có thay đổi chưa lưu. Dự án lưu 21:57 không có ghi chú/tờ/bảng.
- (b) Một phần (theo mã: mặt đứng bám nét + hộp bao GlobalId, không bám mặt tham chiếu). (c) số liệu Có: IFC Pset "Khối lượng" khớp công thức 6 cửa
  (tổng 0,5152 / 0,1866 / 0,3552 m³); bảng WPF (`b3d_Schedules`) người dùng tạo tay.
- Lỗi IFC: `Bề rộng (mm)` = 0, `Rộng (m)` = 0; "Số cục thí" ghi "4.000". Tường gạch vẫn tô `btct` (chưa gán vật liệu).
- Bước tiếp: người dùng mở B45, làm 4 bước cuối danh-gia mục 3 (ảnh D3, đổi W, tạo bảng, xem tờ) → bước 6 PDF, 7 thử đổi.

## Family khác: chờ người dùng mở thử InnoBIM + duyệt số (chi tiết: bao-cao / ke-hoach-family mục 5)
- #1–#14 (7 cửa đi, 5 cửa sổ, VachTam, VachNganWC): viết, kiểm, gói 2026-12-11. LOD 350 mục 6: #1, #3, #4, #5, #6, #7, #33, #34, #35, #36, #37, #38 ĐẠT `lam-family` + co giãn 0 chặn.
- Chờ duyệt riêng: #38 W 1600 phủ bì khuôn?; #37 Ch 83, 5+10 nêm; #36 cách đọc ảnh, cánh 1 cố định?; #4 khuôn trên 6 nêm + warn `Ntk <= 700`;
  #35 tường nhánh 2, chia cánh 925/915; #1 hằng số phụ kiện (En 50, Ln 130, Zb1 250, Cbl 100); #5/#6 `TcA` 200 chưa đo, tay co không thấy trên xem-truoc (nhìn từ -Y?);
  #7 Dh 800, Hh 400; #3 tay nắm; #34 Bc 80, Bd 100, Ht 220; `CuaSo/INB-CuaSo-Nhom-2CanhKinhTren` làm nhầm: chờ quyết xoá; #33 lệch 6.2 (H min 1200, Nc, Nd).
- Người dùng đã chạy Thử co giãn InnoBIM: #3 đạt. #4, #8, #9, #13, #14, #6 đã sửa, chờ thử lại.

## File kết quả
- Nguồn: `family/<Nhom>/<Ten>/family.json` + `thu.json` + ảnh. `.ifa`: `dist/<Nhom>/<Ten>.ifa`, tạo lại tất cả: `node scripts/lam-family.mjs family`.
- Scripts: xem AGENTS.md mục Commands. Docs: `quy-uoc-family.md`, `tieu-chi-lod350.md`, `mau-cua-di.md` (6.4 = #1 rev 5), `mau-cua-so.md`, `ke-hoach-family.md`, `ke-hoach-shop-drawing.md`.

## Lỗi / câu hỏi tồn tại
- Cách InnoBIM nạp family mới chưa thử trên giao diện; `ProgramData\InnoPro\INB\Libraries` chỉ đọc.
- Thư mục family `generic` (`MoHinh` hay theo HangMuc) chờ chốt; mẫu generic không có nét ký hiệu (NK03).
- `INB-SharedParameter.json`: `H` đang `data: text`; cách gắn `sid` chưa rõ. Tham số tay nắm chưa thống nhất (Ln/Tn, TcL/TcC/TcD/TcX).
- Chưa chạy thử thật: chặn ghi ProgramData của dong-goi-ifa. KB công ty (agentbus) chưa kết nối.
- 3 rule bảng 6.2 không family nào có (`En + Rde/2 <= Bw/2`, `Zb3 + Cbl/2 <= H - Kb`, `Kc <= 15`); ca "DaNguong tắt + Hn 30" cho #5/#6.

## Cần đóng gói
- `scripts/sinh-du-an-shop.py` + `sinh-ghi-chu-shop.py` (bước 2, 4–5): tham số hoá cỡ, lề vùng cắt, bố cục tờ; dry-run có; chưa ghi vào AGENTS.md.
- Nối `sinh-truot.mjs` sang `lod350-cua.mjs`. `sinh-thu --ghi` nên gộp (giữ ca tay) thay vì ghi đè (lần này ghép tay bằng script tạm).
- Còn sinh bằng script tạm (chưa lưu repo): #7 Cuon, #13 VachTam, #33/#34/#38 phần riêng, #35 `sinh-truot-goc.mjs`.

## Token
- Chat 2026-12-13 bước 1 shop drawing: ~60k. Bước 2–3: ~110k. Bước 4–5: ~120k.

## Model đề xuất
- Family kiểu mới, script: Opus. Family theo mẫu đã chạy trơn: Sonnet. Bước 8 (bảng chấm từ ảnh/PDF): Opus.
