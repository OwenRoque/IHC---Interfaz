"""Informe de eye tracking de Wayfinder: mapa de calor y recorrido de la mirada en el tiempo.

Cruza la mirada (gaze.csv, de track.py) con lo que había en pantalla (ui.jsonl, del registro de la app,
y shots/, las capturas) y genera un informe interactivo en ./informe/index.html (React + Astryx,
compilado en informe-app/dist). El informe se abre con doble clic, sin servidor, y la carpeta
./informe se puede compartir completa.

Uso:
    python analyze.py                        # todas las sesiones de ./sesiones
    python analyze.py sesiones/P01_attempt1 ...    # solo esas
    python analyze.py --disp 2.5 --dur 100   # fijaciones: dispersión (grados aprox.) y duración mínima (ms)

Además del informe deja dos CSV por si se necesitan: fijaciones.csv y tiempo_por_zona.csv.
"""
from __future__ import annotations

import argparse
import json
import math
import shutil
from datetime import datetime
from pathlib import Path

import cv2
import numpy as np
import pandas as pd

HERE = Path(__file__).resolve().parent
APP_DIST = HERE / "informe-app" / "dist"
VIEW_LABEL = {"buscar": "Buscar", "buscar-resultados": "Buscar · Resultados", "explorar": "Explorar",
              "evaluar": "Evaluar", "evaluar-tabla": "Evaluar · Comparar", "evaluar-carga": "Evaluar · Revisión de la IA",
              "evaluar-revision": "Evaluar · Revisar paper", "evaluar-cierre": "Evaluar · Cierre"}


# ---------------------------------------------------------------- carga
def load_session(d: Path) -> dict | None:
    gz, ui = d / "gaze.csv", d / "ui.jsonl"
    if not gz.exists() or not ui.exists():
        print(f"  · {d.name}: falta {'gaze.csv' if not gz.exists() else 'ui.jsonl'}, se omite")
        return None
    gaze = pd.read_csv(gz)
    events = sorted((json.loads(l) for l in ui.read_text(encoding="utf-8").splitlines() if l.strip()), key=lambda e: e["t"])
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
    return [e for e in events if e["type"] == "layout"]


def screen_of(e: dict) -> str | None:
    """Pantalla de la app en un evento. Las grabaciones anteriores a «buscar-resultados» solo decían «buscar»:
    si la lista de resultados estaba en pantalla, era la de resultados."""
    v = e.get("view")
    if v == "buscar" and e["type"] == "layout" and any(z["k"].endswith("|Lista de resultados") for z in e.get("z", [])):
        return "buscar-resultados"
    return v


def view_changes(events: list[dict]) -> tuple[np.ndarray, list[str]]:
    """Momentos en que cambia la pantalla de la app (eventos view y layout)."""
    ts, vs = [], []
    for e in events:
        if e["type"] not in ("view", "layout") or (e["type"] == "view" and e.get("view") == "buscar"):
            continue  # «buscar» a secas es ambiguo: decide el layout que llega justo después
        v = screen_of(e)
        if v and (not vs or vs[-1] != v):
            ts.append(e["t"]); vs.append(v)
    return np.array(ts, dtype=float), vs


def view_at(ts: np.ndarray, vs: list[str], t: np.ndarray) -> list[str]:
    if not vs:
        return ["buscar"] * len(t)
    idx = np.clip(np.searchsorted(ts, t, side="right") - 1, 0, len(vs) - 1)
    return [vs[i] for i in idx]


# ---------------------------------------------------------------- fijaciones (I-DT, ajustado a webcam)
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
                if (xs.max() - xs.min()) + (ys.max() - ys.min()) > max_disp or t[j + 1] - t[j] > 250:
                    break
                j += 1
            out.append([t[i], t[j], t[j] - t[i], x[i:j + 1].mean(), y[i:j + 1].mean()])
            i = j + 1
        else:
            i += 1
    return pd.DataFrame(out, columns=["start", "end", "dur", "sx", "sy"])


def merge_close(fx: pd.DataFrame, max_dist: float, max_gap: float) -> pd.DataFrame:
    """Une fijaciones seguidas muy próximas: con webcam el ruido parte una misma fijación en varias."""
    if len(fx) < 2:
        return fx
    rows = [fx.iloc[0].to_dict()]
    for _, f in fx.iloc[1:].iterrows():
        p = rows[-1]
        if f.start - p["end"] <= max_gap and math.hypot(f.sx - p["sx"], f.sy - p["sy"]) <= max_dist:
            w1, w2 = max(p["dur"], 1), max(f.dur, 1)
            p.update(end=f.end, dur=f.end - p["start"], sx=(p["sx"] * w1 + f.sx * w2) / (w1 + w2),
                     sy=(p["sy"] * w1 + f.sy * w2) / (w1 + w2))
        else:
            rows.append(f.to_dict())
    return pd.DataFrame(rows)


