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
- Cửa đi LOD 350: danh mục bộ phận + căn cứ ở mục 6.0; phần tiếp giáp, phụ kiện ở mục 6.1–6.3.
  Có mục 6 thì khuôn đứng trên `MatDa` (không phải `Nguong`), khối khoét theo lỗ chờ `Lo*` (không phải `Trai`/`Phai`/`Dinh`) như các family cũ.

## 3. Theo kiểu cửa

| Kiểu | Family mẫu | Khác khung chung |
|---|---|---|
| Mở quay 1 cánh | `CuaDi/INB-CuaDi-Nhom-1Canh` | Khối cánh `show: {plan: false}`; nét `leaf` cánh mở 90° (`closed: true`), `swing` cung `arc` tâm bản lề `dir: ccw` (bản lề trái), bật tắt `CungMo`; `elev` tam giác đỉnh về phía bản lề |
| Mở quay 2 cánh, kính bản lề sàn | `CuaDi/INB-CuaDi-Kinh-2Canh` | Không khuôn; cánh phải `dir: cw`; mở 2 chiều: thêm cung phía sau (`d` âm theo Y), bật tắt `Mo2Chieu`; kẹp + tay nắm 2 mặt; hộp bản lề sàn dưới `Nguong` (mặt `HopDay` = −Dh), bật tắt `HopBanLe` |
| Mở quay 1 cánh, thép chống cháy | `CuaDi/INB-CuaDi-Thep-ChongChay1Canh` | Khuôn thép Z + gờ chặn `Gc` phía sau; cánh đặc phẳng mặt trước khuôn; ô kính bool type `OKinh` (cánh chia 4 phần, `when`); tay co mặt trước |
| Mở quay 2 cánh, thép chống cháy | `CuaDi/INB-CuaDi-Thep-ChongChay2Canh` | Như 1 cánh (LOD 350 rev 2), 2 cánh bằng nhau `Bw = (W - 2 * Kb) / 2` gặp nhau ở `TimCua`; tim cánh `TimCanhTrai`/`TimCanhPhai` (`eq`) để canh ô kính; tay co + tay đòn, bản lề mỗi cánh phía ngoài; tay nắm mỗi cánh phía tim cửa |
| Mở quay 2 cánh, nhôm lá sách | `CuaDi/INB-CuaDi-Nhom-LaSach2Canh` | Như #1 nhôm (có mục 6) nhân đôi: 2 cánh bằng nhau `Bw = (W - 2 * Kb) / 2`, mỗi cánh đố trên/dưới + lá nhôm nghiêng cố định (family lồng `206b72…`, mảng theo z, `SoLa` tự tính); `Hl`, `SoLa`, `Zl` là instance (theo `Hnt`); tay nắm, bản lề, thanh thoát hiểm mỗi cánh một bộ; `Btt = W - 2 * Kb - 2 * Td` |
| Mở quay 2 cánh, nhôm lá sách chia 2 vùng | `CuaDi/INB-CuaDi-Nhom-LaSach2CanhDoGiua` | Như #33, thêm đố ngang giữa `Bg` chia mỗi cánh 2 vùng lá: dưới `Hv1`, trên `Hl = Hw - Bd - Bdt - Hv1 - Bg`; đố trên riêng `Bdt`; mỗi vùng 1 dãy lá lồng (`SoLa1`/`Zl1` dưới, `SoLa`/`Zl` trên); `Bw` warn > 900; rule error `Hl >= 100` |
| Trượt 2 cánh | `CuaDi/INB-CuaDi-Nhom-Truot2Canh` | 2 ray: cánh trái ray sau, cánh phải ray trước, chồng mí `Ch` quanh `TimCua`; khuôn dày theo cánh `Kd = 2 * Td + Kt + 2 * Kg` (công thức, `Kg` gờ khuôn: thử co giãn không bị rule chặn); cánh HIỆN trên mặt bằng (vị trí đóng); mũi tên `swing` ngoài khuôn (bật tắt `KyHieuTruot`) + mũi tên `elev`. Sinh bằng `scripts/sinh-truot.mjs` (chung với cửa sổ trượt; phần LOD 350 mục 6 chỉ bật cho cửa đi: cờ `lod` trong `MAU`) |
| Cuốn thép | `CuaDi/INB-CuaDi-Thep-Cuon` | Lắp áp mặt trước tường (Space lật mặt), ray/lá/hộp bám `MatTruoc` = Tw/2: 2 ray U ngoài lỗ, lá cuốn `Tl` giữa rãnh ray, thanh đáy trong lỗ, hộp `Hh×Dh` trên đỉnh lỗ; nét bao hộp mặt bằng bật tắt `KyHieuHop`, mũi tên cuốn lên mặt đứng. LOD 350 (rev 2): hộp vỏ 5 tấm chứa trục + mô tơ hình trụ, 6 điểm neo mỗi ray `NeoRay`, lanh tô, bổ trụ |
| Trượt 3 cánh lồng (3 ray) | `CuaDi/INB-CuaDi-Nhom-Truot3Canh` | Cánh 1 cố định ray sau sát khuôn trái, cánh 2 ray giữa (đối xứng qua `TimCua`), cánh 3 ray trước sát khuôn phải; `Bw = (W - 2 * Kb + 2 * Ch) / 3`, `Kd = 3 * Td + 2 * Kt + 2 * Kg`; mặt y thêm `CanhGiua1/2`, `KinhGiua1/2`; `Btt = W - 2 * Kb - Bw`; tay nắm chỉ cánh 3 (mặt trước); khuôn trên 6 nêm (`Ntk`). Sinh bằng `sinh-truot.mjs` (`canh: 3`) |
| Trượt 4 cánh | `CuaDi/INB-CuaDi-Nhom-Truot4Canh` | 2 cánh biên ray sau, 2 cánh giữa ray trước, `Bw = (W - 2 * Kb + 2 * Ch) / 4`; mặt đặt tên `C1..C4`; khuôn `Kd` công thức như #3. Sinh bằng `scripts/sinh-truot.mjs` (`canh: 4` trong `MAU`, LOD 350 như #3) |
| Trượt 6 cánh (3 ray) | `CuaDi/INB-CuaDi-Nhom-Truot6Canh` | Cánh 1, 6 ray sau sát khuôn, cánh 2, 5 ray giữa kề cánh biên (không chồng), cánh 3, 4 ray trước gặp nhau ở `TimCua`, chồng lên cánh giữa `Ch` (83); `Bw = (W - 2 * Kb + 2 * Ch) / 6`, `Kd` như #36; `Btt = W - 2 * Kb - 4 * Bw`; tay nắm cánh 3, 4 ở đố tim cửa (mặt trước); số nêm theo cửa: `nv: 5` đứng, `nh: 10` trên (bước ≤ 700). Sinh bằng `sinh-truot.mjs` (`canh: 6`) |
| Trượt góc 90° (2 nhánh) | `CuaDi/INB-CuaDi-Nhom-TruotGoc` | Nhánh 1 theo X trong tường chủ (`Trai`→`Phai` = `W`, `Phai` = mặt ngoài góc), nhánh 2 theo Y về mặt trước, `KhuonSau`→`Dau2` = `W2`; lớp bề dày nhánh 2 là mặt trục x (`K2Trong`, `C2S1`…), khối nhánh 2 đùn theo X (profile mặt y × z). Mỗi nhánh cánh cố định ray ngoài góc + cánh trượt ray trong, chồng mí quanh tim nhánh (`TimCua`, `Tim2`); 2 cánh trượt gặp nhau ở góc, không trụ góc. Tường nhánh 2 giả định (`MatTuong2Trong`/`MatTuong2Ngoai`, dày `Tw`, lùi `Ek`); lanh tô, đá ngưỡng chữ L; bổ trụ chỉ 2 đầu ngoài (`TruTrai`, `TruDau2`), góc không trụ; khối khoét tường chủ tới `MatTuong2Ngoai`. Sinh bằng script tạm (chưa lưu repo) |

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

