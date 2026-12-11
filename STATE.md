# STATE (ghi đè, ≤50 dòng)

## Đang làm
#1 `INB-CuaDi-Nhom-1Canh`, #2 `INB-CuaDi-Kinh-2Canh`, #3 `INB-CuaDi-Nhom-Truot2Canh`, #4 `INB-CuaDi-Nhom-Truot4Canh`: đã viết, kiểm, đóng gói (2026-12-11). Chờ người dùng mở thử trong InnoBIM.

## File kết quả
- `docs/quy-uoc-chung/quy-uoc-family.md`: định dạng .ifa + quy ước (gộp từ dinh-dang-ifa, quy-uoc-family).
- `docs/quy-uoc-chung/tieu-chi-lod350.md`: tiêu chí LOD 350 (18 mục chung + theo nhóm).
- `docs/ke-hoach-trien-khai/ke-hoach-family.md`: 32 family cần làm; `bao-cao-ket-qua.md`: bảng kết quả.
- `scripts/kiem-ifa.mjs`: kiểm .ifa/family.json bằng bộ dựng InnoBIM; `--lod350` dùng `scripts/kiem-lod350.mjs`.
- `family/CuaDi/INB-CuaDi-Nhom-1Canh/family.json` (dựa trên mẫu Go-1Canh; thêm đố cánh Bc/Bd, kính Tk, bool `CungMo` bật tắt cung mở, text `HangSX`) → `dist/CuaDi/INB-CuaDi-Nhom-1Canh.ifa` từ `node scripts/dong-goi-ifa.mjs family/CuaDi/INB-CuaDi-Nhom-1Canh/family.json --lod350`.
- `family/CuaDi/INB-CuaDi-Kinh-2Canh/family.json` (kính cường lực không khung, bản lề sàn: 2 tấm kính, 4 kẹp inox, 2 tay nắm 2 mặt; cung mở trước `CungMo` + cung sau `Mo2Chieu`; hộp bản lề sàn không dựng) → `dist/CuaDi/INB-CuaDi-Kinh-2Canh.ifa` từ `node scripts/dong-goi-ifa.mjs family/CuaDi/INB-CuaDi-Kinh-2Canh/family.json --lod350`.
- `family/CuaDi/INB-CuaDi-Nhom-Truot2Canh/family.json` (khuôn 3 cạnh + ray dưới `Hr`; cánh trái ray sau, cánh phải ray trước, chồng mí `Ch`; mỗi cánh 4 đố + kính; cánh hiện trên mặt bằng ở vị trí đóng; mũi tên trượt mặt bằng bật tắt `KyHieuTruot`, mặt đứng luôn hiện) → `dist/CuaDi/INB-CuaDi-Nhom-Truot2Canh.ifa` từ `node scripts/dong-goi-ifa.mjs family/CuaDi/INB-CuaDi-Nhom-Truot2Canh/family.json --lod350`.
- `family/CuaDi/INB-CuaDi-Nhom-Truot4Canh/family.json` (cùng khoá tham số #3; 2 cánh biên ray sau, 2 cánh giữa ray trước trượt ra 2 bên, `Bw = (W - 2Kb + 2Ch)/4`; 4×(4 đố + kính); mũi tên 2 cánh giữa) → `dist/CuaDi/INB-CuaDi-Nhom-Truot4Canh.ifa` từ `node scripts/dong-goi-ifa.mjs family/CuaDi/INB-CuaDi-Nhom-Truot4Canh/family.json --lod350`.
- `scripts/thu-family.mjs` + `family/<Nhom>/<Ten>/thu.json`: ca thử hành vi (ok/error/warn/show/hide/value/plane/size), kiem-ifa tự chạy. Thay `thu-cua.mjs`.
- `scripts/xem-truoc.mjs`: dựng khối bằng InnoFamilySolid (manifold) → `preview.png` 256×256 (3D) + `xem-truoc.png` (mặt bằng cắt +1200 | mặt đứng | 3D). `kiem-ifa` thêm LD18 (có preview, PNG, ≤200 KB, mã băm family.json trong preview khớp).
- `scripts/dong-goi-ifa.mjs`: kiểm rồi gói family.json (+preview.png, assets/) thành `dist/<Nhom>/<Ten>.ifa` (`--out X` → `X/<Nhom>/`) bằng `InnoFamilyZip.pack`, đọc lại so byte.

## Đã kiểm chứng (2026-12-11)
- `node scripts/kiem-ifa.mjs "%LOCALAPPDATA%/InnoBIM/current/INB/Libraries"` → 44/44 family mẫu ĐẠT. File sửa sai: bắt được lỗi mặt chưa khai (BD02), type dưới min (TS07), vi phạm quy tắc (QT01).
- `dong-goi-ifa.mjs`: giải nén 44 .ifa mẫu ra scratchpad → gói lại → nội dung trùng 44/44, kiem-ifa 44/44 ĐẠT; family hỏng bị bỏ (KT01); gói lại không đổi nguồn → cùng byte. Chặn ghi vào ProgramData: chưa chạy thử thật.
- `kiem-ifa.mjs --lod350` thư viện bản cài → 39/44 (5 thiếu thật: VachKinh×3, LanCan-Thep-Luoi, MoHinh-BeMay); family hỏng thử → bắt đủ 9 mục.
- thu.json cửa 1 cánh: 6/6 ca đạt; bản sửa sai cố ý → bắt 5 lỗi, exit 1, dong-goi-ifa bỏ không gói; thư mục `family` và 44 family mẫu vẫn ĐẠT (thu.json không bị đọc nhầm là family).
- INB-CuaDi-Nhom-1Canh: `kiem-ifa --lod350` ĐẠT 2/2 type (family.json và .ifa). Thử bằng InnoFamily.evaluate: kính 800x2200 rộng 500, cao 150→2050 mm; CungMo=false ẩn cung; W=600+Bc=150, Tk=Td=30 bị chặn (QT01); Tw=60 cảnh báo. Cách truyền giá trị: `evaluate(F,{type, typeValues:{..}, inst:{..}})`.
- xem-truoc (2026-12-11): cửa 1 cánh vẽ đúng (cung mở, tam giác mở, kính); 44/44 family mẫu vẽ được (`--out` scratchpad, 11 s), preview 0.9–7.4 KB; xem bằng mắt: cửa, cầu thang LienBac. LD18: thiếu ảnh / ảnh cũ đều bị bắt; thư viện `--lod350` còn 5/44 (39 không có preview). Gói lại cửa có preview → .ifa ĐẠT `--lod350`.
- Sửa 10 lỗi review scripts (2026-12-11): BOM, cờ lạ, lọc thư mục, thu.json sai dạng/family lồng, LD7 chỉ xét biểu thức, LD18 theo mã băm, ZIP ngày cố định, dong-goi chặn sai thư mục. Kiểm: fixture trước/sau từng lỗi; 44 family mẫu kết quả và ảnh không đổi; gói 2 lần cùng byte.
- INB-CuaDi-Kinh-2Canh (2026-12-11): `kiem-ifa --lod350` ĐẠT 2/2 type, thu.json 9/9 ca (family.json và .ifa); `kiem-ifa family --lod350` 2/2 ĐẠT; xem-truoc.png xem bằng mắt: đúng. Truot2Canh, Truot4Canh: `kiem-ifa --lod350` ĐẠT 2/2 type, thu.json 8/8 ca mỗi family; .ifa ĐẠT; `kiem-ifa family --lod350` 4/4 ĐẠT; xem-truoc.png xem bằng mắt: đúng.

## Đã chốt
- Tiền tố `INB`; thứ tự ưu tiên theo ke-hoach-family mục 3; family mới để ở `family/<Nhom>/<Ten>/`.

## Lỗi / câu hỏi tồn tại
- Cách InnoBIM nạp family mới (2026-12-11, chỉ từ chuỗi trong InnoBIM.dll, chưa thử trên giao diện): nút "Nạp thư viện .ifa..." chọn tệp ở thư mục bất kỳ (hoặc kéo thả) nạp vào dự án; `ProgramData\InnoPro\INB\Libraries` là thư viện hệ thống chép từ bản cài, liệt kê trong `.innobim-system.json`, InnoBIM báo "chỉ đọc, chọn thư mục khác (thư viện của bạn, của công ty)". Chưa rõ: bảng thư viện có thêm được thư mục công ty không; tệp lạ trong ProgramData có bị xoá khi cập nhật không.
- Thư mục cho family `generic`: `MoHinh` hay theo HangMuc: chờ chốt.
- `INB-SharedParameter.json`: tham số `H` đang `data: text` (nghi phải là length); cách gắn `sid` vào family.json chưa rõ.
- KB công ty (agentbus) chưa kết nối được.

## Bước tiếp
1. Người dùng xem `family/CuaDi/INB-CuaDi-Nhom-1Canh/xem-truoc.png`, rồi nạp `dist/CuaDi/INB-CuaDi-Nhom-1Canh.ifa` bằng "Nạp thư viện .ifa..." (xem có hiện ở bảng thư viện không) (xem cả ảnh preview trong thư viện): đặt vào tường, xem 3D/mặt bằng/mặt đứng, lật hướng, tắt CungMo; ghi cách nạp family.
2. Duyệt thông số đề xuất #1 (Kb 50, Kd 70, Td 55, Bc 100, Bd 150, Tk 8). Đạt → TT = X, ghi bao-cao-ket-qua.
3. Như bước 1 với #2 `dist/CuaDi/INB-CuaDi-Kinh-2Canh.ifa`; duyệt thông số #2 (kính 12, khe cạnh/giữa/trên 5, khe dưới 10, kẹp 190×60×40, tay nắm 600 bản 32 hở 50 cách mép 80 tâm cao 1050). Đạt → TT = X.
4. Như bước 1 với #3 `dist/CuaDi/INB-CuaDi-Nhom-Truot2Canh.ifa`; duyệt thông số #3 (khuôn 50×100, ray dưới 20, cánh dày 45, khe 2 ray 10, chồng mí 50, đố 80, đố dưới 100, kính 8). Đạt → TT = X. Tương tự #4 `dist/CuaDi/INB-CuaDi-Nhom-Truot4Canh.ifa` (cùng thông số #3, type 3000x2400, 3600x2400). Đạt → TT = X, làm #5.

## Cần đóng gói
- Family nhiều phần lặp (4 cánh): #4 sinh family.json bằng script Node tạm (scratchpad, không lưu repo). Nếu lặp lại (cửa sổ trượt, vách): đưa thành `scripts/` sinh family.

## Model đề xuất
- Family đầu tiên, script đóng gói: Opus. Tạo hàng loạt theo mẫu đã chạy trơn: Sonnet.
