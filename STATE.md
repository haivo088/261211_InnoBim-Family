# STATE (ghi đè, ≤50 dòng)

## Đang làm
#1–#8 (7 cửa đi, cửa sổ `INB-CuaSo-Nhom-1Canh`): đã viết, kiểm, đóng gói (2026-12-11); chờ người dùng mở thử trong InnoBIM.
Thông số cần duyệt, phần chưa có: [ke-hoach-family.md mục 5](docs/ke-hoach-trien-khai/ke-hoach-family.md). Cách dựng từng family: bảng mục 3 của
[mau-cua-di.md](docs/quy-uoc-chung/mau-cua-di.md), [mau-cua-so.md](docs/quy-uoc-chung/mau-cua-so.md).

## File kết quả
- Nguồn: `family/<Nhom>/<Ten>/family.json` + `thu.json` + ảnh. `.ifa`: `dist/<Nhom>/<Ten>.ifa`, tạo lại tất cả bằng `node scripts/lam-family.mjs family`.
- Scripts (cách dùng ở AGENTS.md mục Lệnh): `kiem-ifa.mjs` (+ `kiem-lod350.mjs`, `thu-family.mjs`), `xem-truoc.mjs`, `dong-goi-ifa.mjs`, `lam-family.mjs` (cả 3 bước một lệnh).
- Docs: `quy-uoc-family.md`, `tieu-chi-lod350.md`, `mau-cua-di.md`, `mau-cua-so.md`; `ke-hoach-family.md` (32 family, mục 5 chờ duyệt); `bao-cao-ket-qua.md` (trống).

## Đã kiểm chứng (2026-12-11)
- `node scripts/lam-family.mjs family` → 8/8 ĐẠT (ảnh, kiểm `--lod350`, gói, .ifa); ca thử: 6, 9, 8, 8, 13, 13, 8, 10 ca theo #1–#8.
  xem-truoc.png từng family xem bằng mắt: đúng (#5/#6 cả bản OKinh=true; #8 bản CungMo bật chỉ kiểm bằng thu.json).
- lam-family: family lỗi rule → dừng ở bước ảnh, in lỗi QT01, exit 1; family ngoài `family/` của repo → LỖI; cờ lạ → exit 2.
  Chạy lại trên #1: file đã theo dõi trong git không đổi.
- 44 family thư viện bản cài: `kiem-ifa` 44/44 ĐẠT; `--lod350` trước khi có LD18 39/44 (5 thiếu thật: VachKinh×3, LanCan-Thep-Luoi, MoHinh-BeMay), nay 5/44 (39 không có preview);
  giải nén → gói lại: nội dung trùng 44/44; gói 2 lần cùng byte; xem-truoc vẽ được 44/44.
- Bộ kiểm bắt được: mặt chưa khai (BD02), type dưới min (TS07), vi phạm rule (QT01), ảnh thiếu / cũ (LD18), ca thu.json sai.
- Chưa chạy thử thật: chặn ghi vào ProgramData của dong-goi-ifa.

## Đã chốt
- Tiền tố `INB`; thứ tự ưu tiên theo ke-hoach-family mục 3; family mới để ở `family/<Nhom>/<Ten>/`.

## Lỗi / câu hỏi tồn tại
- Cách InnoBIM nạp family mới (chỉ từ chuỗi trong InnoBIM.dll, chưa thử trên giao diện): "Nạp thư viện .ifa..." (hoặc kéo thả) nạp vào dự án;
  `ProgramData\InnoPro\INB\Libraries` là thư viện hệ thống, chỉ đọc. Chưa rõ: thêm được thư mục công ty vào bảng thư viện không; tệp lạ trong ProgramData có bị xoá khi cập nhật không.
- Thư mục cho family `generic`: `MoHinh` hay theo HangMuc: chờ chốt.
- `INB-SharedParameter.json`: tham số `H` đang `data: text` (nghi phải là length); cách gắn `sid` vào family.json chưa rõ.
- Tham số tay nắm chưa thống nhất: cửa sổ `Ln`, `Tn`; chống cháy `TcL`, `TcC`, `TcD`, `TcX` → nên ghi vào quy-uoc-family §5.1.
- KB công ty (agentbus) chưa kết nối được.

## Bước tiếp
1. Người dùng mở thử #1 trong InnoBIM (cách ở ke-hoach-family mục 5), ghi lại cách nạp; rồi lần lượt #2–#8. Đạt → TT = X, ghi bao-cao-ket-qua.
2. Làm tiếp #9 `INB-CuaSo-Nhom-MoHat` (đọc mau-cua-so.md, mẫu #8).

## Cần đóng gói
- Family nhiều phần lặp: #4, #6 sinh bằng script Node tạm (không lưu repo). Làm #10 (cửa sổ trượt): đưa thành `scripts/` sinh family.
- xem-truoc chưa nhận giá trị instance (vd. `--inst CungMo=true`): bản bật bool chưa xem ảnh được.

## Model đề xuất
- Family kiểu mới, script: Opus. Family theo mẫu đã chạy trơn (cùng kiểu): Sonnet.
