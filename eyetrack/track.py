"""Eye tracking de una sesión de Wayfinder, fuera de la interfaz (EyeTrax + webcam).

1. Colocación con la cámara a la vista (distancia, centrado, inclinación, luz).
2. Calibración de 9 puntos × 2 pasadas, con la cámara en una esquina; si se pierde el rostro, el punto se repite.
3. Validación con 5 puntos nuevos: error por punto y un anillo que sigue la mirada. R recalibra.
4. Abre Wayfinder con ?rec=<sesión> y graba la mirada en sesiones/<sesión>/gaze.csv y capturas de pantalla.
   Una ventana pequeña de la cámara aparece encima si se pierde el rostro (--ver-camara).
5. Ctrl+C en esta consola termina la sesión. Después: python analyze.py

En cada sesión el participante recorre todas las tareas. Cada vez que se graba a la misma persona es un
intento nuevo (sesiones/P01_attempt1, P01_attempt2…), para comparar cómo responde tras cambiar la interfaz.

Uso:
    python track.py --participante P01                # siguiente intento libre de P01
    python track.py --participante P01 --attempt 3    # número de intento fijo
    python track.py --participante P01 --modelo sesiones/P01_attempt1/modelo.pkl   # reusar calibración
    python track.py --participante PRUEBA --raton     # sin cámara: el ratón hace de mirada

Solo se guardan coordenadas de mirada y capturas de la pantalla. La imagen de la cámara nunca se guarda.
"""
from __future__ import annotations

import argparse
import csv
import ctypes
import json
import re
import threading
import time
import webbrowser
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
try:  # píxeles físicos en todo el proceso (cámara, ventanas de calibración y capturas)
    ctypes.windll.shcore.SetProcessDpiAwareness(2)
except Exception:
    pass

import cv2  # noqa: E402
import mss  # noqa: E402
from screeninfo import get_monitors  # noqa: E402


def now_ms() -> int:
    return int(time.time() * 1000)


def screen_size() -> tuple[int, int]:
    m = next((m for m in get_monitors() if m.is_primary), get_monitors()[0])
    return m.width, m.height


# ---------------------------------------------------------------- capturas de pantalla
class Shooter(threading.Thread):
    """Guarda una captura cuando la app registra un cambio de vista o cuando la pantalla cambia a la vista."""

    def __init__(self, d: Path):
        super().__init__(daemon=True)
        self.d, self.stop = d, threading.Event()
        (d / "shots").mkdir(exist_ok=True)
        self.index = open(d / "shots.csv", "w", newline="", encoding="utf-8")
        self.w = csv.writer(self.index); self.w.writerow(["t", "file"])
        self.ui, self.ui_pos, self.last = d / "ui.jsonl", 0, None

    def ui_changed(self) -> bool:
        if not self.ui.exists():
            return False
        with open(self.ui, encoding="utf-8") as fh:
            fh.seek(self.ui_pos); new = fh.read(); self.ui_pos = fh.tell()
        return any(f'"type":"{k}"' in new for k in ("layout", "view"))

    def run(self) -> None:
        with mss.MSS() as sct:
            mon = sct.monitors[1]
            while not self.stop.is_set():
                forced = self.ui_changed()
                if forced:
                    time.sleep(0.35)  # dejar que termine la animación
                img = np.array(sct.grab(mon))[:, :, :3]
                small = cv2.resize(img, (160, 90), interpolation=cv2.INTER_AREA).astype(np.int16)
                if forced or self.last is None or np.abs(small - self.last).mean() > 4:
                    t = now_ms()
                    name = f"shots/{t}.png"
                    cv2.imwrite(str(self.d / name), img)
                    self.w.writerow([t, name]); self.index.flush()
                    self.last = small
                self.stop.wait(1.0)
        self.index.close()


# ---------------------------------------------------------------- fuentes de mirada
def mouse_source(hz: float):
    import ctypes.wintypes as wt
    pt = wt.POINT()
    while True:
        ctypes.windll.user32.GetCursorPos(ctypes.byref(pt))
        yield pt.x, pt.y, pt.x, pt.y, 1, 0
        time.sleep(1 / hz)


