"""Análisis de las sesiones de eye tracking de Wayfinder.

Cruza la mirada (gaze.csv, de track.py) con lo que había en pantalla (ui.jsonl, del registro de la app)
y produce métricas por zona (AOI), mapas de calor sobre capturas reales y zonas frías.

Uso:
    python analyze.py                       # todas las sesiones de ./sesiones
    python analyze.py sesiones/P01_T1 ...   # solo esas
    python analyze.py --disp 1.5 --dur 100  # parámetros de fijación (grados aprox. / ms)

Salida en ./informe/: informe.html, resumen.csv, aois.csv, transiciones.csv, zonas_frias.csv y PNG.
"""
from __future__ import annotations

import argparse
import html
import json
import math
from pathlib import Path

import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.colors import LinearSegmentedColormap  # noqa: E402
from scipy.ndimage import gaussian_filter  # noqa: E402

HERE = Path(__file__).resolve().parent
VIEW_LABEL = {"buscar": "1 · Buscar", "explorar": "2 · Explorar", "evaluar": "3 · Evaluar",
              "evaluar-tabla": "3 · Evaluar · Comparar"}
HEAT = LinearSegmentedColormap.from_list("heat", [(0, (0.15, 0.35, 0.9, 0)), (0.25, (0.15, 0.55, 0.95, .45)),
                                                  (0.5, (0.3, 0.8, 0.4, .6)), (0.75, (1, 0.8, 0.1, .75)),
                                                  (1, (0.85, 0.1, 0.05, .85))])
TEMP = LinearSegmentedColormap.from_list("temp", ["#2f6fdf", "#9cc3f5", "#f3e3a0", "#f28b3c", "#c8281e"])


# ---------------------------------------------------------------- carga
def load_session(d: Path) -> dict | None:
    gz, ui = d / "gaze.csv", d / "ui.jsonl"
    if not gz.exists() or not ui.exists():
        print(f"  · {d.name}: falta {'gaze.csv' if not gz.exists() else 'ui.jsonl'}, se omite")
        return None
    gaze = pd.read_csv(gz)
    events = [json.loads(l) for l in ui.read_text(encoding="utf-8").splitlines() if l.strip()]
    meta = json.loads((d / "meta.json").read_text(encoding="utf-8")) if (d / "meta.json").exists() else {}
    shots = pd.read_csv(d / "shots.csv") if (d / "shots.csv").exists() else pd.DataFrame(columns=["t", "file"])
    return {"id": d.name, "dir": d, "gaze": gaze, "events": events, "meta": meta, "shots": shots}


def window_frames(events: list[dict]) -> pd.DataFrame:
    """Tabla temporal de cómo estaba la ventana: origen de la página en la pantalla (px CSS) y escala."""
    rows, ox, oy, dpr = [], None, None, 1.0
    for e in events:
        if e["type"] in ("start", "layout") and "win" in e:
            w = e["win"]; dpr = w.get("dpr", 1) or 1
            if ox is None or e["type"] == "start":
                if w.get("fullscreen"):
                    ox = oy = 0
                elif w["outerW"] < w["innerW"] or w["outerH"] < w["innerH"]:  # ventana incrustada: sin marco medible
                    ox, oy = w["screenX"], w["screenY"]
                else:  # estimación con el marco del navegador; se corrige con el primer evento "origin"
                    bx = max(0, (w["outerW"] - w["innerW"]) / 2)
                    ox = w["screenX"] + bx
                    oy = w["screenY"] + (w["outerH"] - w["innerH"]) - bx
            rows.append((e["t"], ox, oy, dpr, w["innerW"], w["innerH"]))
        elif e["type"] == "origin":  # medido con el ratón: exacto
            ox, oy, dpr = e["ox"], e["oy"], e.get("dpr", dpr)
            iw, ih = (rows[-1][4], rows[-1][5]) if rows else (None, None)
            rows.append((e["t"], ox, oy, dpr, iw, ih))
    return pd.DataFrame(rows, columns=["t", "ox", "oy", "dpr", "iw", "ih"]).sort_values("t")