## 6. Cửa đi LOD 350: bộ phận, tiếp giáp, lắp dựng

Mục đích: bộ môn khác (kết cấu, hoàn thiện sàn, tường, PCCC) đọc được lỗ chờ, cao độ ngạch, lanh tô, bổ trụ, điểm neo, phụ kiện
mà không phải đoán. Số trong ngoặc là mặc định đề xuất, chờ duyệt.
Family đã có phần này: `CuaDi/INB-CuaDi-Nhom-1Canh` (rev 3, 2026-12-11, kiem-ifa 26/26 ca + `--co-gian`; chưa mở thử InnoBIM). Khác bảng 6.2: cửa nhôm không dựng khuôn ôm `Ko`/`To`, tay co;
  thêm `Dde` dày đế khoá, `Ctt` cao thanh thoát hiểm, `MatVung`.
**Tham số sửa được:** kích thước chính (`W`, `H`, khuôn, cánh, kính) + `Tw`, `Ek`, `Hn` + bool + vật liệu/text,
và **nhóm "Tiếp giáp"** (đổi 2026-12-11): `Hlt`, `Glt`, `Bt`, `Nc`, `Nd`, `Ltc`, `Hvt`, `Ko`, `To`.
Nhóm này viết `"by": "type"`, `"group": "Tiếp giáp"`, có `default` + `min`/`max` theo bảng 6.2, **không** có `formula`; `tip` không ghi "Hằng số".
Người dùng sửa trong hộp Thuộc tính loại (khác loại tường, lanh tô: Nhân bản loại). `Nk` (bước nêm) vẫn là công thức, chỉ đọc.
Vì sửa được, nhóm này vào Thử co giãn (`kiem-ifa --co-gian`): mọi giá trị trong min/max phải dựng được; rule của nhóm (bảng 6.2) phải giữ.
Các số còn lại ở bảng 6.2 (khe `Kl`, `Kc`, dày đá `Dn`, phụ kiện) vẫn là **hằng số**: tham số có `formula` số cố định (vd. `"formula": "10 mm"`),
chỉ đọc trong InnoBIM, không vào Thử co giãn. Bản lề theo chiều cao: `Zb3 = H - Kb - Zb1`, `Zb2 = (Zb1 + Zb3) / 2`. Rule chỉ phụ thuộc hằng số (không xảy ra được) thì bỏ.
Cả 3 family dưới đây đã viết nhóm "Tiếp giáp" sửa được (2026-12-11).
Family thứ ba: `CuaDi/INB-CuaDi-Nhom-Truot2Canh` (rev 2, 2026-12-11, sinh bằng `sinh-truot.mjs`, kiem-ifa 27/27 ca + `--co-gian` 12769 ca 0 chặn; chưa mở thử InnoBIM). Khác bảng 6.2:
  không bản lề, không thanh thoát hiểm, không `Kc` (cánh đứng trên ray: khuôn, ray dưới đứng trên `MatDa`, `Hw = H - Kb - Hnt - Hr`); `Kd` vẫn là công thức;
  tay nắm đứng + đế khoá ở đố ngoài mỗi cánh, chỉ mặt KHÔNG đối diện cánh kia (cánh sau: mặt sau; cánh trước: mặt trước) để trượt không vướng, `En = Bc / 2`;
  `Btt = W - 2 * Kb - Bw` (lòng khuôn trừ một cánh trượt hết về một bên); rule `Ek + Kd <= Tw` là **warn** (error thì Thử co giãn chặn ở Tw 100 < Kd 110).
