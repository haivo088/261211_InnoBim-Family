# Mẫu cửa đi (template `door`): cách viết family

Đọc file này trước khi viết một cửa đi mới; sau đó chỉ đọc MỘT family cùng kiểu ở bảng mục 3.
Quy ước chung: [quy-uoc-family.md](quy-uoc-family.md). Nguồn: `viewer/js/family/templates/door.json` (bản cài) và 4 family đã làm.

## 1. Mẫu door cho sẵn

- Mặt có sẵn, không khai lại: `TimCua` (x = 0, tim lỗ), `TimTuong` (y = 0, tim tường), `Nguong` (z = 0, đáy lỗ).
- Đặt vào tường (`hosts: wall`), `hostParam: "Tw"`: phải có tham số instance `Tw`. `flip: true`: Space lật hướng mở.
- `lines[].sub` chỉ có: `leaf` (cánh trên mặt bằng), `swing` (cung mở / ký hiệu thao tác, mặt bằng), `elev` (ký hiệu mặt đứng, view `front`).
- Hướng: +Y là mặt trước (phía cánh mở ra, `KhuonTruoc`); mặt đứng: +X bên phải hình (theo xem-truoc.png).
- Tham số có sẵn (không khai): `sill` cao độ đáy lỗ, `facing`, `mark`, `typeMark`, `desc`.

## 2. Khung chung mọi cửa (chép nguyên rồi sửa default)

- Tham số: `W`, `H` (type, có min/max); `Tw` (instance, 50–2000); `Lv` (type, 20); `Tv = Tw + 2 * Lv` (instance, công thức);
  vật liệu `MatKhung`/`MatKinh`/`MatPhuKien` (type, data material); `HangSX` (text, group "Nhận diện", default "Chung"); bool hiển thị (instance, group "Hiển thị").
- Mặt: `Trai`, `Phai`, `Dinh` (strong); còn lại weak. Kích thước: `d1 Trai→Phai = W`, `d2 eq [Trai, TimCua, Phai]`, `d3 Nguong→Dinh = H`,
  `dk1 KhoetSau→KhoetTruoc = Tv`, `dk2 eq [KhoetSau, TimTuong, KhoetTruoc]`. Lớp đối xứng theo bề dày: cặp mặt + `eq [.., TimTuong, ..]`.
- Khối khoét: `kind void`, profile `Trai/Phai × Nguong/Dinh`, `cuts: "host"`.
- Khuôn nhôm: 3 khối `KhuonTrai_`, `KhuonPhai_`, `KhuonTren` (bản `Kb`, sâu `Kd`); không ngưỡng (cửa trượt thêm `RayDuoi` cao `Hr`).
- Cánh khung nhôm: 4 đố (đứng `Bc`, trên `Bc`, dưới `Bd`) + kính `Tk` nằm giữa bề dày cánh (`Lk = (Td - Tk) / 2`, công thức).
- Kích thước suy ra (bề rộng cánh...) viết thành tham số công thức (`Bw`, `Bc`, `Hc`), dùng được trong dims, nét, rules.

## 3. Theo kiểu cửa