def layouts(events: list[dict]) -> list[dict]:
    return sorted((e for e in events if e["type"] == "layout"), key=lambda e: e["t"])


# ---------------------------------------------------------------- fijaciones (I-DT)
def idt(t: np.ndarray, x: np.ndarray, y: np.ndarray, max_disp: float, min_dur: float) -> pd.DataFrame:
    """I-DT (Salvucci & Goldberg, 2000): ventana mínima de min_dur ms con dispersión ≤ max_disp px."""
    out, i, n = [], 0, len(t)
    while i < n:
        j = i
        while j < n and t[j] - t[i] < min_dur:
            j += 1
        if j >= n:
            break
        disp = (x[i:j + 1].max() - x[i:j + 1].min()) + (y[i:j + 1].max() - y[i:j + 1].min())
        if disp <= max_disp:
            while j + 1 < n:
                xs, ys = x[i:j + 2], y[i:j + 2]
                if (xs.max() - xs.min()) + (ys.max() - ys.min()) > max_disp or t[j + 1] - t[j] > 150:
                    break
                j += 1
            out.append((t[i], t[j], t[j] - t[i], x[i:j + 1].mean(), y[i:j + 1].mean()))
            i = j + 1
        else:
            i += 1
    return pd.DataFrame(out, columns=["start", "end", "dur", "sx", "sy"])


# ---------------------------------------------------------------- asignación a zonas
def smallest_hit(rects: list[dict], px: float, py: float, iw: float, ih: float) -> str | None:
    best, area = None, math.inf
    for r in rects:
        x, y, w, h = r["b"]
        X, Y, W, H = x * iw, y * ih, w * iw, h * ih
        if X <= px <= X + W and Y <= py <= Y + H and W * H < area:
            best, area = r["k"], W * H
    return best


def aoi_name(key: str | None) -> str:
    return key.split("|", 2)[2] if key else "Fuera de las zonas"


def map_fixations(fx: pd.DataFrame, wf: pd.DataFrame, lays: list[dict]) -> pd.DataFrame:
    if fx.empty or not lays:
        return fx.assign(view=None, px=np.nan, py=np.nan, zone=None, elem=None)
    lt = np.array([l["t"] for l in lays])
    wt = wf["t"].to_numpy()
    views, pxs, pys, zones, elems = [], [], [], [], []
    for _, f in fx.iterrows():
        li = max(0, np.searchsorted(lt, f.start, side="right") - 1)
        wi = max(0, np.searchsorted(wt, f.start, side="right") - 1)
        L, W = lays[li], wf.iloc[wi]
        dpr = W.dpr or 1
        px, py = f.sx / dpr - W.ox, f.sy / dpr - W.oy  # pantalla (px físicos) → página (px CSS)
        iw, ih = L["win"]["innerW"], L["win"]["innerH"]
        inside = 0 <= px <= iw and 0 <= py <= ih
        views.append(L["view"]); pxs.append(px); pys.append(py)
        zones.append(smallest_hit(L["z"], px, py, iw, ih) if inside else None)
        elems.append(smallest_hit(L["e"], px, py, iw, ih) if inside else None)
    return fx.assign(view=views, px=pxs, py=pys, zone=zones, elem=elems)


# ---------------------------------------------------------------- métricas
def k_coefficient(fx: pd.DataFrame) -> float:
    """Coeficiente K (Krejtz et al., 2016): > 0 atención focal, < 0 ambiental (exploración)."""
    if len(fx) < 3:
        return float("nan")
    d = fx["dur"].to_numpy()[:-1]
    a = np.hypot(np.diff(fx["sx"]), np.diff(fx["sy"]))
    if d.std() == 0 or a.std() == 0:
        return float("nan")
    return float(np.mean((d - d.mean()) / d.std() - (a - a.mean()) / a.std()))


