"""Prueba de la mirada en vivo, como la demo de EyeTrax: un punto rojo donde se estima la mirada y la cámara
en la esquina inferior izquierda. Usa la misma colocación, calibración y modelo que track.py.

Uso:
    python prueba.py                                         # calibrar y probar
    python prueba.py --modelo sesiones/P01_attempt1/modelo.pkl     # probar la calibración que usó una sesión
    python prueba.py --fondo sesiones/P01_attempt1/shots/<t>.png   # mirar sobre una captura de Wayfinder

Teclas en la prueba:
    P   prueba de precisión: 9 puntos, mide cuánto se desvía la estimación en horizontal y en vertical
    R   recalibrar
    C   mostrar u ocultar la cámara
    Esc salir

No graba nada: ni la imagen de la cámara ni la mirada.
"""
from __future__ import annotations

import argparse
import time
from collections import deque
from pathlib import Path
from types import SimpleNamespace

from track import screen_size, setup_eyetrax  # noqa: I001  (track activa los píxeles físicos antes de cv2)

import cv2
import numpy as np

import calib

RED = (40, 40, 225)        # BGR
AMBER = (60, 170, 230)
CAM_W, CAM_H, MARGIN = 320, 240, 20


def background(path: Path | None, sw: int, sh: int) -> np.ndarray:
    """Captura indicada, o fondo gris con cruces de referencia para fijar la vista."""
    if path:
        img = cv2.imread(str(path))
        if img is None:
            raise SystemExit(f"No se pudo abrir la imagen {path}")
        return cv2.resize(img, (sw, sh), interpolation=cv2.INTER_AREA)
    bg = np.full((sh, sw, 3), (48, 48, 48), np.uint8)
    cam = (0, sh - CAM_H - 2 * MARGIN, CAM_W + 2 * MARGIN, sh)
    for fy in (.17, .41, .66, .9):  # la primera fila deja libre el texto de estado
        for fx in (.08, .29, .5, .71, .92):
            x, y = int(sw * fx), int(sh * fy)
            if cam[0] <= x <= cam[2] and cam[1] <= y <= cam[3]:
                continue
            cv2.line(bg, (x - 12, y), (x + 12, y), (120, 120, 120), 1, cv2.LINE_AA)
            cv2.line(bg, (x, y - 12), (x, y + 12), (120, 120, 120), 1, cv2.LINE_AA)
    return bg


def blend_circle(canvas, c, r, color, alpha, ring=None):
    h, w = canvas.shape[:2]
    x0, y0, x1, y1 = max(0, c[0] - r - 3), max(0, c[1] - r - 3), min(w, c[0] + r + 4), min(h, c[1] + r + 4)
    if x1 <= x0 or y1 <= y0:
        return
    roi = canvas[y0:y1, x0:x1]
    over = roi.copy()
    cc = (c[0] - x0, c[1] - y0)
    if ring is None:
        cv2.circle(over, cc, r, color, -1, cv2.LINE_AA)
    else:
        cv2.circle(over, cc, r, color, ring, cv2.LINE_AA)
    cv2.addWeighted(over, alpha, roi, 1 - alpha, 0, roi)


def draw_gaze(canvas, x, y, alpha, trail):
    h, w = canvas.shape[:2]
    for i, (tx, ty) in enumerate(trail):
        blend_circle(canvas, (int(np.clip(tx, 0, w - 1)), int(np.clip(ty, 0, h - 1))), 4, RED, 0.15 + 0.4 * i / max(1, len(trail)))
    cx, cy = int(np.clip(x, 0, w - 1)), int(np.clip(y, 0, h - 1))
    inside = 0 <= x < w and 0 <= y < h
    blend_circle(canvas, (cx, cy), 44, RED, 0.22 * alpha)
    if inside:
        blend_circle(canvas, (cx, cy), 15, RED, alpha)
        blend_circle(canvas, (cx, cy), 16, (255, 255, 255), alpha, ring=2)
    else:  # fuera de la pantalla: solo el anillo en el borde
        blend_circle(canvas, (cx, cy), 22, RED, alpha, ring=4)


