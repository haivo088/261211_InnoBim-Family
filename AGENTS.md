# InnoBim-Family: guide for AI

Goal: use AI to build a library of architectural families (.ifa) for InnoBIM,
following shared conventions, machine-checkable.

InnoBIM is its own software, not Revit. A family is a `.ifa` file (ZIP containing `family.json`).
`family.json` is a declarative description (planes, dimensions, solids, type table): AI writes it directly, not via Revit.

## Folder map

| Path | Content |
|---|---|
| `docs/quy-uoc-chung/quy-uoc-family.md` | .ifa format, file locations, groups, naming, parameters |
| `docs/quy-uoc-chung/tieu-chi-lod350.md` | LOD 350 criteria and the machine-checked part |
| `docs/quy-uoc-chung/mau-cua-di.md` | Doors: door template, common frame, door kind → sample family, symbol lines, test cases |
| `docs/quy-uoc-chung/mau-cua-so.md` | Windows: window template, differences from doors, window kind → sample family |
| `docs/ke-hoach-trien-khai/ke-hoach-family.md` | Families to build, status |
| `docs/ke-hoach-trien-khai/bao-cao-ket-qua.md` | Result log for each finished family |
| `INB-SharedParameter.json` | Shared parameters (code, name, type) |
| `family/<Nhom>/<Ten>/family.json` | Family source written by AI (one folder per family) |
| `family/<Nhom>/<Ten>/thu.json` | Family behavior test cases (run automatically by kiem-ifa) |
| `family/<Nhom>/<Ten>/giai-thich.json` | Optional: part id → callout number, legend, dims for the explainer image (`ve-giai-thich.mjs`) |
| `scripts/` | Check, preview-render, packaging scripts |
| `dist/<Nhom>/<Ten>.ifa` | Packaged .ifa, same layout as the InnoBIM library (`Libraries/<Nhom>/`) |
| `family/<Nhom>/<Ten>/preview.png`, `xem-truoc.png` | Rendered by `xem-truoc.mjs`: preview is packed into .ifa; xem-truoc (plan, front elevation, 3D) is for review, not packed |

## Workflow for one family

1. Pick the template and read a sample family of the same kind (doors: read [mau-cua-di.md](docs/quy-uoc-chung/mau-cua-di.md), windows: [mau-cua-so.md](docs/quy-uoc-chung/mau-cua-so.md), then a family from the table in section 3).
2. Write `family/<Nhom>/<Ten>/family.json` per [quy-uoc-family.md](docs/quy-uoc-chung/quy-uoc-family.md).
3. Write `thu.json` next to family.json (format at the top of `scripts/thu-family.mjs`; sample: `family/CuaDi/INB-CuaDi-Nhom-1Canh/thu.json`).
   Check: `node scripts/kiem-ifa.mjs family/<Nhom>/<Ten>/family.json` → fix until every type and every test case is ĐẠT.
4. Render: `node scripts/xem-truoc.mjs family/<Nhom>/<Ten>/family.json`; if `xem-truoc.png` looks wrong, fix before opening InnoBIM.
   After editing family.json, re-render (preview.png stores the family.json hash; on mismatch LD18 reports a stale image).
5. Package .ifa → user test-opens in InnoBIM, approves → add to the shared library.
6. Add one line to `bao-cao-ket-qua.md`, update the TT column in `ke-hoach-family.md`.

Roles: AI writes and fixes per error reports · scripts check structure, formulas, rules, build geometry for every type ·
human approves the list, values, and views geometry in InnoBIM.

## Principles

- Geometry follows reference planes + parameter-driven dimensions; no hard-coded coordinates.
- Units in files: mm, degrees.
- Never overwrite libraries in the install or `C:\ProgramData\InnoPro`: propose → approve → copy, with a backup.
- Don't send project data outside the company.

## Commands

