# InnoBim-Family: hướng dẫn cho AI

Mục tiêu: dùng AI tạo bộ thư viện family kiến trúc (.ifa) cho phần mềm InnoBIM,
theo quy ước thống nhất, kiểm được bằng máy.

InnoBIM là phần mềm riêng, không phải Revit. Family là file `.ifa` (ZIP chứa `family.json`).
`family.json` là mô tả khai báo (mặt, kích thước, khối, bảng type): AI viết trực tiếp, không qua Revit.

## Bản đồ thư mục

| Đường dẫn | Nội dung |
|---|---|
| `docs/quy-uoc-chung/quy-uoc-family.md` | Định dạng .ifa, nơi để file, nhóm, đặt tên, tham số |
| `docs/quy-uoc-chung/tieu-chi-lod350.md` | Tiêu chí LOD 350 và phần máy kiểm |
| `docs/quy-uoc-chung/mau-cua-di.md` | Cửa đi: mẫu door, khung chung, kiểu cửa → family mẫu, nét ký hiệu, ca thử |
| `docs/quy-uoc-chung/mau-cua-so.md` | Cửa sổ: mẫu window, chỗ khác cửa đi, kiểu cửa sổ → family mẫu |
| `docs/ke-hoach-trien-khai/ke-hoach-family.md` | Danh sách family cần làm, trạng thái |
| `docs/ke-hoach-trien-khai/bao-cao-ket-qua.md` | Ghi kết quả mỗi family làm xong |
| `INB-SharedParameter.json` | Tham số dùng chung (mã, tên, kiểu) |
| `family/<Nhom>/<Ten>/family.json` | Nguồn family do AI viết (một thư mục một family) |
| `family/<Nhom>/<Ten>/thu.json` | Ca thử hành vi của family (kiem-ifa tự chạy) |
| `scripts/` | Script kiểm tra, vẽ ảnh xem trước, đóng gói |
| `dist/<Nhom>/<Ten>.ifa` | .ifa đã đóng gói, cùng bố cục thư viện InnoBIM (`Libraries/<Nhom>/`) |
| `family/<Nhom>/<Ten>/preview.png`, `xem-truoc.png` | Ảnh do `xem-truoc.mjs` vẽ: preview gói vào .ifa; xem-truoc (mặt bằng, mặt đứng, 3D) để duyệt, không gói |

## Quy trình một family

1. Chọn mẫu (template) và đọc một family mẫu cùng loại (cửa đi: đọc [mau-cua-di.md](docs/quy-uoc-chung/mau-cua-di.md), cửa sổ: [mau-cua-so.md](docs/quy-uoc-chung/mau-cua-so.md), rồi một family ở bảng mục 3).
2. Viết `family/<Nhom>/<Ten>/family.json` theo [quy-uoc-family.md](docs/quy-uoc-chung/quy-uoc-family.md).
3. Viết `thu.json` cạnh family.json (định dạng ở đầu `scripts/thu-family.mjs`; mẫu: `family/CuaDi/INB-CuaDi-Nhom-1Canh/thu.json`).
   Kiểm: `node scripts/kiem-ifa.mjs family/<Nhom>/<Ten>/family.json` → sửa tới khi ĐẠT mọi type và mọi ca thử.
4. Vẽ ảnh: `node scripts/xem-truoc.mjs family/<Nhom>/<Ten>/family.json`; xem `xem-truoc.png` thấy hình sai thì sửa trước khi mở InnoBIM.
   Sửa family.json thì vẽ lại (preview.png giữ mã băm family.json; khác mã thì LD18 báo ảnh cũ).
5. Đóng gói .ifa → người dùng mở thử trong InnoBIM, duyệt → đưa vào thư viện chung.
6. Ghi một dòng vào `bao-cao-ket-qua.md`, cập nhật cột TT trong `ke-hoach-family.md`.

Vai trò: AI viết và sửa theo báo lỗi · script kiểm cấu trúc, công thức, quy tắc, dựng hình mọi type ·
người duyệt danh mục, thông số và xem hình trong InnoBIM.

## Nguyên tắc

- Hình học bám mặt tham chiếu + kích thước gắn tham số; không ghi toạ độ cứng.
- Đơn vị trong file: mm, độ.
- Không chép đè thư viện trong bản cài hay `C:\ProgramData\InnoPro`: đề xuất → duyệt → chép, có bản lưu.
- Không đưa dữ liệu dự án ra ngoài công ty.

## Lệnh

- Family trượt 2 cánh (cửa đi, cửa sổ) sinh từ một bộ cánh chung: `node scripts/sinh-truot.mjs [<Ten>] [--so]` (sửa script, không sửa family.json tay;
  `--so`: chỉ so với family.json đang có, khác → exit 1). Rồi chạy lam-family.
- Trọn bước 3–5 một lệnh: `node scripts/lam-family.mjs <family.json|thư mục>` → vẽ ảnh, kiểm `--lod350` (gồm thu.json), đóng gói, kiểm .ifa;
  mỗi family một dòng ĐẠT/LỖI (lỗi: in phần cuối của bước hỏng). Chỉ nhận family trong `family/<Nhom>/<Ten>/` của repo.
- Kiểm: `node scripts/kiem-ifa.mjs <file.ifa|family.json|thư mục>` (Node ≥18; dùng bộ dựng trong bản cài InnoBIM,
  đổi chỗ bằng biến `INNOBIM_VIEWER`). Thêm `--lod350`: tiêu chí LD7, LD10, LD16, LD18 tính là lỗi.
  Cờ lạ → `Tham số lạ`, thoát mã 2. Thư mục: chỉ kiểm `family.json` và `*.ifa` (bỏ qua `assets/`, `node_modules/`, thư mục bắt đầu bằng dấu chấm).
  Có `thu.json` cạnh family.json thì chạy luôn các ca thử; ca sai tính là lỗi (nên đóng gói cũng bị chặn).
  `cases` phải là mảng không rỗng; khoá lạ tính là lỗi; phần tử trong family lồng viết `<nestId>.<k>.<id>`.
- Vẽ ảnh xem trước: `node scripts/xem-truoc.mjs <family.json|thư mục>` → `preview.png` (256×256, 3D) và `xem-truoc.png`
  (mặt bằng cắt ở +1200, mặt đứng trước, 3D, kích thước bao) cạnh family.json. `--type <tên>`, `--cat <mm>` (≤0: không cắt);
  file .ifa cần `--out <thư mục>`. Nét xanh dương = ký hiệu 2D, vùng xám đậm trên mặt bằng = phần bị cắt.
- Đóng gói .ifa: `node scripts/dong-goi-ifa.mjs <family.json|thư mục>` → `dist/<Nhom>/<Ten>.ifa`
  (kiểm trước, family LỖI thì không gói; `--out <thư mục>` → `<thư mục>/<Nhom>/<Ten>.ifa`, `--bo-kiem`, `--lod350`; không ghi vào bản cài/ProgramData).
  Family không nằm ở `family/<Nhom>/<Ten>/` thì bị từ chối, trừ khi có `--out` (khi đó ghi `<thư mục>/<Ten>.ifa`).
  Ngày trong ZIP cố định: cùng nguồn → cùng byte.