def entropy(counts: pd.Series) -> float:
    p = counts[counts > 0] / counts.sum()
    return float(-(p * np.log2(p)).sum() / math.log2(len(p))) if len(p) > 1 else 0.0


def aoi_metrics(fx: pd.DataFrame, lays: list[dict], level: str) -> pd.DataFrame:
    """Por vista y zona: TTFF desde que se entra a la vista, tiempo de mirada, fijaciones, visitas."""
    col = "zone" if level == "z" else "elem"
    rows = []
    entry = {}
    for l in lays:  # primera vez que se ve cada vista
        entry.setdefault(l["view"], l["t"])
    for view, g in fx.groupby("view"):
        view_time = g["dur"].sum()
        seq = g[col].fillna("—").tolist()
        visits = pd.Series([k for i, k in enumerate(seq) if i == 0 or seq[i - 1] != k]).value_counts()
        for key, h in g.groupby(col):
            rows.append({
                "vista": VIEW_LABEL.get(view, view), "zona": aoi_name(key),
                "ttff_s": round((h["start"].min() - entry.get(view, h["start"].min())) / 1000, 2),
                "mirada_s": round(h["dur"].sum() / 1000, 2),
                "pct_vista": round(100 * h["dur"].sum() / view_time, 1) if view_time else 0,
                "fijaciones": len(h), "fij_media_ms": round(h["dur"].mean()),
                "visitas": int(visits.get(key, 0)), "revisitas": max(0, int(visits.get(key, 0)) - 1),
            })
    return pd.DataFrame(rows)


def visible_aois(lays: list[dict]) -> pd.DataFrame:
    """Todas las zonas que estuvieron en pantalla (para encontrar las que nadie miró)."""
    seen = {(l["view"], r["k"]) for l in lays for r in l["z"]}
    return pd.DataFrame([{"vista": VIEW_LABEL.get(v, v), "zona": aoi_name(k)} for v, k in seen])


def transitions(fx: pd.DataFrame) -> pd.DataFrame:
    rows = []
    for view, g in fx.dropna(subset=["zone"]).groupby("view"):
        z = g["zone"].map(aoi_name).tolist()
        for a, b in zip(z, z[1:]):
            if a != b:
                rows.append({"vista": VIEW_LABEL.get(view, view), "desde": a, "hacia": b})
    if not rows:
        return pd.DataFrame(columns=["vista", "desde", "hacia", "n"])
    return pd.DataFrame(rows).value_counts().rename("n").reset_index()