- Generated families: edit the generator, not family.json by hand. `[<Ten>]` = one family; `--so` = compare only, differs → exit 1. thu.json stays hand-written. Then run lam-family.
  - Sliding (2-leaf doors and windows, `Truot3Canh`, `Truot4Canh`, `Truot6Canh`, 90° corner `TruotGoc` via `goc: true` + `dungGoc()`): `node scripts/sinh-truot.mjs [<Ten>] [--so]`.
  - Hinged (`Nhom-1Canh`, `Thep-ChongChay1Canh`, `Thep-ChongChay2Canh`, `Nhom-LaSach2Canh`, `Nhom-2CanhKinhTren`): `node scripts/sinh-cua-quay.mjs [<Ten>] [--so]`.
  - Wall/floor LOD 350 parts (opening, lintel, side posts, sill, wedges, access zone, trims, Btt, rules; mau-cua-di 6.2): `scripts/lod350-cua.mjs` (`lod350(opts)` + `lay`). New door generators use it; sinh-truot does not yet.
- Standard 6.3 test cases: `node scripts/sinh-thu.mjs <family.json> [--out <file>] [--so] [--ghi]` → generates `[6.3]` cases by code and runs them.
  `--so`: compare with thu.json (missing/different → exit 1). `--ghi`: replace thu.json, old one kept as `thu.json.bak-<n>`. Never overwrites otherwise.
- Steps 3–5 in one command: `node scripts/lam-family.mjs <family.json|folder>` → render, check `--lod350 --co-gian` (incl. thu.json), package, check .ifa;
  `--bo-co-gian` skips the stretch test (≈2× faster). One ĐẠT/LỖI line per family (on error: prints the tail of the failed step). Only accepts families in the repo's `family/<Nhom>/<Ten>/`.
- Check: `node scripts/kiem-ifa.mjs <file.ifa|family.json|folder>` (Node ≥18; uses the builder in the InnoBIM install,
  relocate with env var `INNOBIM_VIEWER`). Add `--lod350`: criteria LD7, LD10, LD16, LD18 count as errors.
  Add `--co-gian`: simulates InnoBIM's "Thử co giãn" (`scripts/co-gian.mjs`): every free length ×0.5→1.5 (step 0.025), each bool flipped once;
  in-range values blocked by a rule or failing to build are errors (out-of-range values skipped). Pure functions only, no solid build.
  Unknown flag → `Tham số lạ`, exit code 2. Folder: checks only `family.json` and `*.ifa` (skips `assets/`, `node_modules/`, dot-folders).
  If `thu.json` sits next to family.json its test cases run too; a failed case is an error (so packaging is blocked too).
  `cases` must be a non-empty array; unknown keys are errors; elements in nested families are written `<nestId>.<k>.<id>`.
- Render previews: `node scripts/xem-truoc.mjs <family.json|folder>` → `preview.png` (256×256, 3D) and `xem-truoc.png`
  (plan cut at +1200, front elevation, 3D, overall dimensions) next to family.json. `--type <name>`, `--cat <mm>` (≤0: no cut);
  .ifa files need `--out <folder>`.
  `--inst <Key>=<value>` (repeatable, type or instance params, e.g. `--inst CungMo=true`): writes only `xem-truoc.<Key>-<value>.png`, never preview.png. Blue lines = 2D symbols, dark grey on plan = cut parts.
- Explainer image (any door/window): `node scripts/ve-giai-thich.mjs <family.json>` → elevation, plan cut, section details, numbered callouts, legend.
  Drawn from the family's real solids (same builder as xem-truoc; shared code in `scripts/ve-khoi.mjs`) plus a host wall cut by the family's own voids.
  Needs `giai-thich.json` next to family.json (format at the top of the script; sample: `family/CuaDi/INB-CuaDi-Nhom-1Canh/giai-thich.json`, which writes `docs/quy-uoc-chung/hinh/cua-di-lod350.svg` + `.png`).
  Output: `--out`, else `out` in giai-thich.json, else `<family folder>/giai-thich.*`. Hash of family.json + giai-thich.json inside; `--kiem`: stale image → exit 1.
- Package .ifa: `node scripts/dong-goi-ifa.mjs <family.json|folder>` → `dist/<Nhom>/<Ten>.ifa`
  (checks first, LỖI families are not packaged; `--out <folder>` → `<folder>/<Nhom>/<Ten>.ifa`, `--bo-kiem`, `--lod350`; never writes to the install/ProgramData).
  Families outside `family/<Nhom>/<Ten>/` are rejected unless `--out` is given (then writes `<folder>/<Ten>.ifa`).
  ZIP dates are fixed: same source → same bytes.
