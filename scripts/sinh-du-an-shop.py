"""Build ShopDrawing-Test.inb from a template .inb + door family .ifa.
Usage: python -I scripts/sinh-du-an-shop.py <template.inb> <family.ifa> <out.inb> [--dry]
Never writes to the template; refuses to overwrite out."""
import sys, os, json, sqlite3, zipfile, hashlib, shutil, tempfile, datetime
sys.stdout.reconfigure(encoding="utf-8")
src, ifa, out = sys.argv[1:4]
dry = "--dry" in sys.argv
assert not os.path.exists(out), f"exists: {out}"
tmp = tempfile.mkdtemp()
zipfile.ZipFile(src).extractall(tmp)
fam = json.loads(zipfile.ZipFile(ifa).read("family.json").decode("utf-8"))
preview = zipfile.ZipFile(ifa).read("preview.png")
FID = fam["id"]; FAM = "ifa." + FID
db = sqlite3.connect(os.path.join(tmp, "data.db"))
q = lambda s, *a: db.execute(s, a)

# 1. family: replace stored json + preview
n = q("update b3d_Families set Json=?, Rev=?, Preview=?, UpdatedAt=? where Id=?",
      json.dumps(fam, ensure_ascii=False), fam["rev"], preview, datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), FID).rowcount
assert n == 1

# 2. types: rebuild this family's types; add wall 200
TJ = json.loads(q("select Json from b3d_Types").fetchone()[0])
old = [t for t in TJ["types"] if t["family"] == FAM]
mats = {k: v for k, v in old[0]["values"].items() if k.startswith("Mat")}
base = {}
for p in fam["params"]:
    if p.get("by") != "type" or "formula" in p or p.get("default") is None: continue
    v = p["default"]
    if p.get("data") == "length": v = v / 1000
    if p.get("data") == "material": v = mats.get(p["key"], v)
    base[p["key"]] = v
SIZES = [(800, 1, 200), (900, 1, 200), (1000, 1, 200), (1200, 1, 200), (1600, 2, 300), (1800, 2, 300)]
rows = {r[0]: r for r in fam["types"]["rows"]}
newtypes = []
for i, (w, k, h) in enumerate(SIZES):
    name = f"{w}x2200" + ("-BoTru" if k == 2 else "")
    vals = dict(base, W=w / 1000, H=2.2, KieuLanhTo=k, Hlt=h / 1000)
    newtypes.append({"id": f"x.{FID[:8]}.5d{i:06x}", "family": FAM, "name": name, "values": vals,
                     "typeMark": f"D{i+1}", "src": name if name in rows else "900x2200", "system": False,
                     "edited": name not in rows})
wall220 = next(t for t in TJ["types"] if t["id"] == "x.5c9e3a1b.2fec7e8f")
wall200 = json.loads(json.dumps(wall220)); wall200.update(id="x.5c9e3a1b.5d000200", name="200", src="200", edited=True)
wall200["values"]["t"] = 0.2; wall200.pop("typeMark", None)
TJ["types"] = [t for t in TJ["types"] if t["family"] != FAM] + newtypes + [wall200]
q("update b3d_Types set Json=?", json.dumps(TJ, ensure_ascii=False))

