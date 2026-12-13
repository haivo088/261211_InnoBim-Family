# Kế hoạch thử ra bản vẽ shop drawing bộ phận cửa đi bằng InnoBIM

Lập 2026-12-13. Trạng thái: bước 0 chốt, bước 1 xong (2026-12-13, #1 rev 5, `lam-family` ĐẠT 28/28 ca, co giãn 0 chặn); bước 2 AI sinh bằng script (`dist/ShopDrawing-Test.inb`, 6 cửa, 6 mặt đứng crop).
Bước 3 (2026-12-13): view có trong dự án, InnoBIM mở được, người dùng mở mặt đứng: rủi ro (a) Có (lanh tô, cục thí, bổ trụ hiện đúng, hatch BTCT), nhưng tường gạch cũng tô BTCT vì chưa gán vật liệu; (b), (c) Có (người dùng báo). Chi tiết: [danh-gia-shop-drawing.md](danh-gia-shop-drawing.md).
Bước 4–5 (AI sinh bằng script 2026-12-13, chưa mở InnoBIM): `dist/ShopDrawing-Test-B45.inb` có kích thước, EQ, cao độ, ghi chú, tag, tờ A3 `SD-01` 6 hình 1:25; (b) Một phần (bám hộp bao cấu kiện, không bám mặt tham chiếu), (c) số liệu Có, bảng thống kê WPF người dùng làm tay.
Mục tiêu: đánh giá InnoBIM ra được bản vẽ shop drawing bộ phận cửa đi từ family đã làm hay không, làm được tới đâu.

## 1. Bản vẽ đối chiếu

`ref/GMA.Q1-RIC-SDS-F-012-R01.pdf` (14 tờ A3, RICONS, Khu kinh doanh chung cư Cô Giang, "Chi tiết xây, trát tường").
Tờ 9–11: chi tiết lỗ chờ cửa đi (nhôm, thép, gỗ); tờ 6–8: cửa sổ; tờ 12: cao độ trần; tờ 13–14: vệ sinh (ngoài phạm vi).

Mỗi chi tiết cửa (vd. tờ 10) là một mặt đứng lỗ chờ, không vẽ cánh, gồm:
- Lanh tô đỉnh cửa cao 200–300, vươn 300 mỗi bên (hoặc 200 khi có bổ trụ), tô hatch bê tông.
- Cục thí cạnh cửa 180, 4 cục mỗi bên chia EQ (cách sàn và đáy lanh tô 200), hoặc bổ trụ cửa 200 suốt chiều cao.
- Khe 20 quanh lỗ (`20+W+20`, `20+H`), cao độ FFL ±0.000, SFL −0.050, FFL đỉnh lỗ (vd. +2.220).
- Chuỗi kích thước: `300 | 20+W+20 | 300`, tổng; đứng `200 | EQ | EQ | EQ | 200`, 50, tổng.
- Ghi chú có đường dẫn ("LANH TÔ ĐỈNH CỬA", "CỤC THÍ CẠNH CỬA", "BỔ TRỤ CỬA"), tên dưới hình
  ("CỬA ĐI NHÔM (1000x2200) TƯƠNG TỰ CỬA: DA11"), ghi chú chung, khung tên.

## 2. Căn cứ đánh giá được

- Family: `CuaDi/INB-CuaDi-Nhom-1Canh` rev 4 đã có đúng các bộ phận này ([mau-cua-di.md](../quy-uoc-chung/mau-cua-di.md) mục 6.4):
  `KieuLanhTo` 1 = lanh tô + cục thí (như DA11 tờ 10), 2 = lanh tô + bổ trụ (như DS25); khối lượng `VLanhTo`, `VBoTru`, `VCucThi`.
- InnoBIM (bản cài `%LOCALAPPDATA%/InnoBIM/current/viewer/js`): có module mặt cắt, mặt đứng, crop, kích thước, ghi chú, tag, hatch,
  bảng thống kê, tờ bản vẽ, khung tên (`family/templates2d/titleblock.json`), in/PDF. **Mới thấy tên file, chưa thử chạy.**
- File dự án `.inb` là ZIP: `data.db` (SQLite), `bim2d/store.json`, `assets/InnoBIM/model.ifc`.

## 3. Các bước

| # | Bước | Ai làm | Kết quả |
|---|---|---|---|
| 0 | Quyết định các chỗ khác bản vẽ đối chiếu (mục 4) | Người dùng | Quyết định |
| 1 | Sửa family: thêm bool ẩn cánh + khuôn (view chỉ còn lỗ, lanh tô, cục thí/bổ trụ); áp quyết định mục 4; `node scripts/lam-family.mjs <family>` đến ĐẠT | AI | `.ifa` mới |
| 2 | Dự án thử: tường gạch 200, cao độ FFL/SFL, đặt các cỡ của tờ 10: 800, 900, 1000, 1200 (cục thí), 1600, 1800 (bổ trụ) | Người dùng (AI thử sinh từ `dist/TESTER.inb`) | `ShopDrawing-Test.inb` |
| 3 | View: mặt đứng mỗi cửa, crop quanh lỗ, hatch bê tông, ký hiệu cao độ | Người dùng | View |
| 4 | Ghi chú: kích thước bắt vào mặt tham chiếu của family (gối lanh tô, khe, bước cục thí), ghi chú có đường dẫn, tag tên cửa + cỡ, ghi chú chung | Người dùng | View có ghi chú |
| 5 | Tờ bản vẽ: khung tên A3, viewport 1:25, bảng thống kê khối lượng lanh tô/cục thí/bổ trụ + số lượng | Người dùng | Tờ |
| 6 | Xuất PDF (DWG nếu có), đặt cạnh tờ 10 để so | Người dùng + AI | PDF |
| 7 | Thử đổi: sửa W, đổi `KieuLanhTo` → kích thước, ghi chú, khối lượng có tự cập nhật không | Người dùng | Đạt/không |
| 8 | Bảng chấm: mỗi mục của bản vẽ đối chiếu Có / Một phần / Không / cách đi vòng, kèm thời gian; danh sách sửa family + đề nghị tính năng InnoBIM | AI | `danh-gia-shop-drawing.md` |

InnoBIM là phần mềm desktop, AI không điều khiển ổn định được: bước 2–7 người dùng làm, AI xem qua ảnh chụp và PDF xuất ra.
Thử thêm ở bước 2: sinh dự án có sẵn view trực tiếp từ `store.json`.

## 4. Cần quyết định (đề xuất)

1. Family thử: `INB-CuaDi-Nhom-1Canh` rev 4 (duy nhất đã có lanh tô, cục thí, bổ trụ).
2. Khe lắp dựng: theo bản vẽ: `Kl` = 20.
3. Số cục thí: family bước ≤ 500 (`Sc`) → 5 cục/bên với lỗ 2200.
4. Cao lanh tô: bản vẽ 200 (cửa cục thí), 300 (cửa bổ trụ); 

## 5. Rủi ro cần kiểm sớm (bước 3)

- Bộ phận trong thư viện con lanh tô (`LtCucThi`, `LtBoTru`) có hiện trên mặt đứng, có hatch riêng không.
- Kích thước có bắt được vào mặt tham chiếu của family không.
- Bảng thống kê có đọc được tham số khối lượng của family không.

Nếu một trong ba không được: đó là kết quả chính của đợt đánh giá.
