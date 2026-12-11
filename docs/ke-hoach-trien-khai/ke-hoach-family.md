# Kế hoạch tạo family kiến trúc

Nguồn đối chiếu (2026-12-11): sheet `INB-Library_TimeSheet` (danh sách đã làm) và
thư viện có sẵn trong bản cài InnoBIM (`%LOCALAPPDATA%/InnoBIM/current/INB/Libraries`, 44 family).
Phạm vi: chỉ bộ môn Kiến trúc (KienTruc).

## 1. Quy ước áp dụng

Tên, thư mục, tham số: [quy-uoc-family.md](../quy-uoc-chung/quy-uoc-family.md). Quy trình: [AGENTS.md](../../AGENTS.md).
Xong mỗi family: ghi vào [bao-cao-ket-qua.md](bao-cao-ket-qua.md) (BoMon = KienTruc).

## 2. Đã có (không làm lại)

| Nhóm | Family |
|---|---|
| CuaDi | Go-1Canh, Go-2Canh (bản cài); Nhom-2CanhVach, Nhom-WC |
| CuaSo | Nhom-2Canh |
| LoMo | ChuNhat |
| LanCan | Kinh-TayVinInox, Thep-Luoi, Thep-SongDung |
| CauThang | BTCT-BacGach, BTCT-LienBac |
| VachKinh | CuongLuc-KhongKhung, KhungNhom-MatDung, VachNgan-KhungNhom, Nhom-MatDung |
| Tuong, San, Tran, Mai | các type tường/sàn/trần/mái trong bản cài |
| NoiThat, TuKe | 22 family (giường, tủ, bàn, ghế, kệ, sofa 3 chỗ, gương, quầy lễ tân, tủ bếp trên/dưới) |
| ThietBiVS, ThietBiCD | Lavabo chân đứng, tủ lạnh (KT); bồn cầu, chậu rửa, sen, bồn tắm... (CoDien) |

## 3. Cần làm

Trạng thái: `-` chưa làm · `Đ` đang làm · `X` xong (đã kiểm + mở thử trong InnoBIM).

### Ưu tiên 1: cửa và vệ sinh (có trong hầu hết dự án)

| # | Tên family | Mẫu | Type đề xuất (R×C, mm) | TT |
|---|---|---|---|---|
| 1 | INB-CuaDi-Nhom-1Canh | door | 800×2200, 900×2200 | Đ |
| 2 | INB-CuaDi-Kinh-2Canh (cường lực, bản lề sàn) | door | 1600×2400, 2000×2700 | Đ |
| 3 | INB-CuaDi-Nhom-Truot2Canh | door | 1600×2200, 2000×2400 | Đ |
| 4 | INB-CuaDi-Nhom-Truot4Canh | door | 3000×2400, 3600×2400 | Đ |
| 5 | INB-CuaDi-Thep-ChongChay1Canh | door | 900×2200, 1000×2200 | Đ |
| 6 | INB-CuaDi-Thep-ChongChay2Canh | door | 1100×2200, 1400×2200, 1600×2200 | Đ |
| 7 | INB-CuaDi-Thep-Cuon | door | 2800×2400 (mặc định, theo ảnh), 3000×3000, 4000×3500 | Đ |
| 8 | INB-CuaSo-Nhom-1Canh (mở quay) | window | 600×1200, 800×1400 | Đ |
| 9 | INB-CuaSo-Nhom-MoHat | window | 600×600, 800×600 | Đ |
| 10 | INB-CuaSo-Nhom-Truot2Canh | window | 1200×1400, 1600×1400 | Đ |
| 11 | INB-CuaSo-Nhom-CoDinh | window | 1000×1500, 1500×2000 | Đ |
| 12 | INB-CuaSo-Nhom-LaSach | window | 600×600, 800×800 | Đ |
| 13 | INB-ThietBiVS-Kinh-VachTam | generic | Thang-900, Goc-900x900 | Đ |
| 14 | INB-ThietBiVS-Compact-VachNganWC | generic | buồng 900×1500 | Đ |
| 35 | INB-CuaDi-Nhom-TruotGoc | góc 90° cố định, không trụ góc; nhánh 1 (W) trong tường chủ, nhánh 2 (W2) vuông góc về mặt trước (Space lật về sau); mỗi nhánh cánh cố định phía ngoài góc + cánh trượt phía trong, 2 cánh trượt gặp nhau ở góc, trượt ra xa góc; chia cánh quanh tim mỗi nhánh (ảnh ghi 900/950, 1050/1000: family ra 925/915, 1025/970 vì chồng mí 50); khuôn 50×110, ray dưới 50 (H 2500 = 50 + cánh 2400 + 50 như ảnh), cánh 45, đố 80, đố dưới 100, kính 8; tay nắm + đế khoá như #3 ở đố phía chồng mí mỗi cánh trượt, mặt trong góc; lanh tô chữ L 2 nhánh gối ở 2 đầu ngoài, bổ trụ ở 2 đầu ngoài (góc không trụ), đá ngưỡng chữ L; tường nhánh 2 giả định dày Tw, khuôn lùi Ek như nhánh 1 | nhánh 2 không khoét tường thứ hai (chỉ tường chủ bị khoét); góc khác 90°; góc bên trái (chưa có bool đổi bên); khoá góc, gioăng góc |
| 33 | INB-CuaDi-Nhom-LaSach2Canh (cửa nhôm lá sách 2 cánh, từ ảnh mẫu) | door | 1125×1400, 1200×1600 | Đ |
| 34 | INB-CuaDi-Nhom-2CanhKinhTren (cửa nhôm kính 2 cánh + ô kính cố định phía trên, từ ảnh mẫu) | door | 1400×2420, 1800×2520 | Đ |
| 35 | INB-CuaDi-Nhom-TruotGoc (cửa nhôm kính trượt góc 90°, 2 nhánh, từ ảnh mẫu) | door | 1900+2100×2500, 1600+1600×2400 | Đ |
| 36 | INB-CuaDi-Nhom-Truot3Canh (cửa nhôm kính 3 cánh trượt lồng, 3 ray, từ ảnh mẫu) | door | 2850×2600, 2400×2400, 3600×2600 | Đ |
| 37 | INB-CuaDi-Nhom-Truot6Canh (cửa nhôm kính 6 cánh trượt, 3 ray, từ ảnh mẫu 6125×3100; rev 1 2026-12-11) | door | 6125×3100, 4800×2700 | Đ |

