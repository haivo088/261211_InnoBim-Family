# STATE (ghi đè, ≤50 dòng)

## Đang làm
#1–#12 (7 cửa đi, cửa sổ `INB-CuaSo-Nhom-1Canh`, `-MoHat`, `-Truot2Canh`, `-CoDinh`, `-LaSach`) #13 `INB-ThietBiVS-Kinh-VachTam` (family generic đầu tiên) và #14 `INB-ThietBiVS-Compact-VachNganWC`: đã viết, kiểm, đóng gói (2026-12-11); chờ người dùng mở thử trong InnoBIM.
Thông số cần duyệt, phần chưa có: [ke-hoach-family.md mục 5](docs/ke-hoach-trien-khai/ke-hoach-family.md). Cách dựng từng family: bảng mục 3 của
[mau-cua-di.md](docs/quy-uoc-chung/mau-cua-di.md), [mau-cua-so.md](docs/quy-uoc-chung/mau-cua-so.md).

## File kết quả
- Nguồn: `family/<Nhom>/<Ten>/family.json` + `thu.json` + ảnh. `.ifa`: `dist/<Nhom>/<Ten>.ifa`, tạo lại tất cả bằng `node scripts/lam-family.mjs family`.
- Scripts (cách dùng ở AGENTS.md mục Lệnh): `kiem-ifa.mjs` (+ `kiem-lod350.mjs`, `thu-family.mjs`), `xem-truoc.mjs`, `dong-goi-ifa.mjs`, `lam-family.mjs` (cả 3 bước một lệnh), `sinh-truot.mjs` (sinh #3, #10).
- Docs: `quy-uoc-family.md`, `tieu-chi-lod350.md`, `mau-cua-di.md`, `mau-cua-so.md`; `ke-hoach-family.md` (32 family, mục 5 chờ duyệt); `bao-cao-ket-qua.md` (trống).

## Đã kiểm chứng (2026-12-11)
- #3, #10 Truot2Canh: "Thử co giãn" InnoBIM (từng tham số dài 0,5→1,5 lần) bị rule `Kd >= 2*Td + Kt` chặn → Kd thành công thức `2*Td + Kt + 2*Kg`
  (tham số mới `Kg` gờ khuôn 5; Kd mặc định cửa đi 110, cửa sổ 100), bỏ rule đó. `lam-family` #3 ĐẠT 8/8, #10 ĐẠT 10/10.
  Mô phỏng co giãn (script tạm, chưa lưu repo): #3 0 chỗ; #10 còn 1 (W 600 < min 800 → rule cánh quá hẹp).
  Người dùng chạy Thử co giãn #3 trong InnoBIM: đạt (2026-12-11).
- #4 Truot4Canh: cùng lỗi (3 chỗ, rule Kd) → cùng cách sửa (Kg 5, Kd = 2*Td + Kt + 2*Kg = 110, bỏ rule); ca thu Td 60 → Kd 140.
  `lam-family` #4 ĐẠT 8/8; mô phỏng co giãn 26 ca: chỉ còn TS07 (bỏ qua), 0 rule chặn. Chờ người dùng thử lại trong InnoBIM.
- #6 ChongChay2Canh: Thử co giãn InnoBIM chặn ở W 1076,4 (rule "Ô kính quá rộng", cánh 488 < Rk+200). Sửa: kính dùng `Rkt = min(Rk, Bw-200)`,
  `Zkt = min(Zk, Hw-300)`, `Ckt = min(Ck, Hw-200-Zkt)`; 2 rule ô kính → warn. `lam-family` ĐẠT 13/13; mô phỏng co giãn (OKinh bật/tắt): chỉ còn W 700 < min 1000.
  #5 ChongChay1Canh còn cùng lỗi ở Zk (×1,325) — chưa sửa.
- #8 CuaSo-1Canh: Thử co giãn InnoBIM chặn ở W 419,6 (type 600x1200, rule W > 2Kb+2Bc+200 = 440). Sửa: min W, H 400 → 500; ca thu W/H/tay nắm đổi về 500.
  `lam-family` ĐẠT 10/10; mô phỏng co giãn (1885 ca, 4 rule error): 0 chặn. Chờ người dùng thử lại trong InnoBIM.
- Compact-VachNganWC: Thử co giãn InnoBIM chặn ở Wc 812,1 (rule trụ cửa ≥ 50). Sửa: `Wct = min(Wc, W - 100)` cho hình + 2 rule CS; rule trụ → warn.
  `lam-family` ĐẠT 11/11; mô phỏng co giãn 240 ca (2026-12-11): 0 chặn. Chờ người dùng thử lại trong InnoBIM.
- #13 VachTam: Thử co giãn InnoBIM chặn ở A 763,8 (rule tấm cố định ≥ 150). Sửa: `Wct = min(Wc, A - Xc - 3*Kh - 150)` cho hình, Lcd, rule tay nắm;
  rule 150 → warn theo Wc; min Nb 10 → 15 (Nb 10 = Tk 10 bị chặn). `lam-family` ĐẠT 14/14; mô phỏng co giãn 2 type: chỉ còn H, Nb dưới min. Chờ người dùng thử lại trong InnoBIM.
- #9 MoHat: cùng lỗi (W, H 419,6 trên type 600x600) → cùng cách sửa (min W, H 400 → 500; ca thu đổi về 500, Bc 100).
  `lam-family` ĐẠT 10/10; mô phỏng co giãn (2626 ca, 4 rule error): 0 chặn. Chờ người dùng thử lại trong InnoBIM.
- #2 Kinh-2Canh thêm hộp bản lề sàn (Lh 300, Bh 100, Dh 60, bool `HopBanLe`): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Kinh-2Canh` → ĐẠT, 10/10 ca; bao Z 2455; xem-truoc.png đúng. Thông số hộp chờ duyệt.
- #14 VachNganWC: `node scripts/lam-family.mjs family/ThietBiVS/INB-ThietBiVS-Compact-VachNganWC` → ĐẠT, 11/11 ca; xem-truoc.png đúng; vùng quét cánh = khối mỏng biên dạng cung (bool VungMo).
- #13 VachTam (generic): `node scripts/lam-family.mjs family/ThietBiVS/INB-ThietBiVS-Kinh-VachTam` → ĐẠT, 14/14 ca; xem-truoc type Goc-900x900 xem bằng mắt: đúng (type Thang-900 chỉ kiểm bằng thu.json).
- #12 LaSach (family lồng đầu tiên của repo, lá mảng theo z): `node scripts/lam-family.mjs family/CuaSo/INB-CuaSo-Nhom-LaSach` → ĐẠT, 9/9 ca; chiều nghiêng lá (mép ngoài thấp) đọc từ biên dạng bộ dựng tính; xem-truoc.png 800x800 xem bằng mắt: đúng.
- #11 CoDinh: `node scripts/lam-family.mjs family/CuaSo/INB-CuaSo-Nhom-CoDinh` → ĐẠT, 8/8 ca; xem-truoc.png xem bằng mắt: đúng.
- #10 Truot2Canh: `node scripts/sinh-truot.mjs --so` → #3 cửa đi sinh ra TRÙNG nội dung family.json cũ (cùng bộ cánh); `lam-family.mjs family` → 10/10 ĐẠT, #10 10/10 ca; xem-truoc.png đúng.
- #9 MoHat: `node scripts/lam-family.mjs family/CuaSo/INB-CuaSo-Nhom-MoHat` → ĐẠT, 10/10 ca; xem-truoc.png xem bằng mắt: đúng (bản CanhMo bật chỉ kiểm bằng thu.json).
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
- Thư mục cho family `generic`: `MoHinh` hay theo HangMuc: chờ chốt. #13 tạm để `family/ThietBiVS/` (theo tên family).
- Mẫu generic không có Subcategory nét ký hiệu (NK03): không vẽ được cung mở cánh, ký hiệu 2D cho family generic.
- `INB-SharedParameter.json`: tham số `H` đang `data: text` (nghi phải là length); cách gắn `sid` vào family.json chưa rõ.
- Tham số tay nắm chưa thống nhất: cửa sổ `Ln`, `Tn`; chống cháy `TcL`, `TcC`, `TcD`, `TcX` → nên ghi vào quy-uoc-family §5.1.
- KB công ty (agentbus) chưa kết nối được.

## Bước tiếp
1. Người dùng mở thử #1 trong InnoBIM (cách ở ke-hoach-family mục 5), ghi lại cách nạp; rồi lần lượt #2–#9 (#9: duyệt cách vẽ mặt bằng cánh hất, Dm 150). Đạt → TT = X, ghi bao-cao-ket-qua.
2. #12 LaSach: duyệt thông số lá (ke-hoach mục 5), xem family lồng (lá) hiện đúng trong InnoBIM. #13 VachTam, #14 VachNganWC: duyệt thông số (ke-hoach mục 5). Làm tiếp #15.

## Cần đóng gói
- Family nhiều phần lặp: #4, #6, #13 sinh bằng script Node tạm (không lưu repo). Có `sinh-truot.mjs` cho trượt 2 cánh; #4 (4 cánh, đặt tên mặt `C1..C4`) chưa đưa vào.
- Mô phỏng "Thử co giãn" của InnoBIM (từng tham số dài 0,5→1,5 lần, bỏ lỗi khoảng TS07/08, báo rule chặn / hình vỡ): nên đưa vào kiem-ifa.
- xem-truoc chưa nhận giá trị instance (vd. `--inst CungMo=true`): bản bật bool chưa xem ảnh được.

## Model đề xuất
- Family kiểu mới, script: Opus. Family theo mẫu đã chạy trơn (cùng kiểu): Sonnet.
