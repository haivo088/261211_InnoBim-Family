# STATE (ghi đè, ≤50 dòng)

## Đang làm
- #38 `INB-CuaDi-Nhom-LaSach2CanhDoGiua` mới (rev 1, 2026-12-11, theo ảnh 1600x2200, LOD 350 mục 6, nền #33): mỗi cánh 2 vùng lá (dưới `Hv1` 600, đố ngang `Bg` 170, trên tự tính), `Bc` 100, `Bd` 190, `Bdt` 140; `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-LaSach2CanhDoGiua` → ĐẠT 22/22 ca, `--co-gian` 15148 ca 0 chặn; xem-truoc.png xem bằng mắt: đúng. Nguồn sinh: script tạm (chưa lưu repo). Chờ duyệt: W 1600 = phủ bì khuôn (ảnh mặt bằng ghi thêm 1700 và 50 mỗi bên, chưa rõ), số đo từ ảnh; mở thử InnoBIM.
- #37 `INB-CuaDi-Nhom-Truot6Canh` mới (rev 1, 2026-12-11, 6 cánh 3 ray theo ảnh 6125x3100, LOD 350 mục 6, nền #36): `canh: 6` + `nv`/`nh` (số nêm) trong `scripts/sinh-truot.mjs`;
  `node scripts/sinh-truot.mjs` rồi `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-Truot6Canh` → ĐẠT 27/27 ca; `--co-gian` 12796 ca 0 chặn; `sinh-truot --so` #3, #4, #36, #10 TRÙNG; xem-truoc.png xem bằng mắt: đúng.
  Chờ duyệt: Ch 83 chỉ giữa cánh trước và cánh giữa (ảnh 1032/949/1032; cánh 1-2 kề nhau không chồng); chỉ cánh 3, 4 trượt; H 3100 phủ bì khuôn, ray 50; 5 nêm đứng + 10 nêm trên; mở thử InnoBIM.
- #36 `INB-CuaDi-Nhom-Truot3Canh` mới (rev 1, 2026-12-11, 3 cánh trượt lồng 3 ray theo ảnh 2850x2600, LOD 350 mục 6): thêm `canh: 3` vào `scripts/sinh-truot.mjs`;
  `node scripts/sinh-truot.mjs INB-CuaDi-Nhom-Truot3Canh` rồi `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-Truot3Canh` → ĐẠT 28/28 ca; `kiem-ifa --co-gian` 19266 ca 0 chặn;
  `sinh-truot --so`: #3, #4, #10 TRÙNG (không đổi); xem-truoc.png xem bằng mắt: đúng. Chờ: duyệt cách đọc ảnh (H 2600 phủ bì khuôn, ray 50, số 25 đỉnh, 2850 khuôn hay lỗ), cánh 1 cố định?; mở thử InnoBIM.
