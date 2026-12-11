// Mô phỏng "Thử co giãn" của InnoBIM (kiem-ifa.mjs --co-gian gọi).
// Với mỗi type, mỗi bộ bool (mặc định của type, rồi lật từng bool một), mỗi tham số chiều dài sửa được (không công thức):
//   nhân giá trị của type với hệ số 0,5 → 1,5 (bước BUOC), dựng lại bằng InnoFamily.evaluate.
//   Giá trị ra ngoài min/max: bỏ qua (InnoBIM chặn bằng TS07, đúng ý người soạn).
//   Trong khoảng mà có lỗi (rule mức error QT01, lỗi khác ngoài TS07/TS08) hay không dựng được hình: ca bị chặn.
// Mỗi (type, bộ bool, tham số, phía nhỏ/lớn) chỉ ghi ca gần ×1 nhất: chỗ InnoBIM gặp trước khi kéo dần.
// Chỉ dùng hàm thuần (không dựng khối thật), nên không bắt được khối hỏng khi cắt khối.

export const BUOC = 0.025;
const BO_QUA = new Set(["TS07", "TS08"]);
const r1 = v => Math.round(v * 10) / 10;
const so = v => String(v).replace(".", ",");

function heSo(buoc) {
  const out = [];
  for (let k = Math.round(0.5 / buoc); k <= Math.round(1.5 / buoc); k++) out.push(Math.round(k * buoc * 1e6) / 1e6);
  return out;
}

// Trả { cases, skipped, blocked, fail: [chuỗi mô tả] }
export function thuCoGian(InnoFamily, F, { buoc = BUOC } = {}) {
  const free = [...F.params.values()].filter(p => !p.formula);
  const lens = free.filter(p => p.data === "length"), bools = free.filter(p => p.data === "bool");
  const types = F.typeNames?.length ? F.typeNames : [undefined];
  const fs = heSo(buoc);
  const out = { cases: 0, skipped: 0, blocked: 0, fail: [] };
  const first = new Map(); // khoá → { d, line }

  for (const t of types) {
    const base = InnoFamily.evaluate(F, t === undefined ? {} : { type: t });
    if (!base.env) continue;
    const boSets = [{}];
    for (const b of bools) if (base.env[b.key]) boSets.push({ [b.key]: !base.env[b.key].v });
    for (const bs of boSets) {
      const boLabel = Object.entries(bs).map(([k, v]) => `${k}=${v}`).join(" ");
      for (const p of lens) {
        const e = base.env[p.key];
        if (!e || e.t !== "num" || !(e.v > 0)) continue;
        const v0 = e.v * 1000;
        for (const f of fs) {
          if (f === 1 && !boLabel) continue; // bộ gốc: kiem-ifa đã kiểm từng type
          const v = r1(v0 * f);
          if ((typeof p.min === "number" && v < p.min - 1e-9) || (typeof p.max === "number" && v > p.max + 1e-9)) { out.skipped++; continue; }
          const opt = { typeValues: {}, inst: {} };
          if (t !== undefined) opt.type = t;
          for (const [k, bv] of Object.entries(bs)) (F.params.get(k).by === "type" ? opt.typeValues : opt.inst)[k] = bv;
          (p.by === "type" ? opt.typeValues : opt.inst)[p.key] = v;
          out.cases++;
          let errs, geo;
          try {
            const r = InnoFamily.evaluate(F, opt);
            errs = (r.issues || []).filter(i => i.lv === "error" && !BO_QUA.has(i.code));
            geo = r.geo;
          } catch (x) { errs = [{ code: x.code || "CT00", msg: x.message }]; }
          if (!errs.length && geo) continue;
          out.blocked++;
          const why = errs.length ? errs.map(i => `${i.code} ${i.msg}`).join("; ") : "không dựng được hình";
          const key = `${t}|${boLabel}|${p.key}|${f < 1 ? "nho" : "lon"}`;
          const d = Math.abs(f - 1), old = first.get(key);
          if (!old || d < old.d)
            first.set(key, { d, line: `[${t ?? "mặc định"}]${boLabel ? " " + boLabel : ""} ${p.key} = ${so(v)} (×${so(f)}): ${why}` });
        }
      }
    }
  }
  out.fail = [...first.values()].sort((a, b) => a.d - b.d).map(x => x.line);
  return out;
}
