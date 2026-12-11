// Thử hành vi family theo thu.json cạnh family.json (kiem-ifa.mjs tự chạy khi có file này).
// Mỗi ca: chọn type, đổi giá trị, rồi so kết quả InnoFamily.evaluate với "expect".
//
// thu.json:
// { "cases": [ {
//     "name": "Kính dày bằng cánh → bị chặn",
//     "type": "900x2200",                 // tên type; bỏ trống = type mặc định
//     "typeValues": { "Tk": 30 },         // đổi tham số type (mm, độ, true/false, chuỗi)
//     "inst": { "CungMo": false },        // đổi tham số instance
//     "expect": {
//       "ok": false,                      // true: không lỗi và dựng được hình; false: bị chặn (có lỗi)
//       "error": ["Kính phải mỏng"],      // mỗi chuỗi phải khớp một lỗi (đúng mã, hoặc nằm trong thông báo)
//       "warn": ["Khuôn dày hơn tường"],  // như trên, cho cảnh báo
//       "noWarn": true,                   // không có cảnh báo nào
//       "show": ["CanhMo"],               // id khối/nét phải có trong hình; trong family lồng: "<id lồng>.<id>" (vd. "TruDauA.0.Than")
//       "hide": ["CungMo"],               // id khối/nét phải không có
//       "value": { "Tv": 240 },           // giá trị tham số sau tính (chiều dài mm; số, bool, chuỗi giữ nguyên)
//       "plane": { "KhuonTrai": -400 },   // vị trí mặt tham chiếu (mm)
//       "size": { "Kinh": [500, 1900, 8] } // khối: [rộng theo u, cao theo v, dày theo trục] (mm); null = bỏ qua
//     } } ] }
// Sai số so số: 0.01 mm. "cases" phải là mảng không rỗng; khoá lạ trong ca hay trong "expect" (gõ sai) tính là ca sai.

const TOL = 0.01;
const arr = v => v === undefined ? [] : Array.isArray(v) ? v : [v];
const mm = m => Math.round(m * 1e6) / 1e3; // m → mm, bỏ nhiễu dấu phẩy động
const near = (a, b) => Math.abs(a - b) <= TOL;
const match = (issues, s) => issues.some(i => i.code === s || (i.msg || "").includes(s));
const KHOA_CA = ["name", "type", "typeValues", "inst", "expect"];
const KHOA_EXPECT = ["ok", "error", "warn", "noWarn", "show", "hide", "value", "plane", "size"];

// Khối và nét của hình, gồm cả family lồng (lồng nhiều mức): id "<id lồng>.<id>", như colorOf trong xem-truoc.mjs
function geoItems(geo) {
  const solids = new Map(), ids = new Set();
  const walk = (g, pre) => {
    for (const o of g?.solids || []) { solids.set(pre + o.id, o); ids.add(pre + o.id); }
    for (const o of g?.lines || []) ids.add(pre + o.id);
    for (const n of g?.nest || []) walk(n.geo, pre + n.id + ".");
  };
  walk(geo, "");
  return { solids, ids };
}

function paramValue(env, key) {
  const e = env?.[key];
  if (!e) return { err: `không có tham số ${key}` };
  if (e.t !== "num") return { v: e.v };
  if (e.A) return { err: `${key}: chưa hỗ trợ so tham số góc` };
  if (e.L === 1) return { v: mm(e.v) };
  if (!e.L) return { v: e.v };
  return { err: `${key}: chưa hỗ trợ đơn vị mũ ${e.L}` };
}

