"""Shop drawing steps 4-5: annotate the door elevation views (MĐ ...) and build one A3 sheet with them at 1:25.
Usage: python -I scripts/sinh-ghi-chu-shop.py <in.inb> <out.inb> [--dry]
Input = project made by sinh-du-an-shop.py (views 'MĐ D<n> <type>', doors of INB-CuaDi-Nhom-1Canh).
Never writes the input; refuses to overwrite out. Geometry from the door type values + family formulas
(Kl 20, Gle = Glt or Bt, Nc 200, Nd 180, Nn from the family) - not from the solids, so re-check in InnoBIM.
Writes: innoPlan.ann@.sec:<view> (dims, spot elevations, leader notes, tag), innoPlan.annT@ (tag type),
crop + scale of the views, innoSheet@ (sheet SD-01, title block 'tc', 6 viewports). Schedule: not written (WPF, by hand)."""
import sys, os, json, sqlite3, zipfile, hashlib, shutil, tempfile, re
sys.stdout.reconfigure(encoding="utf-8")
src, out = sys.argv[1:3]
dry = "--dry" in sys.argv
assert os.path.abspath(src) != os.path.abspath(out)
assert not os.path.exists(out), f"exists: {out}"
tmp = tempfile.mkdtemp()
zipfile.ZipFile(src).extractall(tmp)
db = sqlite3.connect(os.path.join(tmp, "data.db"))

# ── doors, types, family constants ──
TJ = {t["id"]: t for t in json.loads(db.execute("select Json from b3d_Types").fetchone()[0])["types"]}
doors = [json.loads(r[0]) for r in db.execute("select Json from b3d_Elements where Tpl='door'")]
fam = json.loads(db.execute("select Json from b3d_Families where Id like '%' and Json like '%VCucThi%'").fetchone()[0])
P = {p["key"]: p for p in fam["params"]}
def mm(k):  # constant formula "200 mm" -> 0.2, or default (mm) -> m
    f = P[k].get("formula")
    if f is None: return P[k]["default"] / 1000
    m = re.fullmatch(r"\s*([\d.]+)\s*mm\s*", f); assert m, (k, f); return float(m.group(1)) / 1000
NN = int(P["Nn"]["formula"]); KL = mm("Kl"); NC = mm("Nc"); ND = mm("Nd")
db.close()

st_path = os.path.join(tmp, "bim2d", "store.json")
st = json.load(open(st_path, encoding="utf-8")); D = st["docs"]
secs = json.loads(D["innoPlan.sec@"]); crop = json.loads(D["innoPlan.crop@"])
scale_map = json.loads(D.get("innoPlan.scale@", "{}"))
SC = 25
r3 = lambda v: round(v, 4)
TAG = {"id": "gCuaSD", "name": "Tag cửa shop drawing (tên kiểu + mark)", "cat": "*", "sep": " ",
       "fields": [{"src": "attr", "pn": "Tên kiểu (rút gọn)", "pre": "CỬA ĐI NHÔM (", "suf": ")"},
                  {"src": "attr", "pn": "Name", "pre": "TƯƠNG TỰ CỬA: ", "suf": ""}],
       "font": "Arial", "size": 2.5, "color": "#000000", "b": True, "i": False, "box": "none", "lead": "none", "lw": 0.18,
       "lshape": "straight", "sh": 3}
# InnoBIM IFC GlobalId per element id (stable across saves: checked 2026-12-13)
ifc = open(os.path.join(tmp, "assets", "InnoBIM", "model.ifc"), encoding="latin-1").read()
GUID = {m.group(2): m.group(1) for m in re.finditer(r"IFCDOOR\('([^']+)',#\d+,'[^']*',\$,'[^']*',#\d+,#\d+,'([^']+)'", ifc)}