### Ưu tiên 2: thiết bị và nội thất bổ sung

| # | Tên family | Mẫu | Type đề xuất | TT |
|---|---|---|---|---|
| 15 | INB-LoMo-Tron | opening | Ø100, Ø150, Ø200 | - |
| 16 | INB-ThietBiCD-Thep-ThangMay | generic | 450 kg, 750 kg, 1000 kg | - |
| 17 | INB-ThietBiCD-Inox-ChauRuaBep | generic | 1 hố, 2 hố | - |
| 18 | INB-ThietBiCD-Kinh-BepNau | generic | 2 vùng, 3 vùng | - |
| 19 | INB-ThietBiCD-Thep-MayHutMui | generic | 700, 900 | - |
| 20 | INB-ThietBiCD-Thep-MayGiat | generic | cửa trước 600×600 | - |
| 21 | INB-NoiThat-Go-BanAn (kèm ghế) | generic | 4 ghế, 6 ghế | - |
| 22 | INB-NoiThat-Vai-SofaGoc | generic | 2400×1600, 2800×1800 | - |
| 23 | INB-NoiThat-Vai-GheVanPhong | generic | 1 type | - |
| 24 | INB-NoiThat-Go-GiuongTang | generic | 1000×2000, 1200×2000 | - |
| 25 | INB-NoiThat-Vai-Rem | generic | theo rộng × cao | - |

### Ưu tiên 3: ngoại thất, cảnh quan và type bổ sung

| # | Tên family | Mẫu | Ghi chú | TT |
|---|---|---|---|---|
| 26 | INB-LamChanNang-Nhom-LamDung | generic | lam đứng, bước lam là tham số | - |
| 27 | INB-MaiSanh-Kinh-KhungThep | generic | mái kính sảnh | - |
| 28 | INB-CanhQuan-BTCT-BonCay | generic | chữ nhật, tròn | - |
| 29 | INB-CanhQuan-CayXanh | generic | cây bụi, cây thân gỗ | - |
| 30 | INB-CanhQuan-XeOTo | generic | xe 4 chỗ, 7 chỗ | - |
| 31 | INB-TuongKT-ThachCao | wall | vách 1 lớp, 2 lớp | - |
| 32 | Thêm type: TuongKT-Gach (100, 200), SanKT-Go, Tran-Nhom | wall/floor/ceiling | sửa family có sẵn → cần duyệt | - |

## 4. Việc phải làm trước