| Kiểu | Family mẫu | Khác khung chung |
|---|---|---|
| Mở quay 1 cánh | `CuaDi/INB-CuaDi-Nhom-1Canh` | Khối cánh `show: {plan: false}`; nét `leaf` cánh mở 90° (`closed: true`), `swing` cung `arc` tâm bản lề `dir: ccw` (bản lề trái), bật tắt `CungMo`; `elev` tam giác đỉnh về phía bản lề |
| Mở quay 2 cánh, kính bản lề sàn | `CuaDi/INB-CuaDi-Kinh-2Canh` | Không khuôn; cánh phải `dir: cw`; mở 2 chiều: thêm cung phía sau (`d` âm theo Y), bật tắt `Mo2Chieu`; kẹp + tay nắm 2 mặt; hộp bản lề sàn dưới `Nguong` (mặt `HopDay` = −Dh), bật tắt `HopBanLe` |
| Mở quay 1 cánh, thép chống cháy | `CuaDi/INB-CuaDi-Thep-ChongChay1Canh` | Khuôn thép Z + gờ chặn `Gc` phía sau; cánh đặc phẳng mặt trước khuôn; ô kính bool type `OKinh` (cánh chia 4 phần, `when`); tay co mặt trước |
| Mở quay 2 cánh, thép chống cháy | `CuaDi/INB-CuaDi-Thep-ChongChay2Canh` | Như 1 cánh, 2 cánh bằng nhau `Bw = (W - 2 * Kb) / 2` gặp ở `TimCua`; tim cánh `TamTrai`/`TamPhai` (`eq`) để canh ô kính; tay co mỗi cánh phía bản lề |
| Trượt 2 cánh | `CuaDi/INB-CuaDi-Nhom-Truot2Canh` | 2 ray: cánh trái ray sau, cánh phải ray trước, chồng mí `Ch` quanh `TimCua`; khuôn dày theo cánh `Kd = 2 * Td + Kt + 2 * Kg` (công thức, `Kg` gờ khuôn: thử co giãn không bị rule chặn); cánh HIỆN trên mặt bằng (vị trí đóng); mũi tên `swing` ngoài khuôn (bật tắt `KyHieuTruot`) + mũi tên `elev`. Sinh bằng `scripts/sinh-truot.mjs` (chung với cửa sổ trượt) |
| Cuốn thép | `CuaDi/INB-CuaDi-Thep-Cuon` | Lắp áp mặt trước tường (Space lật mặt), ray/lá/hộp bám `MatTruoc` = Tw/2: 2 ray U ngoài lỗ, lá cuốn `Tl` giữa rãnh ray, thanh đáy trong lỗ, hộp `Hh×Dh` trên đỉnh lỗ; nét bao hộp mặt bằng bật tắt `KyHieuHop`, mũi tên cuốn lên mặt đứng; trục, mô tơ không dựng |
| Trượt 4 cánh | `CuaDi/INB-CuaDi-Nhom-Truot4Canh` | 2 cánh biên ray sau, 2 cánh giữa ray trước, `Bw = (W - 2 * Kb + 2 * Ch) / 4`; mặt đặt tên `C1..C4`; khuôn `Kd` công thức như #3 |

## 4. Nét ký hiệu (`lines[].path`)

- Điểm: `["MatX", "MatY"]` (giao 2 mặt; mặt bằng: x,y; mặt đứng: x,z), hoặc `{"at": [..], "d": ["dx", "dy"]}` (dời theo biểu thức).
- Cung: `{"arc": {"c": [tâm], "dir": "ccw"|"cw"}}` giữa điểm trước và điểm sau.
- Mũi tên: một đường gãy đuôi → mũi → ngạnh 1 → mũi → ngạnh 2; cỡ theo tham số (`Bc / 2`, `Kb`), không ghi số mm (LD7).

## 5. Quy tắc và ca thử (`thu.json`)

- Mỗi rule error: chặn hình vô lý (cánh quá hẹp, kính ≥ cánh, khuôn không đủ dày). Mỗi rule warn: vượt thông dụng (tường mỏng hơn khuôn, cánh quá rộng/nặng).
- Trước khi viết ca thử, tính tay: mỗi rule phải XẢY RA ĐƯỢC trong khoảng min/max của tham số; không được thì sửa min/max hoặc bỏ rule.
- Ca tối thiểu: type mặc định (`ok`, `noWarn`, `show` đủ khối và nét, `size` kính, `value` tham số công thức, `plane` mặt chính);
  type thứ hai (`size`); mỗi bool hiển thị (`hide` + `show`); mỗi rule error một ca `ok: false`; mỗi rule warn một ca `ok: true` + `warn`.
- Số mong đợi tính từ chuỗi kích thước; kiem-ifa báo sai là sửa family hoặc sửa phép tính, không sửa số cho khớp.