views = []
n_ann = 0
for s in secs:
    if not s["name"].startswith("MĐ "): continue
    d = next(x for x in doors if abs(x["x"] - s["m"][0]) < 1e-6)
    t = TJ[d["type"]]; v = t["values"]
    W, H, Hlt, k = v["W"], v["H"], v["Hlt"], int(v["KieuLanhTo"])
    Gle = v["Glt"] if k == 1 else v["Bt"]
    side = ND if k == 1 else v["Bt"]             # cục thí edge / bổ trụ width
    c = d["x"] - s["a"][0]                         # door centre in view u
    xo = W / 2 + KL; zb = H + KL; zt = zb + Hlt
    nk = (zb - 2 * NC) / (NN - 1)
    uL = c - xo - Gle
    aid = iter(f"a5d{s['id'][2:4]}{i:02d}" for i in range(99))
    dim = lambda pts, dr, q, **o: dict({"k": "dim", "dk": "lin", "ty": "d25", "id": next(aid), "pts": [[r3(a), r3(b)] for a, b in pts],
                                        "dir": dr, "q": [r3(q[0]), r3(q[1])], "tot": False}, **o)
    A = []
    # top chain Gle | 20+W+20 | Gle + overall, on top of the lintel
    A.append(dim([(uL, zt), (c - xo, zt), (c + xo, zt), (c + xo + Gle, zt)], [1, 0], (c, zt + 0.12), tot=True))
    # bottom chain: cục thí / bổ trụ | 20+W+20 | ..., under SFL
    A.append(dim([(c - xo - side, -0.05), (c - xo, -0.05), (c + xo, -0.05), (c + xo + side, -0.05)], [1, 0], (c, -0.2)))
    # vertical chains, left of the lintel end
    ue = c - xo - side
    if k == 1:
        zs = [-0.05, 0] + [NC + i * nk for i in range(NN)] + [zb]
        tx = {str(i): {"t": "EQ"} for i in range(2, 2 + NN - 1)}   # 50 | 200 | EQ.. | 200
        A.append(dim([(ue, z) for z in zs], [0, 1], (uL - 0.12, 1.1), tx=tx))
    else:
        A.append(dim([(ue, z) for z in (-0.05, 0, zb, zt)], [0, 1], (uL - 0.12, 1.1)))
    A.append(dim([(ue, -0.05), (ue, zb), (ue, zt)], [0, 1], (uL - 0.12 - 0.175, 1.1)))
    # spot elevations
    for p, z, pre, sg in (((c - xo + 0.05, 0), 0, "FFL ", 1), ((c + xo - 0.05, -0.05), -0.05, "SFL ", -1), ((c - xo + 0.05, zb), zb, "FFL ", 1)):
        A.append({"k": "dim", "dk": "elev", "ty": "d25", "id": next(aid), "p": [r3(p[0]), r3(p[1])], "z": r3(z), "sg": sg, "tx": {"0": {"pre": pre}}})
    # leader notes (text inside the opening, arrow to the part)
    note = lambda s_, p, tip: {"k": "text", "ty": "t25", "id": next(aid), "p": [r3(p[0]), r3(p[1])], "s": s_, "al": "l", "rot": 0, "ld": [[r3(tip[0]), r3(tip[1])]]}
    A.append(note("LANH TÔ\nĐỈNH CỬA", (c - xo + 0.08, zb - 0.15), (c - xo - Gle / 2, zb + Hlt / 2)))
    if k == 1: A.append(note("CỤC THÍ\nCẠNH CỬA", (c - xo + 0.08, NC + 1.5 * nk + 0.1), (c - xo - ND / 2, NC + nk)))
    else: A.append(note("BỔ TRỤ\nCỬA", (c - xo + 0.08, 1.3), (c - xo - side / 2, 1.1)))
    # tag from the model (type name + mark); txt is a placeholder until InnoBIM reads the element
    A.append({"k": "tag", "ty": TAG["id"], "id": next(aid), "ref": {"g": GUID[d["id"]]}, "cat": "IfcDoor", "at": [r3(c), 0.7],
              "d": [0, 0], "ld": False, "txt": "TAG CHƯA ĐỌC MÔ HÌNH"})
    z0 = -0.27
    if not views:   # first view carries the general note
        A.append({"k": "text", "ty": "t25", "id": next(aid), "p": [r3(uL - 0.3), -0.33], "al": "l", "rot": 0,
                  "s": "GHI CHÚ: ĐỈNH CỬA CHẠM ĐÁY DẦM, SÀN KẾT CẤU\nTHÌ HOÀN CÔNG THEO KÍCH THƯỚC THỰC"})
        z0 = -0.55
    box = [r3(uL - 0.42), z0, r3(c + xo + Gle + 0.15), r3(zt + 0.38)]
    D["innoPlan.ann@.sec:" + s["id"]] = json.dumps(A, ensure_ascii=False, separators=(",", ":"))
    crop["sec:" + s["id"]] = {"on": True, "show": False, "box": box}
    scale_map["sec:" + s["id"]] = SC
    n_ann += len(A)
    mark = t.get("typeMark", "")
    views.append({"lv": "sec:" + s["id"], "box": box, "cap": f"CỬA ĐI NHÔM ({round(W*1000)}x{round(H*1000)}) TƯƠNG TỰ CỬA: {mark}",
                  "W": W, "k": k})