# 3. elements: wall 0..22 on y=0, floor at -0.05, 6 doors
lv0 = "lvb50c34e46c"
wall = json.loads(q("select Json from b3d_Elements where Tpl='wall'").fetchone()[0])
wall.update(x=0, y=0, x2=22, y2=0, type=wall200["id"])
q("update b3d_Elements set Json=?, Type=? where Id=?", json.dumps(wall), wall200["id"], wall["id"])
flo = json.loads(q("select Json from b3d_Elements where Tpl='floor'").fetchone()[0])
flo.update(x=-1, y=2, baseOff=-0.05)
flo["sk"] = [[[0, 0], [0, -4], [24, -4], [24, 0]]]
q("update b3d_Elements set Json=? where Id=?", json.dumps(flo), flo["id"])
dtpl = json.loads(q("select Json from b3d_Elements where Tpl='door'").fetchone()[0])
q("delete from b3d_Elements where Tpl='door'")
XC = [2, 5.5, 9, 12.5, 16, 19.5]
doors = []
for i, (t, xc) in enumerate(zip(newtypes, XC)):
    d = dict(dtpl, id=f"el5d00d00{i+1}", type=t["id"], x=xc, y=0, ht=xc, host=wall["id"], base=lv0)
    d["inst"] = {"CungMo": False, "DaNguong": False, "LanhTo": True, "TiepCan": False, "VungTiepCan": False, "HienCanhKhuon": False}
    q("insert into b3d_Elements (Id,Tpl,Family,Type,Base,Json,UpdatedAt) values (?,?,?,?,?,?,datetime('now'))",
      d["id"], "door", FAM, t["id"], lv0, json.dumps(d, ensure_ascii=False))
    doors.append((d, t))
mk = json.loads(q("select Json from b4d_MarkStore").fetchone()[0]); mk["seq"] = {}
q("update b4d_MarkStore set Json=?", json.dumps(mk))

# 4. levels: FFL / SFL / top of opening
B = json.loads(q("select Json from b3d_Building").fetchone()[0])
B["levels"][0]["name"] = "FFL ±0.000"
B["levels"] += [{"id": "lv5d0000sfl", "name": "SFL -0.050", "elev": -0.05},
                {"id": "lv5d0000top", "name": "Đỉnh lỗ +2.220", "elev": 2.22}]
q("update b3d_Building set Json=?", json.dumps(B, ensure_ascii=False))
db.commit(); db.close()

# 5. views: one elevation per door (south side, looking +y), line on wall centre
sp = os.path.join(tmp, "bim2d", "store.json")
st = json.load(open(sp, encoding="utf-8")); D = st["docs"]
for k in list(D):
    if k.endswith(".lv:Tầng 1"): D[k.replace("Tầng 1", "FFL ±0.000")] = D.pop(k)
secs = json.loads(D["innoPlan.sec@"]); crop = json.loads(D["innoPlan.crop@"])
HALF = 2.0
ELY = 0.0  # line on wall centreline: InnoBIM elevation = section, hatch only where cut
for i, (d, t) in enumerate(doors):
    W = t["values"]["W"]; Hlt = t["values"]["Hlt"]; xc = d["x"]
    sid = f"sd{i+1:02d}el"
    secs.append({"id": sid, "name": f"MĐ {t['typeMark']} {t['name']}", "a": [xc - HALF, ELY], "b": [xc + HALF, ELY],
                 "m": [xc, ELY], "side": 1, "depth": 0.5, "kind": "el"})
    e = W / 2 + 0.02 + 0.3 + 0.35
    crop["sec:" + sid] = {"on": True, "show": False, "box": [round(HALF - e, 3), -0.45, round(HALF + e, 3), round(2.22 + Hlt + 0.45, 3)]}
D["innoPlan.sec@"] = json.dumps(secs, ensure_ascii=False, separators=(",", ":"))
D["innoPlan.crop@"] = json.dumps(crop, ensure_ascii=False, separators=(",", ":"))
json.dump(st, open(sp, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# 6. manifest checksum, zip
mp = os.path.join(tmp, "manifest.json"); M = json.load(open(mp, encoding="utf-8"))
M["dataDbChecksum"] = hashlib.sha256(open(os.path.join(tmp, "data.db"), "rb").read()).hexdigest()
json.dump(M, open(mp, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("types:", [(t["name"], t["values"]["W"], t["values"]["KieuLanhTo"], t["values"]["Hlt"]) for t in newtypes])
print("doors:", [(d["id"], d["x"]) for d, _ in doors]); print("views:", len(secs), "levels:", [l["name"] for l in B["levels"]])
if dry: print("dry run, not written"); sys.exit(0)
names = zipfile.ZipFile(src).namelist()
with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
    for nme in names: z.write(os.path.join(tmp, nme), nme)
shutil.rmtree(tmp)
print("wrote", out)