1. ~~Viết `scripts/dong-goi-ifa.mjs` (đóng gói .ifa).~~ Xong 2026-12-11.
2. Làm thử #1 `INB-CuaDi-Nhom-1Canh` hết quy trình (viết → kiểm → đóng gói → mở trong InnoBIM). Đã viết, kiểm, đóng gói; chờ mở thử.
3. Chạy trơn thì làm hàng loạt theo bảng (mỗi chat một nhóm).

## 5. Chờ duyệt (đã kiểm, chờ mở thử trong InnoBIM)

Mở thử: nạp `dist/<Nhom>/<Ten>.ifa` bằng "Nạp thư viện .ifa...", đặt vào tường, xem 3D / mặt bằng / mặt đứng, lật hướng, bật tắt bool hiển thị,
xem ảnh preview trong bảng thư viện. Lần đầu (#1): ghi lại cách nạp family. Đạt → TT = X, ghi [bao-cao-ket-qua.md](bao-cao-ket-qua.md), xoá dòng ở đây.

| # | Family | Thông số đề xuất cần duyệt | Chưa có |
|---|---|---|---|
| 1 | INB-CuaDi-Nhom-1Canh | Kb 50, Kd 70, Td 55, Bc 100, Bd 150, Tk 8 | |
| 2 | INB-CuaDi-Kinh-2Canh | Đã duyệt (2026-12-11): kính 12; khe cạnh/giữa/trên 5, dưới 10; kẹp 190×60×40; tay nắm 600 bản 32 hở 50, cách mép 80, tâm cao 1050. Cần duyệt: hộp bản lề sàn 300×100 sâu 60, đầu hộp ngang mép ngoài kính, bật tắt `HopBanLe` | khoét sàn cho hộp (hộp chồng lên sàn) |
| 3 | INB-CuaDi-Nhom-Truot2Canh | khuôn 50×110 (dày = 2 cánh + khe + gờ 5 mỗi bên), ray dưới 20, cánh 45, khe 2 ray 10, chồng mí 50, đố 80, đố dưới 100, kính 8. LOD 350 (rev 2): tay nắm đứng 150×20 nhô 30, đế khoá 40×200×10, tâm cao 1000, giữa đố ngoài; tay nắm chỉ mặt ngoài mỗi cánh (mặt kia tay nắm âm, không dựng); `Ek + Kd <= Tw` để warn | bánh xe, khoá chồng mí, chổi quét (LOD 400 / trong đố) |
| 36 | INB-CuaDi-Nhom-Truot3Canh | theo ảnh 2850×2600: khuôn 50 (ảnh), khuôn sâu 165 = 3 cánh 45 + 2 khe 10 + gờ 5×2, ray dưới 50 (đọc từ số 50 dưới chân ảnh), chồng mí 41 (suy từ ảnh: 3×944 − 2750 = 2×41), đố 80, đố dưới 100, kính 8; cánh 1 cố định ray sau, cánh 2, 3 trượt trái; tay nắm chỉ cánh 3 (đố sát khuôn phải, mặt trước); khuôn trên 6 nêm. Chưa rõ: số 25 ở đỉnh mặt cắt (đang hiểu là khe/đỉnh khuôn, H = 2600 phủ bì khuôn); 2850 là phủ bì khuôn hay lỗ tường | bánh xe, khoá chồng mí, chổi quét, bộ kéo cánh lồng (LOD 400 / trong đố) |
| 4 | INB-CuaDi-Nhom-Truot4Canh | như #3 (khuôn 50×110); type 3000x2400, 3600x2400. LOD 350 (rev 2): như #3; tay nắm chỉ 2 cánh giữa, ở đố tim cửa (mặt trước); cánh biên không tay nắm; khuôn trên 6 nêm, cảnh báo bước > 700 | bánh xe, khoá chồng mí, chổi quét (LOD 400 / trong đố) |
| 5 | INB-CuaDi-Thep-ChongChay1Canh | khuôn 50×110, gờ chặn 15, cánh 50, ô kính 300×500 đáy +1100 kính 20, tay co 280×60×50 cách bản lề 100, EI60 | |
| 6 | INB-CuaDi-Thep-ChongChay2Canh | như #5, 2 cánh bằng nhau; cảnh báo cỡ > 2000x2400 | cánh lệch (chính/phụ), nẹp che khe giữa, bộ điều phối cánh |
| 7 | INB-CuaDi-Thep-Cuon | cách lắp (áp mặt tường, ray ngoài lỗ); ray U 60×50 dày 2, lá 20, thanh đáy 60×40, hộp 400×800 dạng vỏ tôn 2 mm (Dh 800 đo từ ảnh, chờ duyệt). LOD 350 (rev 2): trục cuốn Ø300 + mô tơ Ø150×300 (hình trụ), 6 điểm neo mỗi ray (60×100×60), lanh tô, bổ trụ; cảnh báo W > 6000 | tay quay, bộ điều khiển, lò xo, nan lá, đá ngưỡng, vùng tiếp cận |
| 8 | INB-CuaSo-Nhom-1Canh | khuôn 50×70, cánh 55, đố cánh 70, kính 8, tay nắm 120 nhô 40; CungMo mặc định tắt; cảnh báo W > 900; xem Cao độ đáy lỗ 900 | bậu, lanh tô, bản lề phải (dùng lật hướng) |
| 9 | INB-CuaSo-Nhom-MoHat | như #8; bản lề trên, tay nắm nằm ngang giữa đố dưới; mặt bằng: hình chiếu cánh hất (CungMo, mặc định tắt) sâu Dm 150; cảnh báo H > 900 | bậu, lanh tô, bản lề ma sát / tay chống, cánh mở nghiêng trong 3D |
| 10 | INB-CuaSo-Nhom-Truot2Canh | khuôn 50×100 4 cạnh (dày = 2 cánh + khe + gờ 5 mỗi bên), cánh 40, khe 2 ray 10, chồng mí 40, đố cánh 60 (4 đố bằng nhau), kính 8; mũi tên trượt mặt bằng mặc định bật; cảnh báo cánh > 1200 | bậu, lanh tô, tay nắm / khoá chồng mí, lưới chống muỗi |
| 11 | INB-CuaSo-Nhom-CoDinh | khuôn 50×70 4 cạnh, kính 8 lắp thẳng vào khuôn (kính = lỗ − 2 bản khuôn); không ký hiệu mặt đứng; cảnh báo W > 2000, H > 2400 | bậu, lanh tô, nẹp kính / gioăng, chia ô bằng đố |
| 12 | INB-CuaSo-Nhom-LaSach | lá sách cố định (không mở); khuôn 50×70 4 cạnh; lá nhôm bản 80, dày 10, nghiêng 45° (mép ngoài thấp), bước 60, số lá tự tính (800: 11 lá, 600: 8 lá), dãy lá giữa khoảng thông thuỷ; mặt bằng: 1 nét dọc tim tường; cảnh báo lá > 1200, lá sâu hơn khuôn | lá kính lật (chỉnh góc), lưới chống côn trùng, bậu, lanh tô |
| 13 | INB-ThietBiVS-Kinh-VachTam | thư mục `family/ThietBiVS/` (tạm, theo tên family); gốc ở góc trong 2 tường (tường trái X=0, tường sau Y=0); kính cường lực 10; mặt trước tấm cố định + cánh 600 ở đầu phải, mở ra ngoài, bản lề kính-kính 90×50×25 ×2 cách đáy/đỉnh cánh 250, tay nắm 300 bản 20 nhô 40 hai mặt, cách mép 60, tâm cao 1050; nẹp U inox 20×20; khe 5, khe dưới cánh 10; cao 2000; cảnh báo cánh > 900 / < 550, góc < 800, kính < 8 | cung mở cánh trên mặt bằng (mẫu generic chưa có nét ký hiệu), gioăng / nẹp nam châm, thanh giằng, khay / gờ chắn nước, cánh lùa |
| 14 | INB-ThietBiVS-Compact-VachNganWC | thư mục `ThietBiVS` như #13; W tim-tim vách bên 900, sâu CS 1500 (tường sau → mặt trước), cao tấm 2000, khe chân 150, tấm compact 12; cửa 600 giữa buồng, mở vào, bản lề trái, khe 5; chân inox 40×40 ở chỗ vách bên gặp mặt trước (nhô trước mặt vách 14); nẹp U nhôm 25 dày 2; ray đỉnh 25×40; dùng chung vách: tắt VachTrai/VachPhai; vùng quét cánh là khối mỏng 10 (mẫu generic không có nét ký hiệu), mặc định tắt, có tính thể tích; đầu dãy hở góc T/2×T ở chỗ trụ cửa gặp vách bên | bản lề, khoá, móc áo; cánh mở ra / bản lề phải; buồng góc, buồng người khuyết tật |

## 6. Chốt

- Đã chốt: tiền tố `INB`; thứ tự ưu tiên như mục 3.
- Còn mở: thư mục cho family `generic` (nội thất, vệ sinh, thiết bị): theo HangMuc của sheet
  (`NoiThat`, `ThietBiVeSinh`, `ThietBiChuyenDung`...) hay gom vào `MoHinh` như bản cài.
- Kích thước type ở mục 3 là đề xuất.