# ---------------------------------------------------------------- imágenes
def heatmap_on_shot(shot: Path, fx: pd.DataFrame, out: Path, title: str, sigma_px: float) -> None:
    img = plt.imread(shot)
    H, W = img.shape[:2]
    grid = np.zeros((H // 4 + 1, W // 4 + 1))
    for _, f in fx.iterrows():
        gx, gy = int(f.sx // 4), int(f.sy // 4)
        if 0 <= gx < grid.shape[1] and 0 <= gy < grid.shape[0]:
            grid[gy, gx] += f.dur
    grid = gaussian_filter(grid, sigma_px / 4)
    if grid.max() > 0:
        grid /= grid.max()
    fig = plt.figure(figsize=(W / 160, H / 160), dpi=160)
    ax = fig.add_axes([0, 0, 1, 1]); ax.axis("off")
    ax.imshow(img); ax.imshow(grid, cmap=HEAT, extent=(0, W, H, 0), interpolation="bilinear")
    ax.text(16, H - 20, title, color="white", fontsize=11, bbox=dict(facecolor="#1c1b19", alpha=.75, edgecolor="none", pad=6))
    fig.savefig(out); plt.close(fig)


def aoi_temperature(shot: Path, layout: dict, wf_row, dwell: dict[str, float], out: Path, title: str) -> None:
    """Zonas pintadas de frío (azul, poca mirada) a caliente (rojo); sin color = nadie la miró."""
    img = plt.imread(shot)
    H, W = img.shape[:2]
    dpr, ox, oy = wf_row.dpr or 1, wf_row.ox, wf_row.oy
    iw, ih = layout["win"]["innerW"], layout["win"]["innerH"]
    top = max(dwell.values()) if dwell else 1
    fig = plt.figure(figsize=(W / 160, H / 160), dpi=160)
    ax = fig.add_axes([0, 0, 1, 1]); ax.axis("off"); ax.imshow(img)
    for r in sorted(layout["z"], key=lambda r: -r["b"][2] * r["b"][3]):
        x, y, w, h = r["b"]
        X, Y = (x * iw + ox) * dpr, (y * ih + oy) * dpr
        v = dwell.get(r["k"], 0)
        if v > 0:
            ax.add_patch(plt.Rectangle((X, Y), w * iw * dpr, h * ih * dpr, color=TEMP(v / top), alpha=.38, lw=0))
        ax.add_patch(plt.Rectangle((X, Y), w * iw * dpr, h * ih * dpr, fill=False, ec="#1c1b19", lw=.6, ls="--" if v == 0 else "-"))
        ax.text(X + 6, Y + 18, f"{aoi_name(r['k'])}  {100 * v / sum(dwell.values()):.0f}%" if v else f"{aoi_name(r['k'])}  · fría",
                fontsize=7, color="#1c1b19", bbox=dict(facecolor="white", alpha=.8, edgecolor="none", pad=2))
    ax.text(16, H - 20, title, color="white", fontsize=11, bbox=dict(facecolor="#1c1b19", alpha=.75, edgecolor="none", pad=6))
    fig.savefig(out); plt.close(fig)


# ---------------------------------------------------------------- informe
def table_html(df: pd.DataFrame, n: int = 40) -> str:
    return df.head(n).to_html(index=False, border=0, classes="t") if not df.empty else "<p class='m'>Sin datos.</p>"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sesiones", nargs="*", type=Path)
    ap.add_argument("--disp", type=float, default=1.5, help="dispersión máxima de una fijación, en grados aprox. (def. 1.5)")
    ap.add_argument("--dur", type=float, default=100, help="duración mínima de una fijación en ms (def. 100)")
    ap.add_argument("--px-por-grado", type=float, default=40, help="px físicos por grado visual a ~60 cm (def. 40)")
    ap.add_argument("--salida", type=Path, default=HERE / "informe")
    a = ap.parse_args()

    dirs = a.sesiones or sorted(p for p in (HERE / "sesiones").glob("*") if p.is_dir())
    out = a.salida; out.mkdir(parents=True, exist_ok=True)
    all_fx, summary, aoi_rows, elem_rows, seen_rows, trans_rows, imgs = [], [], [], [], [], [], []
    max_disp = a.disp * a.px_por_grado

    for d in dirs:
        s = load_session(Path(d))
        if not s:
            continue
        g = s["gaze"]
        valid = g[(g["valid"] == 1) & g["x"].notna()]
        fx = idt(valid["t"].to_numpy(float), valid["x"].to_numpy(float), valid["y"].to_numpy(float), max_disp, a.dur)
        lays, wf = layouts(s["events"]), window_frames(s["events"])
        fx = map_fixations(fx, wf, lays)
        fx["sesion"] = s["id"]
        all_fx.append(fx)
        dur_s = (g["t"].max() - g["t"].min()) / 1000 if len(g) else 0
        sacc = np.hypot(np.diff(fx["sx"]), np.diff(fx["sy"])) if len(fx) > 1 else np.array([np.nan])
        z_counts = fx.dropna(subset=["zone"]).groupby("zone")["dur"].sum()
        summary.append({
            "sesion": s["id"], "participante": s["meta"].get("participante", ""), "tarea": s["meta"].get("tarea", ""),
            "fuente": s["meta"].get("fuente", ""), "error_calib_px": s["meta"].get("error_validacion_px", ""),
            "duracion_s": round(dur_s, 1), "muestras_hz": round(len(g) / dur_s, 1) if dur_s else 0,
            "validas_pct": round(100 * len(valid) / len(g), 1) if len(g) else 0,
            "fijaciones": len(fx), "fij_media_ms": round(fx["dur"].mean()) if len(fx) else 0,
            "sacada_media_px": round(float(np.nanmean(sacc))) if len(fx) > 1 else 0,
            "en_pagina_pct": round(100 * fx["zone"].notna().mean(), 1) if len(fx) else 0,
            "K_focal_ambiental": round(k_coefficient(fx), 2), "entropia_zonas": round(entropy(z_counts), 2),
        })
        for level, bucket in (("z", aoi_rows), ("e", elem_rows)):
            m = aoi_metrics(fx, lays, level)
            if not m.empty:
                bucket.append(m.assign(sesion=s["id"]))
        seen_rows.append(visible_aois(lays).assign(sesion=s["id"]))
        tr = transitions(fx)
        if not tr.empty:
            trans_rows.append(tr.assign(sesion=s["id"]))

        # imágenes: por cada captura, las fijaciones ocurridas mientras estaba en pantalla
        if not s["shots"].empty:
            st = s["shots"].sort_values("t").reset_index(drop=True)
            ends = list(st["t"][1:]) + [math.inf]
            ranked = []
            for i, row in st.iterrows():
                part = fx[(fx["start"] >= row.t) & (fx["start"] < ends[i])]
                if len(part) >= 3 and (s["dir"] / row.file).exists():
                    ranked.append((part["dur"].sum(), i, row, part))
            for _, i, row, part in sorted(ranked, key=lambda r: -r[0])[:6]:
                view = part["view"].mode().iat[0] if part["view"].notna().any() else "?"
                title = f"{s['id']} · {VIEW_LABEL.get(view, view)} · {part['dur'].sum() / 1000:.1f} s"
                hp = out / f"calor_{s['id']}_{i:02d}.png"
                heatmap_on_shot(s["dir"] / row.file, part, hp, title, sigma_px=a.px_por_grado)
                li = max(0, np.searchsorted([l["t"] for l in lays], row.t, side="right") - 1)
                wi = max(0, np.searchsorted(wf["t"].to_numpy(), row.t, side="right") - 1)
                tp = out / f"zonas_{s['id']}_{i:02d}.png"
                dwell = part.dropna(subset=["zone"]).groupby("zone")["dur"].sum().to_dict()
                aoi_temperature(s["dir"] / row.file, lays[li], wf.iloc[wi], dwell, tp, title + " · zonas")
                imgs.append((title, hp.name, tp.name))
        print(f"  · {s['id']}: {len(fx)} fijaciones, {summary[-1]['validas_pct']} % de muestras válidas")

    if not summary:
        print("No hay sesiones con gaze.csv y ui.jsonl."); return

    res = pd.DataFrame(summary)
    aois = pd.concat(aoi_rows, ignore_index=True) if aoi_rows else pd.DataFrame()
    elems = pd.concat(elem_rows, ignore_index=True) if elem_rows else pd.DataFrame()
    trans = pd.concat(trans_rows, ignore_index=True) if trans_rows else pd.DataFrame()
    seen = pd.concat(seen_rows, ignore_index=True).drop_duplicates()
    n_ses = res["sesion"].nunique()

    # agregado entre sesiones y zonas frías (visibles pero miradas por pocos)
    agg = pd.DataFrame()
    if not aois.empty:
        agg = (aois.groupby(["vista", "zona"]).agg(sesiones=("sesion", "nunique"), mirada_s=("mirada_s", "sum"),
                                                     pct_vista_medio=("pct_vista", "mean"), ttff_mediana_s=("ttff_s", "median"),
                                                     fijaciones=("fijaciones", "sum"), revisitas=("revisitas", "sum"))
               .reset_index().sort_values(["vista", "mirada_s"], ascending=[True, False]))
        agg["pct_vista_medio"] = agg["pct_vista_medio"].round(1)
    shown = seen.groupby(["vista", "zona"])["sesion"].nunique().rename("visible_en").reset_index()
    looked = aois.groupby(["vista", "zona"])["sesion"].nunique().rename("miraron").reset_index() if not aois.empty else pd.DataFrame(columns=["vista", "zona", "miraron"])
    cold = shown.merge(looked, how="left").fillna({"miraron": 0})
    cold["pct_la_miro"] = (100 * cold["miraron"] / cold["visible_en"]).round(0)
    cold = cold[cold["pct_la_miro"] < 50].sort_values(["pct_la_miro", "vista"])

    res.to_csv(out / "resumen.csv", index=False, encoding="utf-8-sig")
    aois.to_csv(out / "aois.csv", index=False, encoding="utf-8-sig")
    elems.to_csv(out / "elementos.csv", index=False, encoding="utf-8-sig")
    agg.to_csv(out / "aois_agregado.csv", index=False, encoding="utf-8-sig")
    trans.to_csv(out / "transiciones.csv", index=False, encoding="utf-8-sig")
    cold.to_csv(out / "zonas_frias.csv", index=False, encoding="utf-8-sig")
    pd.concat(all_fx, ignore_index=True).to_csv(out / "fijaciones.csv", index=False, encoding="utf-8-sig")

    css = """body{font:14px/1.5 Inter,system-ui,sans-serif;color:#1c1b19;background:#f6f5f2;margin:0;padding:32px;max-width:1280px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:16px;margin:32px 0 8px}.m{color:#78716c}
.t{border-collapse:collapse;background:#fff;font-size:13px;width:100%}.t th,.t td{padding:6px 10px;border-bottom:1px solid #e7e5e1;text-align:left}
.t th{background:#efeeea;font-weight:600}figure{margin:16px 0;background:#fff;padding:8px;border:1px solid #e7e5e1;border-radius:10px}
figure img{width:100%;display:block}.g{display:grid;grid-template-columns:1fr 1fr;gap:12px}"""
    figs = "".join(f"<h3>{html.escape(t)}</h3><div class='g'><figure><img src='{h}'></figure><figure><img src='{z}'></figure></div>" for t, h, z in imgs)
    doc = f"""<!doctype html><meta charset="utf-8"><title>Eye tracking · Wayfinder</title><style>{css}</style>
<h1>Eye tracking · Wayfinder</h1><p class="m">{n_ses} sesión(es) · fijaciones I-DT (dispersión ≤ {max_disp:.0f} px, ≥ {a.dur:.0f} ms).
TTFF = tiempo desde que se entra a la vista hasta la primera mirada a la zona. K &gt; 0: atención focal; K &lt; 0: exploración.</p>
<h2>Resumen por sesión</h2>{table_html(res)}
<h2>Zonas: agregado entre sesiones</h2>{table_html(agg, 80)}
<h2>Zonas frías</h2><p class="m">Zonas que estuvieron en pantalla pero que menos de la mitad de los participantes miró.</p>{table_html(cold, 60)}
<h2>Transiciones más frecuentes</h2>{table_html(trans.groupby(['vista', 'desde', 'hacia'])['n'].sum().reset_index().sort_values('n', ascending=False) if not trans.empty else trans, 30)}
<h2>Mapas de calor y temperatura de zonas</h2><p class="m">Izquierda: densidad de fijaciones (ponderada por duración). Derecha: % de mirada por zona, de frío (azul) a caliente (rojo); línea discontinua = nadie la miró.</p>{figs or "<p class='m'>Sin capturas de pantalla.</p>"}"""
    (out / "informe.html").write_text(doc, encoding="utf-8")
    print(f"\nInforme: {out / 'informe.html'}")


if __name__ == "__main__":
    main()