# ---------------------------------------------------------------- asignación a zonas
def smallest_hit(rects: list[dict], px: float, py: float, iw: float, ih: float) -> str | None:
    best, area = None, math.inf
    for r in rects:
        x, y, w, h = r["b"]
        X, Y, W, H = x * iw, y * ih, w * iw, h * ih
        if X <= px <= X + W and Y <= py <= Y + H and W * H < area:
            best, area = r["k"], W * H
    return best


def aoi_name(key) -> str:
    return key.split("|", 2)[2] if isinstance(key, str) and key else "Fuera de las zonas"


def map_zones(fx: pd.DataFrame, wf: pd.DataFrame, lays: list[dict]) -> list[str | None]:
    if fx.empty or not lays or wf.empty:
        return [None] * len(fx)
    lt = np.array([l["t"] for l in lays]); wt = wf["t"].to_numpy()
    zones = []
    for _, f in fx.iterrows():
        L = lays[max(0, np.searchsorted(lt, f.start, side="right") - 1)]
        W = wf.iloc[max(0, np.searchsorted(wt, f.start, side="right") - 1)]
        dpr = W.dpr or 1
        px, py = f.sx / dpr - W.ox, f.sy / dpr - W.oy  # pantalla (px físicos) → página (px CSS)
        iw, ih = L["win"]["innerW"], L["win"]["innerH"]
        zones.append(smallest_hit(L["z"], px, py, iw, ih) if 0 <= px <= iw and 0 <= py <= ih else None)
    return zones