- #4 `INB-CuaDi-Nhom-Truot4Canh` nâng LOD 350 theo mau-cua-di mục 6 (rev 2, 2026-12-11): `sinh-truot.mjs` thêm `canh: 4`, `node scripts/sinh-truot.mjs` rồi
  `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-Truot4Canh` → ĐẠT 29/29 ca; `kiem-ifa --co-gian` 12850 ca 0 chặn; `sinh-truot --so` #3, #10 TRÙNG; xem-truoc.png xem bằng mắt: đúng.
  Sửa theo người dùng: tay nắm chỉ 2 cánh giữa (đố tim cửa, mặt trước), bỏ tay nắm cánh biên; chạy lại ĐẠT 29/29, co giãn 0 chặn.
  xem-truoc mặt đứng/3D không thấy tay nắm mặt trước (+Y) → xác nhận ảnh nhìn từ phía -Y (cùng chuyện tay co #5).
  Bản cũ `family.rev1.json.bak`, `thu.rev1.json.bak`. Chờ duyệt: khuôn trên 6 nêm (bảng 6.2 ghi 2) + warn `Ntk <= 700`; mở thử InnoBIM.
- #35 `INB-CuaDi-Nhom-TruotGoc` mới (rev 1, 2026-12-11, cửa trượt góc 90° theo ảnh 1900+2100x2500, LOD 350 theo mau-cua-di mục 6, nền #3): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-TruotGoc` → ĐẠT 24/24 ca; `kiem-ifa --co-gian` 0 chặn; xem-truoc.png (+ BoTru-true) xem bằng mắt: đúng.
  Sửa theo người dùng: lanh tô chữ L 2 nhánh, bổ trụ ở 2 đầu ngoài (góc không trụ), khoét tường chủ tới góc ngoài tường; tường nhánh 2 giả định dày Tw, khuôn lùi Ek (chờ xác nhận).
  Nguồn sinh: `sinh-truot-goc.mjs` ở scratchpad (chưa lưu repo). Chờ: mở thử InnoBIM (nhánh 2 không khoét tường thứ hai; Space lật nhánh 2 ra sau), duyệt cách chia cánh (ảnh 900/950, family 925/915).
- #1 `INB-CuaDi-Nhom-1Canh` nâng LOD 350 theo mau-cua-di mục 6 (rev 3, 2026-12-11): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-1Canh` → ĐẠT, 21/21 ca; xem-truoc.png đúng (rev 2).
  rev 3: 24 tham số → hằng số (formula), sửa được còn 11 chiều dài + 9 bool + 7 vật liệu + 5 text; bỏ 4 rule chỉ theo hằng số.
  Bản cũ: `family.rev1.json.bak` (family/ bị gitignore). Bỏ rule `H > ...` (không xảy ra được trong min/max). Chờ duyệt hằng số phụ kiện nhôm (En 50, Ln 130, Zb1 250, Cbl 100) + mở thử InnoBIM.
- #5 `INB-CuaDi-Thep-ChongChay1Canh` nâng LOD 350 theo mau-cua-di mục 6 + DF-01 (rev 2, 2026-12-11): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Thep-ChongChay1Canh` → ĐẠT, 24/24 ca.
  Nguồn sinh: script tạm (chưa lưu repo) ghép từ #1 rev 3; bản cũ `family.rev1.json.bak`. Còn chờ: đo `TcA` tay đòn (đang 200 đề xuất), mở thử InnoBIM + Thử co giãn, xem-truoc không thấy tay co (mặt đứng nhìn từ -Y?).
  Đã duyệt (2026-12-11): W×H = phủ bì khuôn (900x2200); phụ kiện dạng bao; Ek 0; bổ trụ, nêm, ngạch ≤ 20. Sửa luôn lỗi Thử co giãn ô kính (Zk) bằng Rkt/Zkt/Ckt.
- #6 `INB-CuaDi-Thep-ChongChay2Canh` nâng LOD 350 (rev 2, 2026-12-11, theo ảnh 2 cánh 1100x2200 + mau-cua-di mục 6 + nền #5): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Thep-ChongChay2Canh` → ĐẠT, 32/32 ca; `--co-gian` 28514 ca 0 chặn; xem-truoc.png xem bằng mắt: đúng (hai tay co không thấy, như #5).
  Nguồn sinh: script tạm (chưa lưu repo, ghép từ #5 rev 2); bản cũ `family.rev1.json.bak`, `thu.rev1.json.bak`. W min 1000 → 1100. Chờ: mở thử InnoBIM; `TcA` 200 chưa đo; ảnh không có ô kính nên `OKinh` mặc định tắt.
- #7 `INB-CuaDi-Thep-Cuon` nâng LOD 350 (rev 2, 2026-12-11, theo ảnh cửa cuốn 2800x2400 + mau-cua-di mục 6): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Thep-Cuon` → ĐẠT, 17/17 ca; `--co-gian` 9909 ca 0 chặn; trục cuốn, mô tơ hình trụ; đã bỏ cửa thoát người (2026-12-11).
  Nguồn sinh: script tạm (chưa lưu repo; từ `family.rev1.json.bak`, `thu.rev1.json.bak`). Chờ duyệt: `Dh` 800 (đo từ ảnh, ước 800–950), `Hh` 400, hộp vỏ 2 mm; mở thử InnoBIM.
- #3 `INB-CuaDi-Nhom-Truot2Canh` nâng LOD 350 theo mau-cua-di mục 6 (rev 2, 2026-12-11): sửa `scripts/sinh-truot.mjs` (cờ `lod` chỉ cửa đi), `node scripts/sinh-truot.mjs` rồi
  `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-Truot2Canh` → ĐẠT 27/27 ca; `kiem-ifa --co-gian` 12769 ca 0 chặn; `sinh-truot --so` cửa sổ #10 TRÙNG (không đổi).
  Bản cũ `family.rev1.json.bak`. Khác #1: ghi ở mau-cua-di mục 6. Chờ duyệt thông số tay nắm (ke-hoach mục 5) + mở thử InnoBIM.
- #34 `INB-CuaDi-Nhom-2CanhKinhTren` (rev 2, 2026-12-11, theo mau-cua-di mục 6, nền từ #1): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-2CanhKinhTren` → ĐẠT, 31/31 ca; `kiem-ifa --co-gian` 12636 ca, 0 chặn; xem-truoc.png xem bằng mắt: đúng.
  Nguồn sinh: script tạm (chưa lưu repo); bản rev 1 `family.rev1.json.bak`. Chờ duyệt: Bc 80, Bd 100, Ht 220, tay nắm kéo 1000 (số đo từ ảnh, chưa có bản vẽ); mở thử InnoBIM. Bản cửa sổ `CuaSo/INB-CuaSo-Nhom-2CanhKinhTren` làm nhầm (ảnh là cửa đi): chờ người dùng quyết xoá.
#1–#12 (7 cửa đi, cửa sổ `INB-CuaSo-Nhom-1Canh`, `-MoHat`, `-Truot2Canh`, `-CoDinh`, `-LaSach`) #13 `INB-ThietBiVS-Kinh-VachTam` (family generic đầu tiên) và #14 `INB-ThietBiVS-Compact-VachNganWC`: đã viết, kiểm, đóng gói (2026-12-11); chờ người dùng mở thử trong InnoBIM.
Thông số cần duyệt, phần chưa có: [ke-hoach-family.md mục 5](docs/ke-hoach-trien-khai/ke-hoach-family.md). Cách dựng từng family: bảng mục 3 của
[mau-cua-di.md](docs/quy-uoc-chung/mau-cua-di.md), [mau-cua-so.md](docs/quy-uoc-chung/mau-cua-so.md).

- #33 `INB-CuaDi-Nhom-LaSach2Canh` rev 2 (2026-12-11, LOD 350 theo mau-cua-di mục 6, từ #1 rev 3 + 2 cánh + lá sách lồng): `node scripts/lam-family.mjs family/CuaDi/INB-CuaDi-Nhom-LaSach2Canh` → ĐẠT, 27/27 ca; `--co-gian` 12824 ca, 0 chặn; xem-truoc.png xem bằng mắt: đúng. Nguồn sinh: script tạm (chưa lưu repo). Lệch bảng 6.2: H min 1200, `Nc` 100–300, `Nd` 50–100 (cửa thấp), `En = Bc/2`, `Zn`/`Ztt` = min(1000, 0,6H). Chờ mở thử InnoBIM + duyệt số.

## File kết quả
- Nguồn: `family/<Nhom>/<Ten>/family.json` + `thu.json` + ảnh. `.ifa`: `dist/<Nhom>/<Ten>.ifa`, tạo lại tất cả bằng `node scripts/lam-family.mjs family`.
- Scripts (cách dùng ở AGENTS.md mục Lệnh): `kiem-ifa.mjs` (+ `kiem-lod350.mjs`, `thu-family.mjs`), `xem-truoc.mjs`, `dong-goi-ifa.mjs`, `lam-family.mjs` (cả 3 bước một lệnh), `sinh-truot.mjs` (sinh #3, #10).
  `ve-giai-thich.mjs` (2026-12-11, viết lại): hình giải thích vẽ từ khối thật (bộ dựng, chung `ve-khoi.mjs` với xem-truoc) + tường chủ bị khối rỗng của family khoét;
  số chú thích theo `giai-thich.json` cạnh family.json (#1 có, ra docs/quy-uoc-chung/hinh/cua-di-lod350.*). Family khác: viết giai-thich.json rồi chạy.
- Docs: `quy-uoc-family.md`, `tieu-chi-lod350.md`, `mau-cua-di.md`, `mau-cua-so.md`; `ke-hoach-family.md` (32 family, mục 5 chờ duyệt); `bao-cao-ket-qua.md` (trống).

## Đã kiểm chứng (2026-12-11)
- `kiem-ifa --co-gian` (mới, `scripts/co-gian.mjs`): `node scripts/kiem-ifa.mjs --co-gian family` → 14/14 ĐẠT, 546–10157 ca/family, 0 chặn, 3,3 s.
  Ca âm: bản sao #8 với min W 400 (scratchpad) → LỖI, bắt QT01 ở W 435 (×0,725) type 600x1200, đúng rule InnoBIM đã chặn (W 419,6).
- `xem-truoc --inst K=V`: #8 `--inst CungMo=true` → xem-truoc.CungMo-true.png, xem bằng mắt đúng (cung mở, tam giác); preview.png, xem-truoc.png không đổi byte;
  khoá lạ / bool sai / số sai → LỖI; thiếu `=` → exit 2. Vẽ lại không --inst: 2 ảnh trùng byte bản cũ.
- #3, #10 Truot2Canh: "Thử co giãn" InnoBIM (từng tham số dài 0,5→1,5 lần) bị rule `Kd >= 2*Td + Kt` chặn → Kd thành công thức `2*Td + Kt + 2*Kg`
  (tham số mới `Kg` gờ khuôn 5; Kd mặc định cửa đi 110, cửa sổ 100), bỏ rule đó. `lam-family` #3 ĐẠT 8/8, #10 ĐẠT 10/10.
  Mô phỏng co giãn (script tạm, chưa lưu repo): #3 0 chỗ; #10 còn 1 (W 600 < min 800 → rule cánh quá hẹp).
  Người dùng chạy Thử co giãn #3 trong InnoBIM: đạt (2026-12-11).
- #4 Truot4Canh: cùng lỗi (3 chỗ, rule Kd) → cùng cách sửa (Kg 5, Kd = 2*Td + Kt + 2*Kg = 110, bỏ rule); ca thu Td 60 → Kd 140.
  `lam-family` #4 ĐẠT 8/8; mô phỏng co giãn 26 ca: chỉ còn TS07 (bỏ qua), 0 rule chặn. Chờ người dùng thử lại trong InnoBIM.
- #6 ChongChay2Canh: Thử co giãn InnoBIM chặn ở W 1076,4 (rule "Ô kính quá rộng", cánh 488 < Rk+200). Sửa: kính dùng `Rkt = min(Rk, Bw-200)`,
  `Zkt = min(Zk, Hw-300)`, `Ckt = min(Ck, Hw-200-Zkt)`; 2 rule ô kính → warn. `lam-family` ĐẠT 13/13; mô phỏng co giãn (OKinh bật/tắt): chỉ còn W 700 < min 1000.
  #5 ChongChay1Canh: đã có `Zkt = min(Zk, H - Kb - 300 mm)`; `--co-gian` 0 chặn.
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
- ve-khoi.mjs tách từ xem-truoc: `xem-truoc --out` cả 14 family trước/sau tách: 28 PNG trùng byte. ve-giai-thich #1: ảnh xem bằng mắt đúng, `--kiem` ĐẠT;
  bản thử CuaSo-1Canh (giai-thich.json tạm ở scratchpad): vẽ được, 6 bộ phận; mã sai trong giai-thich.json → LỖI exit 1.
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
- Xong (2026-12-12, kiểm: `sinh-cua-quay --so` 5/5 TRÙNG, `sinh-truot --so` 6/6 TRÙNG, `lam-family family` 19/19 ĐẠT có co giãn):
  `lod350-cua.mjs` (module LOD 350 chung), `sinh-cua-quay.mjs` (#1, #5, #6, #33, #34), #35 vào `sinh-truot.mjs` (`goc: true`),
  `sinh-thu.mjs` (ca chuẩn 6.3; `--so` #1, #33, #34 khớp, #5/#6 thiếu ca "DaNguong tắt + Hn 30"), lam-family chạy `--co-gian` mặc định (`--bo-co-gian` bỏ).
- Còn: nối `sinh-truot.mjs` sang `lod350-cua.mjs` (lệch thứ tự khoá `Dn`, tip Hn/Ek/Hnt; `nemTren: 6` chưa kiểm) — chờ việc Truot6Canh (chat khác) xong.
- Chờ người dùng chốt: 3 rule bảng 6.2 không family nào có (`En + Rde/2 <= Bw/2`, `Zb3 + Cbl/2 <= H - Kb`, `Kc <= 15` cửa chống cháy);
  ca "DaNguong tắt + Hn 30" thêm vào #5/#6 hay bỏ khỏi sinh-thu; `sinh-thu --ghi` nên gộp (giữ ca tay) thay vì ghi đè.
- Lệch 6.2 giữ dạng tuỳ chọn: #33 Nc ≤ 300, Nd ≤ 100; #34 4 nêm trên; #5/#6 nẹp luôn bật, không mặt TimKhuon. #33 đọc `libs` từ CuaSo-LaSach.
- Còn sinh bằng script tạm (chưa lưu repo): #7 Cuon, #13 VachTam.

## Model đề xuất
- Family kiểu mới, script: Opus. Family theo mẫu đã chạy trơn (cùng kiểu): Sonnet.
