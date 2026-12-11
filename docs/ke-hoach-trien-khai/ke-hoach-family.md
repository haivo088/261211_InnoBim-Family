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
| 5 | INB-CuaDi-Thep-ChongChay1Canh | door | 900×2200, 1000×2200 | - |
| 6 | INB-CuaDi-Thep-ChongChay2Canh | door | 1400×2200, 1600×2200 | - |
| 7 | INB-CuaDi-Thep-Cuon | door | 3000×3000, 4000×3500 | - |
| 8 | INB-CuaSo-Nhom-1Canh (mở quay) | window | 600×1200, 800×1400 | - |
| 9 | INB-CuaSo-Nhom-MoHat | window | 600×600, 800×600 | - |
| 10 | INB-CuaSo-Nhom-Truot2Canh | window | 1200×1400, 1600×1400 | - |
| 11 | INB-CuaSo-Nhom-CoDinh | window | 1000×1500, 1500×2000 | - |
| 12 | INB-CuaSo-Nhom-LaSach | window | 600×600, 800×800 | - |
| 13 | INB-ThietBiVS-Kinh-VachTam | generic | thẳng 900, góc 900×900 | - |
| 14 | INB-ThietBiVS-Compact-VachNganWC | generic | buồng 900×1500 | - |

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

## 5. Chốt

- Đã chốt: tiền tố `INB`; thứ tự ưu tiên như mục 3.
- Còn mở: thư mục cho family `generic` (nội thất, vệ sinh, thiết bị): theo HangMuc của sheet
  (`NoiThat`, `ThietBiVeSinh`, `ThietBiChuyenDung`...) hay gom vào `MoHinh` như bản cài.
- Kích thước type ở mục 3 là đề xuất.