D["innoPlan.crop@"] = json.dumps(crop, ensure_ascii=False, separators=(",", ":"))
D["innoPlan.scale@"] = json.dumps(scale_map, ensure_ascii=False, separators=(",", ":"))
D["innoPlan.annT@"] = json.dumps({"uv": 1, "tag": [TAG]}, ensure_ascii=False, separators=(",", ":"))

# ── sheet A3, title block 'tc' (strip 52 mm right): area x 20..361, y 7..290 (mm, y down) ──
vps, y = [], 9.0
rows = [views[:3], views[3:]]
for ri, row in enumerate(rows):
    hmax = max((v["box"][3] - v["box"][1]) * 1000 / SC for v in row)
    x = 22.0
    for v in row:
        b = v["box"]; w = (b[2] - b[0]) * 1000 / SC; h = (b[3] - b[1]) * 1000 / SC
        vps.append({"id": f"v5d{len(vps)+1:02d}", "lv": v["lv"], "dn": len(vps) + 1, "name": v["cap"], "scale": SC,
                    "w": round(w, 3), "h": round(h, 3), "x": round(x + w / 2, 3), "y": round(y + hmax - h / 2, 3),
                    "cx": r3((b[0] + b[2]) / 2), "cy": r3((b[1] + b[3]) / 2)})
        x += w + 4
    y += hmax + 9
assert y - 9 <= 290 - 8, f"rows too tall: {y}"
assert all(v["x"] + v["w"] / 2 <= 361 for v in vps), "row too wide"
sheet = {"id": "s5d0shop01", "number": "SD-01", "name": "CHI TIẾT LỖ CHỜ CỬA ĐI NHÔM (THỬ INNOBIM)", "paper": "A3", "vps": vps, "set": "",
         "tb": {"tpl": "tc"}}
SH = json.loads(D["innoSheet@"]) if "innoSheet@" in D else {"seq": 1, "list": []}
assert not any(x.get("id") == sheet["id"] for x in SH["list"]), "sheet already there"
SH["list"].append(sheet); SH["seq"] = SH.get("seq", 1) + 1
D["innoSheet@"] = json.dumps(SH, ensure_ascii=False, separators=(",", ":"))
json.dump(st, open(st_path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

print("views:", [(v["lv"], v["cap"], v["box"]) for v in views])
print("annotations:", n_ann, "Nn:", NN, "viewports:", [(v["lv"], v["w"], v["h"], v["x"], v["y"]) for v in vps])
print("free area top-right (schedule): x", round(max(v["x"] + v["w"] / 2 for v in vps[:3]), 1), "..359, y 9..", round(vps[0]["y"] + vps[0]["h"] / 2, 1))
if dry: print("dry run, not written"); shutil.rmtree(tmp); sys.exit(0)
names = zipfile.ZipFile(src).namelist()
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for nme in names: z.write(os.path.join(tmp, nme), nme)
shutil.rmtree(tmp)
print("wrote", out)