def eyetrax_source(est, cap, kf, overlay):
    from calib import attach, face_check, features
    spy = attach(est)
    while True:
        ok, frame = cap.read()
        if not ok:
            continue
        f, blink, _ = features(est, frame)
        good = f is not None and not blink
        overlay.update(frame, face_check(spy, frame, f) if overlay.mode != "nunca" else None, f is not None)
        if not good:
            yield None, None, None, None, 0, int(bool(blink))
            continue
        rx, ry = est.predict(np.array([f]))[0]
        meas = np.array([[rx], [ry]], np.float32)
        if not np.any(kf.statePost):
            kf.statePost[:2] = meas; kf.statePre[:2] = meas
        kf.predict(); s = kf.correct(meas)
        yield float(s[0, 0]), float(s[1, 0]), float(rx), float(ry), 1, 0


def setup_eyetrax(a, d: Path, sw: int, sh: int, meta: dict):
    """Colocación, calibración y validación con la cámara a la vista. Devuelve (estimador, cámara, var. del ruido)."""
    import calib
    from eyetrax import GazeEstimator
    est = GazeEstimator()
    cap = calib.open_cam(a.camara)
    reuse = a.modelo
    while True:
        if not calib.position(cap, est, sw, sh):
            raise SystemExit("Cancelado.")
        data, alpha, cv_err = [], None, float("nan")
        if reuse:
            est.load_model(reuse); meta["calibracion"] = f"reusada de {reuse}"
        else:
            res = calib.calibrate(cap, est, sw, sh, passes=a.pasadas)
            if res is None:
                raise SystemExit("Cancelado.")
            data, alpha, cv_err = res
            meta.update(calibracion=f"9 puntos × {a.pasadas}", alfa_ridge=alpha, error_cv_px=round(cv_err, 1),
                        muestras_calibracion=len(data))
        val = calib.validate(cap, est, sw, sh)
        if val is None:
            raise SystemExit("Cancelado.")
        vdata, err, var, per = val
        meta["error_validacion_px"] = round(err, 1)
        print(f"Validación: error medio {err:.0f} px (≈ {err / 40:.1f}°)" + (f" · CV {cv_err:.0f} px, alfa {alpha}" if alpha else ""))
        choice = calib.review(cap, est, sw, sh, per, err, cv_err)
        if choice == "salir":
            raise SystemExit("Cancelado.")
        if choice == "recalibrar":
            reuse = None
            continue
        if data:  # modelo final con calibración + validación (14 posiciones)
            from eyetrax.models import create_model
            all_d = data + vdata
            est.model = create_model("ridge", alpha=alpha)
            est.train(np.array([x[0] for x in all_d]), np.array([x[1] for x in all_d], float))
        calib.close()
        return est, cap, var