Family thứ sáu: `CuaDi/INB-CuaDi-Nhom-Truot4Canh` (rev 2, 2026-12-11, cùng `sinh-truot.mjs` với #3, kiem-ifa 29/29 ca + `--co-gian` 12850 ca 0 chặn; chưa mở thử InnoBIM). Khác #3:
  tay nắm **chỉ 2 cánh giữa** (người dùng sửa 2026-12-11), ở đố tim cửa, mặt trước (`TnC2`/`TnC3` = tim ∓ `En`), mặt sau tay nắm âm; cánh biên không tay nắm; `Btt = W - 2 * Kb - 2 * Bw` (2 cánh giữa trượt hết lên 2 cánh biên);
  khuôn trên **6 nêm** (khác bảng 6.2: 2 nêm), bước `Ntk = (W - 2 * Nc - Nd) / 5` + warn `Ntk <= 700 mm` (cửa rộng 2000–6000; chờ duyệt).
Family thứ hai có phần này: `CuaDi/INB-CuaDi-Thep-ChongChay1Canh` (rev 2, 2026-12-11, theo bản vẽ DF-01, kiem-ifa 30/30 ca + `--co-gian`; chưa mở thử InnoBIM). Khác bảng 6.2: có khuôn ôm tường `Ko`/`To` (3 nẹp, dựng luôn),
  tay đòn `TcA` (hình bao, 200 là giá trị đề xuất, chưa đo từ DF-01), `MatTayCo`; thêm text/bool chống cháy `ChongChay` (EI90), `NganKhoi`, `TuDong`; ô kính tự thu theo `Rkt`/`Zkt`/`Ckt` nên 2 rule ô kính là warn.
  Trên `xem-truoc.png` không thấy tay co, tay đòn (có trong khối, đã kiểm bbox và `thu.json`); nhiều khả năng mặt đứng nhìn từ phía -Y, chưa xác nhận.
Family thứ năm: `CuaDi/INB-CuaDi-Thep-Cuon` (rev 2, 2026-12-11, theo ảnh bản vẽ cửa cuốn 2800x2400 + mục 6; `lam-family` ĐẠT 17/17 ca, `--co-gian` 9909 ca 0 chặn; chưa mở thử InnoBIM). Khác bảng 6.2:
  không khuôn, không `Kl`/`Kc`, không đá ngưỡng, không vùng tiếp cận (ray áp mặt tường, lỗ chờ = lỗ thông thuỷ); nêm → 6 điểm neo mỗi ray (`Nc` 100–300, `Nd` 50–150, `Nk = (H - 2Nc - Nd)/5`, `An` 60 hằng số);
  hộp 5 tấm dày `Tb` 2 (không tấm sau, áp tường), trục `Dtr = min(Hh - 100, Dh - Rd - 10)`, mô tơ `Lm` 300 × `Dm` 150 bên phải; `Dh` mặc định 800, `Hh` 400 (ảnh);
  trục cuốn `Dtr` và mô tơ `Dm` là hình trụ (extrude tiết diện tròn dọc trục X, tim cách mặt tường `(Rd - Tl)/2 + Dtr/2`); không có cửa thoát người (đã bỏ 2026-12-11).
Family thứ tư: `CuaDi/INB-CuaDi-Thep-ChongChay2Canh` (rev 2, 2026-12-11, theo ảnh bản vẽ 2 cánh 1100x2200 + nền #5; `lam-family` ĐẠT 32/32 ca, `--co-gian` 28514 ca 0 chặn; chưa mở thử InnoBIM). Khác #5:
  mọi bộ phận của cánh nhân đôi, hậu tố `T` (trái) / `P` (phải) ở id khối (`CanhTrai`, `TayNamTruocP`, `BanLeP1`, `ThanhThoatHiemT`…); mặt tham chiếu phải `TcP*`, `TdP*`, `KP*`, `BrTrai`, `TnXP`…;
  tay co + tay đòn + bản lề phía ngoài, tay nắm phía tim cửa (cách tim `En`, tay gạt hướng về bản lề); `Btt = W - 2 * Kb - 2 * Td` (cả 2 cánh mở 90 độ);
  `W` min 1100 (nâng từ 1000): mỗi cánh ≥ 500 để tay co + tay đòn (`TcX + TcL + TcA` = 461) nằm gọn trong cánh; rule error `TcX + TcL + TcA <= Bw` thay rule `Bw >= 400`;
  type 1100x2200 (mặc định, theo ảnh), 1400x2200, 1600x2200. Bộ điều phối cánh, chốt âm, gioăng không dựng. Hai tay co vẫn không thấy trên `xem-truoc.png` (cùng lý do #5).

### 6.0 Danh mục bộ phận và căn cứ (tra 2026-12-11)

Hình tổng hợp (số trên hình = cột # dưới đây): [hinh/cua-di-lod350.png](hinh/cua-di-lod350.png) (bản vector `cua-di-lod350.svg` cùng thư mục; dựng từ chính khối của `INB-CuaDi-Nhom-1Canh/family.json` bằng `scripts/ve-giai-thich.mjs`, số chú thích theo `giai-thich.json` cạnh family.json; `--kiem` báo ảnh cũ).

Căn cứ:
- **BIMForum LOD Spec 2024 Part I** ([PDF](https://bimforum.org/wp-content/uploads/2024/11/LOD-Spec-2024-Part-I-official-English.pdf)):
  C1030 Interior Doors → "See B2050.10". B2050.10 mức 300: "Specific door panels and frames", "Operation", "Panic bars if applicable";
  mức 350: "jambs", "Thresholds", "Operation and mechanism element envelopes", "Connections and interfaces", "hardware"; mức 400: TBD.
  Tường xây C1010.10.10 mức 350: "All penetrations at actual rough-opening dimensions", "Bond Beams & Lintels", "Jams".
  Ghi chú chung: Supplementary Components "in most cases these elements are not modeled".
- **QCVN 10:2024/BXD** (thay QCVN 10:2014 từ 01-02-2025): 2.2.6 lối vào có cửa cho người gặp khó khăn khi tiếp cận: không làm ngưỡng, không dùng cửa quay;
  2.3.1 thông thủy cửa ra vào công trình ≥ 900, cửa phòng chức năng ≥ 800; 2.3.2 khoảng trống trước và sau cửa ≥ 1400 × 1400; 2.5.5.5 cửa phòng vệ sinh ≥ 800.
- **QCVN 06:2022/BXD + Sửa đổi 1:2023**: cửa trong bộ phận ngăn cháy có cơ cấu tự đóng và chèn kín khe cửa (4.18, một số chỗ trừ khe dưới chân cửa);
  cửa cần mở khi sử dụng phải có cơ cấu tự đóng khi cháy. Số điều lấy từ trích đoạn tìm kiếm, **chưa đọc toàn văn**.
- **TCVN 9366-2:2012** (cửa kim loại): chưa đọc được toàn văn → bước điểm neo 700 là giá trị công ty, chưa có căn cứ tiêu chuẩn.
- [tieu-chi-lod350.md](tieu-chi-lod350.md): mục 2 (tiêu chí chung), mục 3 dòng "Cửa đi / cửa sổ".

**A. Bản thân cửa**

| # | Bộ phận | Dựng bằng | Căn cứ | Mục |
|---|---|---|---|---|
| 1 | Khuôn: đố đứng + đố trên theo biên dạng thật, gờ chặn | Khối | BIMForum 300 "frames", 350 "jambs"; tieu-chi mục 3 | 2, 3 |
| 2 | Cánh đúng kích thước, bề dày | Khối | BIMForum 300 "door panels" | 2, 3 |
| 3 | Ô kính (nếu có), bề dày kính | Khối | tieu-chi mục 3 | 3 |
| 4 | Ngưỡng / đá ngưỡng | Khối, bool | BIMForum 350 "Thresholds"; tieu-chi mục 3 "bậu" | 6.2 |
| 5 | Khe chân cánh | Kích thước trong chiều cao cánh | Phối hợp hoàn thiện sàn; QCVN 06 cho phép không chèn khe dưới chân ở một số cửa | 6.2 |
| 6 | Phụ kiện dạng bao: tay co + tay đòn, tay nắm + đế khoá, bản lề, thanh thoát hiểm (cửa thoát nạn) | Khối đơn giản | BIMForum 350 "hardware", "mechanism element envelopes"; 300 "Panic bars"; QCVN 06: cửa ngăn cháy tự đóng | 6.2 |
| 7 | Chiều mở, vùng quét cánh | Nét 2D, bool `CungMo` | BIMForum 300 "Operation"; tieu-chi mục 2 dòng 4 | 3, 4 |
| 8 | Khoảng trống tiếp cận 1400 × 1400 trước và sau cửa | Khối mỏng, bool | QCVN 10:2024 2.3.2 | 6.2 |
| 9 | Chiều rộng thông thủy + cảnh báo < 800 / 900 | Tham số công thức + rule | QCVN 10:2024 2.3.1 | 6.2 |

**B. Tiếp giáp tường, sàn**

| # | Bộ phận | Dựng bằng | Căn cứ | Mục |
|---|---|---|---|---|
| 10 | Lỗ chờ tường đúng kích thước thật (`W + 2 * Kl` × `H + Kl`) | Khối rỗng cắt tường | BIMForum tường 350 "rough opening dimensions" | 6.1 |
| 11 | Khe lắp dựng khuôn – tường | Tham số `Kl` | Suy ra từ #10 | 6.1, 6.2 |
| 12 | Nêm chèn / điểm neo | Khối, bool | BIMForum 350 "Connections and interfaces"; kết cấu xây 350 "Anchor elements" | 6.2 |
| 13 | Lanh tô + khối rỗng cắt tường | Khối + rỗng, bool | BIMForum C1010.10.10 "Bond Beams & Lintels"; tieu-chi mục 3 | 6.2 |
| 14 | Bổ trụ + khối rỗng cắt tường | Khối + rỗng, bool | BIMForum C1010.10.10 "Jams" | 6.2 |
| 15 | Vị trí khuôn trong bề dày tường; khuôn ôm mặt tường che khe | Mặt tham chiếu + khối | tieu-chi mục 3 "vị trí khuôn trong bề dày tường"; DF-01 (ôm 30, dày 10) | 6.1, 6.2 |

**C. Chỉ là thông tin (tham số text/bool, không dựng hình)**

| # | Thông tin | Khoá đề xuất | Căn cứ |
|---|---|---|---|
| 16 | Cấp chống cháy, ngăn khói, tự đóng, chèn kín khe | `ChongChay` (EI60/EI90…), `NganKhoi` bool, `TuDong` bool | QCVN 06:2022; tieu-chi mục 2 dòng 12 |
| 17 | Vật liệu từng bộ phận; cấu tạo (dày tôn khung/cánh, lõi, hoàn thiện) | `Mat...`, `CauTao` text | tieu-chi mục 2 dòng 10; bản vẽ cửa |
| 18 | Gioăng / đệm khuôn | `Gioang` text | QCVN 06 "chèn kín khe"; tieu-chi mục 2 dòng 6 (không dựng hình gioăng) |
| 19 | Mã phân loại: cửa trong C1030.10 / OmniClass 21-03 10 30 10 / Uniclass Ss_25_30_20_25; cửa ngoài B2050.10 (lối vào chính), B2050.20 | `MaPhanLoai` text | Mã in ở đầu mục BIMForum 2024; tieu-chi mục 2 dòng 11 |
| 20 | Hãng / model; tiêu chuẩn (TCVN 9366-2:2012 cửa kim loại) | `HangSX`, `TieuChuan` text | tieu-chi mục 2 dòng 13 |

**Không dựng (LOD 400):** vít, vít nở, bản mã, foam/vữa chèn khe, biên dạng gioăng, lõi cánh, từng viên gạch.
Phụ kiện #6 chỉ dựng **hình bao** (khối hộp/trụ đúng kích thước ngoài), không dựng chi tiết.
Theo BIMForum 2024 (đã duyệt 2026-12-11): phụ kiện vận hành là mức 350, dựng dạng bao; tieu-chi mục 2 dòng 6 đã sửa theo.

### 6.1 Mốc và chuỗi kích thước

- `W`, `H` là **phủ bì khuôn** (đã duyệt 2026-12-11: type DF-01 giữ tên 900x2200); `H` tính từ `Nguong` tới đỉnh khuôn.
  `Nguong` (z = 0) là **cao độ sàn hoàn thiện** tại tim cửa. Family cũ không có khe lắp (`Kl` = 0) nên phủ bì khuôn = lỗ tường: vẫn đúng.
- Lỗ chờ tường (khối khoét cắt cỡ này) lớn hơn khuôn một khe lắp dựng: `W + 2 * Kl` × từ `Nguong` tới `H + Kl`.
- Theo X: `TruTrai` ─Bt─ `LoTrai` ─Kl─ `Trai` ─Kb─ `KhuonTrai` … `KhuonPhai` ─Kb─ `Phai` ─Kl─ `LoPhai` ─Bt─ `TruPhai`;
  `Trai`/`Phai` (strong, `d1` = `W`) là mép ngoài khuôn; lanh tô `LtTrai = LoTrai - Glt`, `LtPhai = LoPhai + Glt`.
- Theo Z: `DayDa` ─Dn─ `MatDa` (= `Nguong + Hnt`) ─Kc─ `ChanCanh` … `KhuonDinh` ─Kb─ `Dinh` (= `H`) ─Kl─ `LoDinh` ─Hlt─ `LtDinh`; khuôn đứng từ `MatDa` tới `Dinh`.
- Theo Y: `MatTuongSau` / `MatTuongTruoc` cách nhau `Tw`, `eq [MatTuongSau, TimTuong, MatTuongTruoc]` (đá ngưỡng, lanh tô, bổ trụ dày đúng bề dày tường).
  Khuôn: `KhuonTruoc` lùi `Ek` từ `MatTuongTruoc` (instance, 0 = phẳng mặt tường trước như mặt bằng DF-01, đã duyệt), thay cho `eq [KhuonSau, TimTuong, KhuonTruoc]` của family cũ.
- Cánh: từ `ChanCanh` lên; chiều cao cánh viết lại thành công thức theo chuỗi trên: `Hw = H - Kb - Hnt - Kc`.

### 6.2 Bộ phận

Tiếp giáp tường, sàn:

| Bộ phận | Tham số (mặc định) | Khối, nét | Quy tắc |
|---|---|---|---|
| Khe lắp dựng | `Kl` type (10; 5–30) | Không khối; lỗ chờ `Lo*` rộng hơn khuôn `Kl` mỗi bên và phía trên | — |
| Vị trí khuôn | `Ek` instance lùi mặt trước khuôn so mặt tường trước (0; 0–1000) | Mặt `KhuonTruoc` | error `Ek + Kd <= Tw`: khuôn lọt ra mặt sau tường |
| Khuôn ôm tường | `Ko` type rộng phần ôm mặt tường (30; 10–80); `To` type dày (10; 5–20) | 3 khối nẹp quanh lỗ trên mặt `KhuonTruoc`, từ `Trai`/`Phai`/`Dinh` ra ngoài `Kl + Ko`, dày `To`, vật liệu `MatKhung`; `when: Ko > 0` nếu bộ dựng nhận | — (`Ko` min 10 = `Kl` nên nẹp luôn che hết khe; rule `Ko >= Kl` không xảy ra được, bỏ) |
| Khe chân cánh | `Kc` type (10; 3–30) | Đáy cánh ở `ChanCanh` | warn `Kc <= 15 mm` với cửa chống cháy (khe lớn lọt khói, kiểm theo chứng nhận của hãng) |
| Đá ngưỡng | `DaNguong` instance bool (false); `Hn` instance cao mặt đá so sàn (0; 0–50, WC 15–20); `Dn` type dày đá (20; 15–50); `MatDa` vật liệu "Đá granite"; `Hnt = if(DaNguong, Hn, 0 mm)` công thức | `DaNguong`: khối `LoTrai`→`LoPhai` × `DayDa`→`MatDa` × `MatTuongSau`→`MatTuongTruoc`, `when: DaNguong` | warn `Hn <= 20 mm` (giới hạn công ty, đã duyệt). Cửa trên lối vào cho người gặp khó khăn khi tiếp cận: không làm ngưỡng (QCVN 10:2024/BXD 2.2.6) → tắt `DaNguong` hoặc `Hn` 0 |
| Lanh tô | `LanhTo` instance bool (true); `Hlt` type cao (150; 100–400); `Glt` type gối mỗi bên (200; 100–500); `MatLanhTo` "Bê tông cốt thép" | Khối `LtTrai`→`LtPhai` × `LoDinh`→`LtDinh` × bề dày tường; khối rỗng cùng hình `cuts: host` để tường chủ không tính trùng khối lượng; cả hai `when: LanhTo` | warn `Glt >= 200 mm` (gối lanh tô tường xây) |
| Bổ trụ (đã duyệt) | `BoTru` instance bool (false); `Bt` type rộng trụ (200; 100–400); dùng `MatLanhTo` | 2 khối `TruTrai`→`LoTrai`, `LoPhai`→`TruPhai` × `Nguong`→`LoDinh` × bề dày tường + khối rỗng cắt tường, `when: BoTru` | warn `or(not(and(BoTru, LanhTo)), Glt >= Bt)`: lanh tô phải gối hết bổ trụ |
| Nêm chèn, điểm neo (đã duyệt: dựng) | `NemChen` instance bool (true); `Nc` type cách góc khuôn (200; 100–400); `Nd` type dài nêm (100; 50–200); bước công thức `Nk = (H - Hnt - 2 * Nc - Nd) / 3` | Mỗi khuôn đứng 4 nêm, khuôn trên 2 nêm (cách góc `Nc`), nằm giữa `Lo*` và mép ngoài khuôn; nêm dày `Kl` (lấp khe), sâu `Kd`, `when: NemChen`; vật liệu `MatNem` "Nêm nhựa" | warn `Nk <= 700 mm` (giá trị công ty; lấy theo hãng); không có rule nêm chồng nhau: `Nk` thấp nhất ≈ 267 > `Nd` tối đa 200 (H min 1800, `Nc` max 400) |

Phụ kiện (hình bao) và vùng tiếp cận. Khoá tay nắm theo `INB-CuaDi-Kinh-2Canh`; số DF-01 đo từ bản vẽ CAD (đơn vị mm):

| Bộ phận | Tham số (mặc định; DF-01) | Khối | Quy tắc |
|---|---|---|---|
| Tay co + tay đòn | Có sẵn `TcL`, `TcC`, `TcD`, `TcX` (DF-01: 180, 60, 40, 81); thêm `TcA` dài tay đòn (DF-01: đọc lại khi dựng) | Thân tay co như family cũ; tay đòn: khối mỏng từ thân tới khuôn trên | Cửa chống cháy: tay co luôn có (QCVN 06 tự đóng); `TuDong` = true |
| Tay nắm gạt + đế khoá | `Ln` dài tay gạt (DF-01 136), `Bn` bản tay gạt (21), `Sn` nhô khỏi mặt cánh (DF-01 79), `En` tâm tay nắm cách mép cánh phía khoá (81), `Zn` cao độ tâm (995, tính từ sàn hoàn thiện); `Rde` × `Cde` đế (50 × 144) | 2 mặt cánh: đế + tay gạt (hộp) | error `En + Rde / 2 <= Bw / 2`: tay nắm lọt ra ngoài nửa cánh phía khoá |
| Bản lề | `Cbl` cao bản lề (150), `Dbl` đường kính lõi (17); cao độ tâm `Zb1`, `Zb2`, `Zb3` (DF-01: 252, 1030, 1948) | 3 trụ đứng ở mép cánh phía bản lề, mặt trước khuôn | error `Zb3 + Cbl / 2 <= H - Kb`: bản lề trên vượt đỉnh cánh |
| Thanh thoát hiểm | `ThoatHiem` type bool (false); `Ltt` dài (= `Bw - 2 * En`), `Ztt` cao độ (1000) | 1 hộp ngang mặt đẩy cánh, `when: ThoatHiem` | — |
| Khoảng trống tiếp cận | `VungTiepCan` instance bool (false); nhóm "Tiếp giáp", sửa được: `Ltc` type cạnh vùng (1400; 1400–2000), `Hvt` type cao khối mỏng (10; 5–50) | 2 khối mỏng `Ltc × Ltc` trên sàn trước và sau cửa, `show: {front: false}`, không vật liệu | — |
| Chiều rộng thông thủy | `Btt` công thức = lòng khuôn trừ bề dày cánh mở 90° (`W - 2 * Kb - Td`); `TiepCan` instance bool (false); `CuaChinh` instance bool (false) | — | warn `or(not(TiepCan), Btt >= 800 mm)`; warn `or(not(CuaChinh), Btt >= 900 mm)` (QCVN 10:2024 2.3.1) |

Ghi chú:
- Nêm chèn đánh dấu **vị trí điểm neo khuôn vào tường** (thông tin tiếp giáp, BIMForum "Connections and interfaces"). Vít nở, bản mã, foam chèn khe không dựng.
- Lanh tô, bổ trụ, đá ngưỡng thuộc tường/sàn nhưng dựng trong family cửa để đi theo lỗ: bật tắt được, tắt khi tường là bê tông
  hoặc dầm đã đỡ lỗ (lanh tô), tường không xây (bổ trụ), cửa không có ngạch (đá ngưỡng).
- Mặt bằng: đá ngưỡng, bổ trụ, khuôn ôm, nêm hiện bằng khối (cắt ở +1200), không vẽ thêm nét. Tay nắm, bản lề: `show: {plan: false}` như cánh.
- `Hnt` có thể bằng 0: nếu bộ dựng không nhận kích thước dài 0, đặt `MatDa` bằng mặt tham chiếu có `offset` công thức; kiểm bằng `kiem-ifa` trước khi chép sang family khác.
- Số DF-01 là số đo từ tọa độ đối tượng trong `CAD/DF-01.dwg` (mặt đứng, mặt bằng, mặt cắt), không làm tròn; mặt cắt và mặt bằng DF-01 lệch nhau về vị trí khuôn
  (mặt bằng: phẳng mặt tường; mặt cắt: lùi 70) → lấy theo mặt bằng (`Ek` 0, đã duyệt 2026-12-11).

### 6.3 Ca thử thêm (`thu.json`)

- Mặc định: `plane` `LoTrai` = `-W/2 - Kl`, `LoDinh` = `H + Kl`, `ChanCanh` = `Kc`, `LtDinh`; `size` lanh tô `[W + 2*Kl + 2*Glt, Hlt, Tw]`, khối khoét `[W + 2*Kl, H + Kl, Tv]`, 1 nêm `[Kl, Nd, Kd]`, tay co, tay nắm, bản lề; `value` `Nk`, `Hw`, `Btt`.
- Mỗi bool (`DaNguong`, `LanhTo`, `BoTru`, `NemChen`, `ThoatHiem`, `VungTiepCan`) một ca bật và một ca tắt (`show`/`hide` khối thật và khối rỗng).
- `DaNguong` bật với `Hn` 20: `plane` `MatDa` = 20, `ChanCanh` = 20 + `Kc`, cánh thấp đi 20.
- Mặc định `Ek` 0: `plane` `KhuonTruoc` = `Tw/2`; ca `Ek` > 0: `KhuonTruoc` = `Tw/2 - Ek`.
- Mỗi rule error, warn ở bảng 6.2 một ca (`ok: false` + `error`; `ok: true` + `warn`).
- Nhóm "Tiếp giáp" sửa được: thêm ca đổi giá trị khác mặc định, kiểm `size`/`plane` đi theo (vd. `Hlt` 300 → lanh tô `[.., 300, Tw]`, `LtDinh` = `H + Kl + 300`;
  `Glt` 300 → lanh tô rộng `W + 2*Kl + 600`; `Ko` 50 → nẹp ra ngoài `Kl + 50`); `value` `Nk` khi đổi `Nc`/`Nd`. Chạy thêm `kiem-ifa --co-gian`.
  Rule mới `Glt >= 200` và `Glt >= Bt` mỗi rule một ca warn (đã có ở cả 2 family).

### 6.4 Lanh tô lồng, cục thí, khối lượng (mới: `CuaDi/INB-CuaDi-Nhom-1Canh` rev 4, 2026-12-12, rev 5 2026-12-13; chưa mở thử InnoBIM; 7 family còn lại chưa áp dụng)

Nguồn: [cap-nhat-thong-tin.md](cap-nhat-thong-tin.md). Thay cho các dòng nêm chèn, lanh tô, bổ trụ của bảng 6.2 **chỉ ở family này**. Sinh bằng `scripts/sinh-cua-quay.mjs` (phần lồng: `scripts/lanh-to-con.mjs`).
- **Cục thí thay nêm** (#12, sửa 2026-12-12): khối bê tông trong tường sát mép lỗ chờ, mỗi bên một dãy (thư viện con `CucThi` lồng trong `LtCucThi`, mảng theo z, kèm khối rỗng cắt tường).
  Tâm cục thấp nhất cách sàn hoàn thiện (`Nguong`) `Nc` = 200, tâm cục cao nhất cách đáy lanh tô `Nc` = 200 (cả hai hằng số).
  Số cục mỗi bên `Nn` = 4 (hằng số, rev 5; bỏ `Sc`), chia đều: bước `Nk = (H + Kl - 2 * Nc) / (Nn - 1)` (900x2200: bước 606.67). Khe lắp dựng `Kl` = 20 (rev 5, chỉ family này; bảng 6.2: 10). Cạnh `Nd` = 180 (hằng số).
  Dày `Dc` theo `LoaiTuong` (type, 1–2): 1 = tường 1 gạch, 180 × 180 × 80; 2 = tường 2 gạch, 180 × 180 × 180. Không còn nêm khuôn trên.
- **`Glt`** sửa được, mặc định 300 (100–500). **`Hlt`** mặc định 200 (kiểu 1); type `900x2200-BoTru`: kiểu 2, `Hlt` 300 (rev 5).
- **2 thư viện con lồng** (#14), chọn bằng `KieuLanhTo` (type, 1–2), cả hai tắt khi `LanhTo` = false:
  1 = `LtCucThi`: lanh tô vươn `Glt` mỗi bên + 2 × `Nn` cục thí; 2 = `LtBoTru`: lanh tô liền 2 bổ trụ rộng `Bt`, không vươn ra ngoài (`Gle` = `Bt`). `Gle` (công thức) là gối lanh tô thực dùng cho cả hai.
  Khối rỗng cắt tường chủ nằm ở family cha (khối rỗng của cha không cắt thư viện con). `BoTru`, `NemChen` không còn.
- **Vật liệu, vị trí** (#17, #19): đã có `MatKhung`, `MatKinh`, `MatPhuKien`, `MatDa`, `MatLanhTo` (cũng cho cục thí, bổ trụ), `MatNem` (đổi tên: vật liệu cục thí), `MaPhanLoai`.
  **Chưa có** tham số cửa trong/cửa ngoài: hiện `MaPhanLoai` gõ tay (C1030.10 trong; B2050.10 ngoài). Chờ duyệt thêm.
- **Khối lượng** (nhóm "Khối lượng", công thức, chỉ đọc): `VLanhTo`, `VBoTru`, `VCucThi` (= 2 × `Nn` cục, m3, 0 khi kiểu không dùng hoặc tắt `LanhTo`); `SCua` = W × H, `SCanh` = Bw × Hw một mặt (m2);
  `LNguong` = W + 2 × Kl (dài ngạch/đá ngưỡng, mm); `LTratKhuon` = 2 × (2H + W) (trát quanh khuôn, 2 mặt tường, mm). **Giả định, chờ duyệt**; áp cho cả cửa thép, chưa làm.
  Ca thử so số khối lượng bằng `value` có sai số 0.01 nên m3 không bị kiểm chặt; số m3 đã tính tay: lanh tô 0.0616, cục thí 0.046656 (kiểu 1, 900x2200, 8 cục), lanh tô 0.0804 + bổ trụ 0.1776 (type 900x2200-BoTru).