// Trả về { pass, fail: [{ name, msgs }] }
export function chayThu(InnoFamily, F, thu) {
  const fail = [];
  let pass = 0;
  if (!Array.isArray(thu?.cases) || !thu.cases.length)
    return { pass, fail: [{ name: "thu.json", msgs: ['phải có "cases": mảng ca thử không rỗng ({ "cases": [ {...} ] })'] }] };
  for (const [n, c] of thu.cases.entries()) {
    const name = c?.name || `ca ${n + 1}`;
    const x = c?.expect || {};
    const msgs = [];
    for (const k of Object.keys(c || {})) if (!KHOA_CA.includes(k)) msgs.push(`khoá lạ "${k}" trong ca (dùng: ${KHOA_CA.join(", ")})`);
    for (const k of Object.keys(x)) if (!KHOA_EXPECT.includes(k)) msgs.push(`khoá lạ "${k}" trong expect (dùng: ${KHOA_EXPECT.join(", ")})`);
    let r;
    try {
      const opt = {};
      if (c.type !== undefined) opt.type = c.type;
      if (c.typeValues) opt.typeValues = c.typeValues;
      if (c.inst) opt.inst = c.inst;
      r = InnoFamily.evaluate(F, opt);
    } catch (e) { fail.push({ name, msgs: [...msgs, "evaluate ném lỗi: " + e.message] }); continue; }

    try {
      const issues = r.issues || [];
      const errs = issues.filter(i => i.lv === "error"), warns = issues.filter(i => i.lv !== "error");
      const list = is => is.map(i => `${i.code} ${i.msg}`).join("; ") || "không có";
      const geo = r.geo;

      if (x.ok === true && (errs.length || !geo)) msgs.push(`mong ĐẠT, thực tế lỗi: ${errs.length ? list(errs) : "không dựng được hình"}`);
      if (x.ok === false && !errs.length) msgs.push("mong bị chặn, thực tế không có lỗi");
      for (const s of arr(x.error)) if (!match(errs, s)) msgs.push(`thiếu lỗi "${s}" (lỗi có: ${list(errs)})`);
      for (const s of arr(x.warn)) if (!match(warns, s)) msgs.push(`thiếu cảnh báo "${s}" (cảnh báo có: ${list(warns)})`);
      if (x.noWarn && warns.length) msgs.push(`mong không cảnh báo, thực tế: ${list(warns)}`);

      const needGeo = x.show || x.hide || x.plane || x.size;
      if (needGeo && !geo) msgs.push("không dựng được hình, không so được show/hide/plane/size");
      if (geo) {
        const { solids, ids } = geoItems(geo);
        for (const id of arr(x.show)) if (!ids.has(id)) msgs.push(`mong có "${id}", thực tế không có`);
        for (const id of arr(x.hide)) if (ids.has(id)) msgs.push(`mong ẩn "${id}", thực tế vẫn có`);
        for (const [k, want] of Object.entries(x.plane || {})) {
          const p = geo.pos?.[k];
          if (p === undefined) msgs.push(`không có mặt ${k}`);
          else if (!near(mm(p), want)) msgs.push(`mặt ${k}: mong ${want}, thực tế ${mm(p)} mm`);
        }
        for (const [id, want] of Object.entries(x.size || {})) {
          if (!Array.isArray(want)) { msgs.push(`size "${id}" phải là mảng [rộng, cao, dày] (mm), đang là ${JSON.stringify(want)}`); continue; }
          const s = solids.get(id);
          if (!s) { msgs.push(`không có khối ${id}`); continue; }
          if (!s.box) { msgs.push(`khối ${id} không có box`); continue; }
          const got = [mm(s.box.max[0] - s.box.min[0]), mm(s.box.max[1] - s.box.min[1]), mm(Math.abs(s.to - s.from))];
          want.forEach((w, i) => { if (w !== null && w !== undefined && !near(got[i], w))
            msgs.push(`khối ${id} ${["rộng", "cao", "dày"][i]}: mong ${w}, thực tế ${got[i]} mm`); });
        }
      }
      for (const [k, want] of Object.entries(x.value || {})) {
        const g = paramValue(r.env, k);
        if (g.err) msgs.push(g.err);
        else if (typeof want === "number" ? !(typeof g.v === "number" && near(g.v, want)) : g.v !== want)
          msgs.push(`${k}: mong ${JSON.stringify(want)}, thực tế ${JSON.stringify(g.v)}`);
      }
    } catch (e) { msgs.push("ca thử viết sai, không so được: " + e.message); }

    if (msgs.length) fail.push({ name, msgs }); else pass++;
  }
  return { pass, fail };
}