# ---------------------------------------------------------------- main
def next_attempt(part: str) -> int:
    """Siguiente número de intento de un participante: 1 + el mayor ya grabado (con gaze.csv)."""
    done = [int(m.group(1)) for p in (HERE / "sesiones").glob(f"{part}_attempt*")
            if (m := re.fullmatch(rf"{re.escape(part)}_attempt(\d+)", p.name)) and (p / "gaze.csv").exists()]
    return max(done, default=0) + 1


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--participante", required=True, help="código anónimo, p. ej. P01 (nunca el nombre)")
    ap.add_argument("--attempt", type=int, help="número de intento de este participante (def. el siguiente libre: 1, 2…)")
    ap.add_argument("--vista", default="buscar", help="vista con la que abre la app (buscar, explorar, evaluar)")
    ap.add_argument("--tema", help="tema de ejemplo con el que abre la app (mss, se-defectos, ml-peft…; ver README)")
    ap.add_argument("--url", default="http://localhost:5180")
    ap.add_argument("--camara", type=int, default=0)
    ap.add_argument("--pasadas", type=int, default=2, choices=[1, 2, 3], help="pasadas por los 9 puntos (def. 2)")
    ap.add_argument("--modelo", type=Path, help="reusar un modelo ya calibrado (modelo.pkl de otra sesión)")
    ap.add_argument("--ver-camara", choices=["si-se-pierde", "siempre", "nunca"], default="si-se-pierde",
                    help="ventana de la cámara encima de la interfaz durante la prueba (def. si-se-pierde)")
    ap.add_argument("--raton", action="store_true", help="simulación sin cámara: el cursor hace de mirada")
    ap.add_argument("--hz", type=float, default=30, help="frecuencia en modo --raton")
    ap.add_argument("--no-abrir", action="store_true", help="no abrir el navegador (ya está abierto)")
    ap.add_argument("--consentimiento", action="store_true", help="el participante ya firmó el consentimiento")
    a = ap.parse_args()

    part = re.sub(r"[^\w.-]", "", a.participante)[:40]
    if not part:
        raise SystemExit("--participante necesita un código, p. ej. P01")
    if a.attempt is not None and a.attempt < 1:
        raise SystemExit("--attempt empieza en 1")
    attempt = a.attempt or next_attempt(part)
    sid = f"{part}_attempt{attempt}"
    d = HERE / "sesiones" / sid
    if (d / "gaze.csv").exists():
        raise SystemExit(f"La sesión {sid} ya existe. Usa otro --attempt (o quítalo para el siguiente libre) o borra {d}.")
    if not a.consentimiento and input("¿El participante dio su consentimiento informado? (s/n) ").strip().lower() != "s":
        raise SystemExit("Sin consentimiento no se graba.")
    sw, sh = screen_size()
    meta = {"sesion": sid, "participante": a.participante, "attempt": attempt, "fuente": "raton" if a.raton else "eyetrax",
            "pantalla_px": [sw, sh], "inicio_ms": now_ms(), "calibracion": None}

    cap = overlay = None
    if a.raton:
        src = mouse_source(a.hz)
    else:
        import calib
        from eyetrax import make_kalman
        est, cap, var = setup_eyetrax(a, d, sw, sh, meta)
        d.mkdir(parents=True, exist_ok=True)
        est.save_model(d / "modelo.pkl")
        kf = make_kalman(measurement_var=1.0)
        kf.measurementNoiseCov = np.diag(var).astype(np.float32)
        overlay = calib.Overlay(a.ver_camara, sw, sh)  # se crea antes del navegador para no robarle el foco
        src = eyetrax_source(est, cap, kf, overlay)

    d.mkdir(parents=True, exist_ok=True)
    (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    if not a.no_abrir:
        tema = f"&tema={a.tema}" if a.tema else ""
        webbrowser.open(f"{a.url}/?rec={sid}{tema}#/{a.vista}")
    print(f"\nGrabando {sid}. Pon el navegador a pantalla completa (F11) y realiza las tareas.\nCtrl+C aquí para terminar.\n")

    shooter = Shooter(d); shooter.start()
    n = valid = 0
    t_last = time.time()
    with open(d / "gaze.csv", "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh); w.writerow(["t", "x", "y", "rx", "ry", "valid", "blink"])
        try:
            for x, y, rx, ry, ok, blink in src:
                w.writerow([now_ms(), *(("" if v is None else round(v, 1)) for v in (x, y, rx, ry)), ok, blink])
                n += 1; valid += ok
                if time.time() - t_last > 5:
                    fh.flush(); t_last = time.time()
                    print(f"\r  {n} muestras · {100 * valid / n:.0f} % válidas", end="", flush=True)
        except KeyboardInterrupt:
            pass
    shooter.stop.set(); shooter.join(timeout=3)
    if overlay:
        overlay.close()
    if cap is not None:
        cap.release()
    meta.update(fin_ms=now_ms(), muestras=n, validas_pct=round(100 * valid / max(n, 1), 1))
    (d / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n\nSesión guardada en {d}\nSiguiente paso: python analyze.py")


if __name__ == "__main__":
    main()