def side(v: float, neg: str, pos: str) -> str:
    return f"{abs(v):.0f} px más {pos if v > 0 else neg}" if abs(v) >= 1 else "centrada"


def precision(cap, est, sw, sh) -> str:
    """9 puntos distintos a los de la calibración. Muestra el desvío y devuelve 'volver', 'recalibrar' o 'salir'."""
    fx = fy = (.15, .5, .85)
    grid = [(int(sw * x), int(sh * y)) for y in fy for x in fx]
    pts = [grid[i] for i in (4, 0, 8, 2, 6, 1, 7, 3, 5)]
    calib.fullscreen()
    data = calib.run_points(cap, est, pts, sw, sh, "Prueba de precisión", capture_s=1.2)
    if data is None:
        return "volver"
    X = np.array([d[0] for d in data]); Y = np.array([d[1] for d in data], float)
    P = est.predict(X)
    per = [(p, P[(Y == p).all(1)].mean(0)) for p in pts]
    d = np.array([e - np.array(p, float) for p, e in per])
    err = float(np.hypot(d[:, 0], d[:, 1]).mean())
    dx, dy = d.mean(0)
    rows = []
    for name, y in zip(("de arriba", "del medio", "de abajo"), fy):
        sel = [i for i, (p, _) in enumerate(per) if p[1] == int(sh * y)]
        rows.append(f"fila {name}: {side(d[sel, 1].mean(), 'arriba', 'abajo')}")
    col = calib.OK if err < 120 else (AMBER if err < 200 else calib.BAD)
    while True:
        canvas = np.full((sh, sw, 3), calib.BG, np.uint8)
        for (tx, ty), (px, py) in per:
            px, py = int(np.clip(px, -4000, 6000)), int(np.clip(py, -4000, 6000))
            cv2.circle(canvas, (tx, ty), 18, calib.MUTED, 2, cv2.LINE_AA)
            cv2.line(canvas, (tx, ty), (px, py), calib.MUTED, 1, cv2.LINE_AA)
            cv2.circle(canvas, (px, py), 9, RED, -1, cv2.LINE_AA)
        items = [  # entre la fila de arriba y la del medio, donde no hay puntos
            (f"Error medio {err:.0f} px (≈ {err / 40:.1f}°)", (sw // 2, int(sh * .27)), 30, col, "mm"),
            (f"En promedio la estimación queda {side(dy, 'arriba', 'abajo')} y {side(dx, 'a la izquierda', 'a la derecha')}"
             .replace("más a la", "a la"), (sw // 2, int(sh * .315)), 20, calib.INK, "mm"),
            ("En vertical · " + " · ".join(rows), (sw // 2, int(sh * .35)), 18, calib.MUTED, "mm"),
            ("Círculos grises: dónde estaba cada punto. Puntos rojos: dónde se estimó la mirada.",
             (sw // 2, sh - 84), 18, calib.MUTED, "mm"),
            ("Enter: volver a la prueba en vivo   ·   R: recalibrar   ·   Esc: salir", (sw // 2, sh - 48), 20, calib.INK, "mm"),
        ]
        k = calib.show(calib.texts(canvas, items))
        if k == 27:
            return "salir"
        if k in (13, 32):
            return "volver"
        if k in (ord("r"), ord("R")):
            return "recalibrar"


def live(est, cap, var, sw, sh, bg) -> str:
    """Punto rojo en vivo. Devuelve 'recalibrar' o 'salir'."""
    from eyetrax import make_kalman
    spy = calib.attach(est)
    kf = make_kalman(measurement_var=1.0)
    kf.measurementNoiseCov = np.diag(var).astype(np.float32)
    calib.fullscreen()
    alpha, gaze, trail = 0.0, None, deque(maxlen=12)
    hist = deque()  # (t, rostro, parpadeo, parpadeo según EyeTrax) de los últimos 5 s
    show_cam, t_prev, fps = True, time.time(), 0.0
    while True:
        ok, frame = cap.read()
        if not ok:
            continue
        f, blink, blink_et = calib.features(est, frame)
        now = time.time()
        fps = fps * .9 + .1 / max(now - t_prev, 1e-3); t_prev = now
        hist.append((now, f is not None, blink, blink_et))
        while hist and now - hist[0][0] > 5:
            hist.popleft()
        if f is not None and not blink:
            rx, ry = est.predict(np.array([f]))[0]
            meas = np.array([[rx], [ry]], np.float32)
            if not np.any(kf.statePost):
                kf.statePost[:2] = meas; kf.statePre[:2] = meas
            kf.predict(); s = kf.correct(meas)
            gaze = (float(s[0, 0]), float(s[1, 0]))
            trail.append(gaze); alpha = min(1.0, alpha + .2)
        else:
            alpha = max(0.0, alpha - .1)

        canvas = bg.copy()
        if gaze and alpha > 0:
            draw_gaze(canvas, *gaze, alpha, trail)
        if show_cam:
            chk = calib.face_check(spy, frame, f)
            calib.paste(canvas, calib.cam_view(frame, chk, (CAM_W, CAM_H)), MARGIN, sh - CAM_H - MARGIN)

        faces = [h for h in hist if h[1]]
        state, scol = (("Sin rostro", calib.BAD) if f is None else
                       ("Parpadeo", AMBER) if blink else ("Mirada", calib.OK))
        items = [(state, (32, 24), 26, scol), (f"{fps:.0f} fotogramas/s", (32, 62), 18, calib.INK)]
        if faces:
            ours = 100 * sum(h[2] for h in faces) / len(faces)
            et = 100 * sum(h[3] for h in faces) / len(faces)
            items.append((f"Últimos 5 s: {ours:.0f} % descartado como parpadeo · con la regla original de EyeTrax: {et:.0f} %",
                          (32, 90), 18, calib.INK))
        if f is not None and blink_et and not blink:
            items.append(("EyeTrax descartaría este fotograma como parpadeo", (32, 118), 18, AMBER))
        items.append(("P: prueba de precisión   ·   R: recalibrar   ·   C: cámara   ·   Esc: salir",
                      (sw // 2, sh - 40), 20, calib.INK, "mm"))
        k = calib.show(calib.texts(canvas, items))
        if k == 27:
            return "salir"
        if k in (ord("r"), ord("R")):
            return "recalibrar"
        if k in (ord("c"), ord("C")):
            show_cam = not show_cam
        if k in (ord("p"), ord("P")):
            r = precision(cap, est, sw, sh)
            if r != "volver":
                return r
            calib.fullscreen()


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--camara", type=int, default=0)
    ap.add_argument("--pasadas", type=int, default=2, choices=[1, 2, 3], help="pasadas por los 9 puntos (def. 2)")
    ap.add_argument("--modelo", type=Path, help="probar un modelo ya calibrado (modelo.pkl de una sesión)")
    ap.add_argument("--fondo", type=Path, help="imagen de fondo, p. ej. una captura de sesiones/<sesión>/shots")
    a = ap.parse_args()

    sw, sh = screen_size()
    bg = background(a.fondo, sw, sh)
    reuse = a.modelo
    while True:
        est, cap, var = setup_eyetrax(SimpleNamespace(camara=a.camara, pasadas=a.pasadas, modelo=reuse), None, sw, sh, {})
        try:
            result = live(est, cap, var, sw, sh, bg)
        finally:
            cap.release()
        if result != "recalibrar":
            break
        reuse = None
    calib.close()


if __name__ == "__main__":
    main()