# ---------------------------------------------------------------- calidad de la mirada
def gaze_gaps(g: pd.DataFrame, sw: int, sh: int, t0: float, bin_ms: int = 1000) -> list[list]:
    """Tramos en que la mirada no estuvo en la pantalla, por segundos: [inicio ms, fin ms, tipo, lado].
    tipo 1 = estimada fuera de la pantalla (lado: derecha, izquierda, arriba, abajo); 2 = sin rostro o parpadeo."""
    ok = (g["valid"] == 1) & g["x"].notna()
    inside = ok & (g.x >= 0) & (g.x < sw) & (g.y >= 0) & (g.y < sh)
    b = ((g["t"] - t0) // bin_ms).astype(int)
    out = []
    for k, gb in g.groupby(b):
        ins, off = inside[gb.index].mean(), (ok[gb.index] & ~inside[gb.index]).mean()
        if ins >= 0.5:
            continue
        kind = 1 if off >= 1 - ins - off else 2
        if kind == 1:
            o = gb[ok[gb.index] & ~inside[gb.index]]
            dx = max(0.0, -o.x.median(), o.x.median() - sw); dy = max(0.0, -o.y.median(), o.y.median() - sh)
            side = ("derecha" if o.x.median() >= sw else "izquierda") if dx >= dy else ("abajo" if o.y.median() >= sh else "arriba")
        else:
            side = ""
        a, z = int(k * bin_ms), int((k + 1) * bin_ms)
        if out and out[-1][1] == a and out[-1][2] == kind and out[-1][3] == side:
            out[-1][1] = z
        else:
            out.append([a, z, kind, side])
    return out


def click_error(g: pd.DataFrame, events: list[dict]) -> dict | None:
    """Error de la mirada medido con los clics (al hacer clic se suele mirar el objetivo), en px de pantalla."""
    dpr = next((e["win"].get("dpr", 1) for e in events if e["type"] == "start" and "win" in e), 1) or 1
    v = g[(g["valid"] == 1) & g["x"].notna()]
    t = v["t"].to_numpy(float)
    d = []
    for e in events:
        if e["type"] != "click" or "sx" not in e:
            continue
        i, j = np.searchsorted(t, e["t"] - 400), np.searchsorted(t, e["t"] + 100)
        if j - i >= 2:
            w = v.iloc[i:j]
            d.append((w.x.median() - e["sx"] * dpr, w.y.median() - e["sy"] * dpr))
    if len(d) < 5:
        return None
    d = np.array(d)
    return {"clics": len(d), "error_px": int(np.median(np.hypot(d[:, 0], d[:, 1]))),
            "desvio_x": int(np.median(d[:, 0])), "desvio_y": int(np.median(d[:, 1]))}


# ---------------------------------------------------------------- capturas
def copy_shot(src: Path, dst: Path, max_w: int = 1600) -> bool:
    img = cv2.imread(str(src))
    if img is None:
        return False
    h, w = img.shape[:2]
    if w > max_w:
        img = cv2.resize(img, (max_w, round(h * max_w / w)), interpolation=cv2.INTER_AREA)
    dst.parent.mkdir(parents=True, exist_ok=True)
    return bool(cv2.imwrite(str(dst), img, [cv2.IMWRITE_JPEG_QUALITY, 82]))


# ---------------------------------------------------------------- una sesión → datos del informe
def build_session(s: dict, out: Path, max_disp: float, min_dur: float) -> tuple[dict, pd.DataFrame]:
    g = s["gaze"]
    sw, sh = s["meta"].get("pantalla_px") or [1920, 1080]
    valid = g[(g["valid"] == 1) & g["x"].notna()].copy()
    t0 = float(g["t"].min()); t_end = float(g["t"].max())
    vts, vvs = view_changes(s["events"])

    # muestras válidas dentro de la pantalla (el mapa de calor usa todas, ponderadas por su duración)
    valid = valid[(valid.x >= 0) & (valid.x < sw) & (valid.y >= 0) & (valid.y < sh)]
    valid["view"] = view_at(vts, vvs, valid["t"].to_numpy(float))

    # fijaciones
    fx = idt(valid["t"].to_numpy(float), valid["x"].to_numpy(float), valid["y"].to_numpy(float), max_disp, min_dur)
    fx = merge_close(fx, max_dist=max_disp * 0.6, max_gap=150)
    fx["view"] = view_at(vts, vvs, fx["start"].to_numpy(float)) if len(fx) else []
    fx["zone"] = map_zones(fx, window_frames(s["events"]), layouts(s["events"]))

    # pantallas en el orden de la app (Buscar, Resultados, Explorar, Evaluar, Comparar); las desconocidas al final
    order = list(VIEW_LABEL)
    views = sorted(dict.fromkeys(vvs or ["buscar"]), key=lambda v: order.index(v) if v in order else len(order))
    vidx = {v: i for i, v in enumerate(views)}
    dts = np.diff(valid["t"].to_numpy(float), append=valid["t"].iloc[-1] if len(valid) else 0).clip(0, 150)
    secs = {v: float(dts[(valid["view"] == v).to_numpy()].sum()) / 1000 for v in views}

    # segmentos de vista
    segs = []
    for i, (t, v) in enumerate(zip(vts, vvs)):
        a = max(t, t0); b = vts[i + 1] if i + 1 < len(vts) else t_end
        if b > a:
            segs.append({"vista": vidx[v], "t0": int(a - t0), "t1": int(b - t0)})

    # capturas: copia a informe/capturas/<sesión>/ y elige como fondo de cada vista la que más tiempo estuvo
    shots = s["shots"].sort_values("t").reset_index(drop=True)
    lays = layouts(s["events"]); lay_t = np.array([l["t"] for l in lays], float)
    caps, best = [], {}
    for i, r in shots.iterrows():
        end = shots["t"].iloc[i + 1] if i + 1 < len(shots) else t_end
        if end < t0:
            continue
        rel = f"capturas/{s['id']}/{int(r.t)}.jpg"
        if not copy_shot(s["dir"] / r.file, out / rel):
            continue
        v = view_at(vts, vvs, np.array([r.t], float))[0]
        caps.append({"t": int(max(r.t, t0) - t0), "src": rel, "vista": vidx.get(v, 0)})
        # fondo del mapa de calor: la captura que más tiempo estuvo, prefiriendo las que no tapan la pantalla
        # con un panel emergente de la barra (Avance, Asesor)
        L = lays[max(0, np.searchsorted(lay_t, r.t, side="right") - 1)] if lays else {"z": []}
        clean = not any(aoi_name(z["k"]).startswith("Panel · ") for z in L["z"])
        rank = (clean, min(end, t_end) - max(r.t, t0))
        if rank > best.get(v, (None, (False, -1)))[1]:
            best[v] = (rel, rank)

    # una fila por (paso, zona): "Barra superior" o "Fuera de las zonas" de Buscar y de Evaluar son filas distintas
    zkey = [(vidx.get(v, 0), aoi_name(z)) for v, z in zip(fx["view"], fx["zone"])] if len(fx) else []
    zones = list(dict.fromkeys(zkey))
    zidx = {z: i for i, z in enumerate(zones)}

    data = {
        "id": s["id"],
        "participante": s["meta"].get("participante", s["id"]),
        # sesiones antiguas guardaban "tarea" en lugar de "attempt"
        "intento": (f"intento {s['meta']['attempt']}" if s["meta"].get("attempt")
                    else f"tarea {s['meta']['tarea']}" if s["meta"].get("tarea") else ""),
        "fuente": s["meta"].get("fuente", ""),
        "pantalla": [int(sw), int(sh)],
        "duracion": int(t_end - t0),
        # segundos: mirada válida dentro de la pantalla; tiempo: lo que la pantalla estuvo abierta
        "vistas": [{"clave": v, "nombre": VIEW_LABEL.get(v, v), "segundos": round(secs[v], 1),
                    "tiempo": round(sum(s["t1"] - s["t0"] for s in segs if s["vista"] == vidx[v]) / 1000, 1),
                    "fondo": best.get(v, (None,))[0]} for v in views],
        "segmentos": segs,
        "sin_mirada": gaze_gaps(g.sort_values("t"), sw, sh, t0),
        "calidad": {"validacion_px": s["meta"].get("error_validacion_px"), **(click_error(g, s["events"]) or {})},
        "capturas": caps,
        # [t ms, x, y, vista] en px de pantalla
        "muestras": [[int(t - t0), int(x), int(y), vidx.get(v, 0)]
                     for t, x, y, v in zip(valid["t"], valid["x"], valid["y"], valid["view"])],
        # [inicio ms, duración ms, x, y, zona, vista]
        "fijaciones": [[int(f.start - t0), int(f.dur), int(f.sx), int(f.sy), zidx[k], k[0]]
                       for k, f in zip(zkey, fx.itertuples())],
        "zonas": [{"nombre": name, "vista": vi} for vi, name in zones],
    }
    fx_out = fx.assign(sesion=s["id"], zona=[aoi_name(z) for z in fx["zone"]],
                       vista=[VIEW_LABEL.get(v, v) for v in fx["view"]], inicio_s=(fx["start"] - t0) / 1000)
    return data, fx_out


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("sesiones", nargs="*", type=Path)
    ap.add_argument("--disp", type=float, default=2.5, help="dispersión máxima de una fijación, en grados aprox. (def. 2.5, webcam)")
    ap.add_argument("--dur", type=float, default=100, help="duración mínima de una fijación en ms (def. 100)")
    ap.add_argument("--px-por-grado", type=float, default=40, help="px por grado visual a ~60 cm (def. 40)")
    ap.add_argument("--salida", type=Path, default=HERE / "informe")
    a = ap.parse_args()

    if not (APP_DIST / "index.html").exists():
        raise SystemExit(f"Falta la app del informe compilada en {APP_DIST}. En eyetrack/informe-app: npm install && npm run build")
    dirs = a.sesiones or sorted(p for p in (HERE / "sesiones").glob("*") if p.is_dir())
    out = a.salida
    if (out / "capturas").exists():
        shutil.rmtree(out / "capturas")
    out.mkdir(parents=True, exist_ok=True)

    sessions, fixes = [], []
    for d in dirs:
        s = load_session(Path(d))
        if not s:
            continue
        data, fx = build_session(s, out, a.disp * a.px_por_grado, a.dur)
        sessions.append(data); fixes.append(fx)
        print(f"  · {s['id']}: {len(data['muestras'])} muestras, {len(data['fijaciones'])} fijaciones, {len(data['capturas'])} capturas")
    if not sessions:
        raise SystemExit("No hay sesiones con gaze.csv y ui.jsonl.")

    payload = {"generado": datetime.now().strftime("%Y-%m-%d %H:%M"),
               "parametros": {"dispersion_px": round(a.disp * a.px_por_grado), "duracion_min_ms": a.dur},
               "sesiones": sessions}
    (out / "datos.js").write_text("window.__INFORME__ = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
                                  encoding="utf-8")
    for f in APP_DIST.rglob("*"):
        if f.is_file():
            (out / f.relative_to(APP_DIST)).parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(f, out / f.relative_to(APP_DIST))

    fx = pd.concat(fixes, ignore_index=True)
    fx[["sesion", "vista", "zona", "inicio_s", "dur", "sx", "sy"]].rename(
        columns={"dur": "duracion_ms", "sx": "x_px", "sy": "y_px"}).round(2).to_csv(out / "fijaciones.csv", index=False, encoding="utf-8-sig")
    (fx.groupby(["sesion", "vista", "zona"])["dur"].agg(["sum", "count"]).rename(columns={"sum": "mirada_ms", "count": "fijaciones"})
       .reset_index().sort_values(["sesion", "vista", "mirada_ms"], ascending=[True, True, False])
       .to_csv(out / "tiempo_por_zona.csv", index=False, encoding="utf-8-sig"))
    print(f"\nInforme: {out / 'index.html'}")


if __name__ == "__main__":
    main()
