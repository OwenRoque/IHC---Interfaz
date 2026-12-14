"""Pantallas de colocación, calibración y validación con la cámara a la vista (para track.py).

Usa el detector y las características de EyeTrax, pero con su propia secuencia:
  1. Colocación: vista de la cámara con guía de distancia, centrado, inclinación y luz.
  2. Calibración: 9 puntos × 2 pasadas, 1,5 s de captura por punto, se repite el punto si se pierde el rostro.
     La regularización del modelo se elige por validación cruzada dejando un punto fuera.
  3. Validación: 5 puntos nuevos, error por punto, y una prueba libre con un punto que sigue la mirada.
"""
from __future__ import annotations

import time
from collections import deque

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BG = (25, 27, 28)          # BGR, casi negro cálido
INK = (235, 238, 240)
MUTED = (150, 155, 160)
OK = (110, 190, 90)
BAD = (70, 80, 225)
ACCENT = (200, 110, 120)   # violeta de Wayfinder en BGR
WIN = "Wayfinder · calibracion"

_fonts: dict[int, ImageFont.FreeTypeFont] = {}


def font(size: int):
    if size not in _fonts:
        for f in ("C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf"):
            try:
                _fonts[size] = ImageFont.truetype(f, size); break
            except OSError:
                continue
        else:
            _fonts[size] = ImageFont.load_default()
    return _fonts[size]


def texts(canvas: np.ndarray, items: list[tuple]) -> np.ndarray:
    """items: (texto, (x, y), tamaño, color BGR, anclaje PIL p. ej. 'mm' centrado)."""
    img = Image.fromarray(canvas[:, :, ::-1])
    d = ImageDraw.Draw(img)
    for t, xy, size, col, *anchor in items:
        d.text(xy, t, font=font(size), fill=col[::-1], anchor=anchor[0] if anchor else "la")
    return np.asarray(img)[:, :, ::-1].copy()


class Spy:
    """Envuelve el detector de EyeTrax para quedarse con los puntos de la cara del último fotograma."""

    def __init__(self, inner):
        self.inner, self.last = inner, None

    def detect_for_video(self, img, ts):
        self.last = self.inner.detect_for_video(img, ts)
        return self.last

    def close(self):
        self.inner.close()


def attach(est) -> Spy:
    if not isinstance(est._face_landmarker, Spy):
        est._face_landmarker = Spy(est._face_landmarker)
    return est._face_landmarker


# ---------------------------------------------------------------- parpadeo
def eye_open(lm) -> float:
    """Apertura media de los ojos (alto entre párpados / ancho entre esquinas), la misma medida que usa EyeTrax."""
    def ear(outer, inner, top, bottom):
        P = lambda k: np.array([lm[k].x, lm[k].y])
        return np.linalg.norm(P(top) - P(bottom)) / (np.linalg.norm(P(outer) - P(inner)) + 1e-9)
    return (ear(33, 133, 159, 145) + ear(263, 362, 386, 374)) / 2


class BlinkGate:
    """Decide si un fotograma es un parpadeo.

    EyeTrax lo marca cuando la apertura baja del 80 % de su media de los últimos ~3 s. Al mirar la parte baja
    de la pantalla los párpados bajan, y esa regla descarta justo esa mirada; la poca que pasa es la de ojos más
    abiertos, que el modelo lee como mirada más arriba. Aquí es parpadeo solo si la apertura cae por debajo del
    45 % de la habitual (percentil 80 de los últimos ~20 s): un parpadeo cierra mucho más que mirar hacia abajo."""

    def __init__(self, ratio: float = 0.45, n: int = 300):
        self.ratio, self.hist = ratio, deque(maxlen=n)

    def __call__(self, lm) -> bool:
        e = eye_open(lm)
        self.hist.append(e)
        base = float(np.percentile(self.hist, 80)) if len(self.hist) >= 15 else 0.25
        return e < self.ratio * base


def features(est, frame):
    """Características de EyeTrax con nuestra detección de parpadeo.
    Devuelve (características o None, parpadeo, parpadeo según la regla de EyeTrax)."""
    spy = attach(est)
    f, blink_eyetrax = est.extract_features(frame)
    if f is None or not spy.last or not spy.last.face_landmarks:
        return None, False, False
    if not hasattr(est, "_wf_blink"):
        est._wf_blink = BlinkGate()
    return f, est._wf_blink(spy.last.face_landmarks[0]), bool(blink_eyetrax)


def open_cam(index: int) -> cv2.VideoCapture:
    cap = cv2.VideoCapture(index, cv2.CAP_DSHOW)
    if not cap.isOpened():
        cap = cv2.VideoCapture(index)
    if not cap.isOpened():
        raise SystemExit(f"No se pudo abrir la cámara {index}. Prueba --camara 1 o cierra otras apps que la usen.")
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640); cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 480)
    return cap


# ---------------------------------------------------------------- estado del rostro
def face_check(spy: Spy, frame: np.ndarray, feats) -> dict:
    """Comprueba rostro, distancia, centrado, inclinación y luz a partir del último resultado de MediaPipe."""
    h, w = frame.shape[:2]
    r = {"rostro": feats is not None, "msgs": [], "pts": None}
    res = spy.last
    if not res or not res.face_landmarks:
        r["msgs"] = [("Rostro", False, "No se detecta. Mira a la pantalla con la cara despejada")]
        return r
    lm = res.face_landmarks[0]
    P = lambda i: np.array([lm[i].x * w, lm[i].y * h])
    le, re_ = P(33), P(263)
    iris = [P(468), P(473)] if len(lm) > 473 else []
    eye_d = np.linalg.norm(re_ - le) / w
    mid = (le + re_) / 2 / [w, h]
    roll = abs(np.degrees(np.arctan2(re_[1] - le[1], re_[0] - le[0])))
    nose = P(1)
    yaw = (nose[0] - (le[0] + re_[0]) / 2) / (np.linalg.norm(re_ - le) + 1e-6)
    xs = [p.x * w for p in lm]; ys = [p.y * h for p in lm]
    x0, x1, y0, y1 = int(max(0, min(xs))), int(min(w, max(xs))), int(max(0, min(ys))), int(min(h, max(ys)))
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    face_l = float(gray[y0:y1, x0:x1].mean()) if y1 > y0 and x1 > x0 else 0
    scene_l = float(gray.mean())
    r["pts"] = {"eyes": [le, re_], "iris": iris, "box": (x0, y0, x1, y1)}
    r["msgs"] = [
        ("Rostro", True, "Detectado"),
        ("Distancia", 0.085 <= eye_d <= 0.17,
         "Bien" if 0.085 <= eye_d <= 0.17 else ("Acércate un poco" if eye_d < 0.085 else "Aléjate un poco")),
        ("Centrado", 0.3 <= mid[0] <= 0.7 and 0.25 <= mid[1] <= 0.65,
         "Bien" if 0.3 <= mid[0] <= 0.7 and 0.25 <= mid[1] <= 0.65 else "Ponte frente a la cámara, al centro"),
        ("Cabeza recta", roll < 8 and abs(yaw) < 0.25, "Bien" if roll < 8 and abs(yaw) < 0.25 else "Mira de frente, sin inclinar la cabeza"),
        ("Luz", face_l >= 70 and face_l >= scene_l - 45,
         "Bien" if face_l >= 70 and face_l >= scene_l - 45 else ("Poca luz en la cara" if face_l < 70 else "Contraluz: evita ventanas detrás")),
    ]
    return r


def cam_view(frame: np.ndarray, chk: dict, size: tuple[int, int], guide: bool = False) -> np.ndarray:
    """Vista de la cámara en espejo con los ojos marcados y borde verde/rojo según el estado."""
    f = frame.copy()
    p = chk.get("pts")
    if p:
        for e in p["eyes"]:
            cv2.circle(f, tuple(int(v) for v in e), 4, OK, -1)
        for i in p["iris"]:
            cv2.circle(f, tuple(int(v) for v in i), 3, ACCENT, -1)
    if guide:
        h, w = f.shape[:2]
        cv2.ellipse(f, (w // 2, int(h * .46)), (int(w * .17), int(h * .3)), 0, 0, 360, INK, 1, cv2.LINE_AA)
    f = cv2.flip(f, 1)
    f = cv2.resize(f, size, interpolation=cv2.INTER_AREA)
    good = all(ok for _, ok, _ in chk["msgs"]) if chk["msgs"] else False
    cv2.rectangle(f, (0, 0), (size[0] - 1, size[1] - 1), OK if good else (BAD if not chk["rostro"] else (60, 170, 230)), 4)
    return f


def paste(canvas, img, x, y):
    h, w = img.shape[:2]
    canvas[y:y + h, x:x + w] = img


def show(canvas) -> int:
    cv2.imshow(WIN, canvas)
    return cv2.waitKey(1) & 0xFF


def fullscreen():
    cv2.namedWindow(WIN, cv2.WND_PROP_FULLSCREEN)
    cv2.setWindowProperty(WIN, cv2.WND_PROP_FULLSCREEN, cv2.WINDOW_FULLSCREEN)


def read(cap, est):
    ok, frame = cap.read()
    if not ok:
        return None, None, None, True
    f, blink, _ = features(est, frame)
    return frame, f, f if (f is not None and not blink) else None, blink


# ---------------------------------------------------------------- 1. colocación
def position(cap, est, sw: int, sh: int) -> bool:
    spy = attach(est)
    fullscreen()
    while True:
        frame, f, _, _ = read(cap, est)
        if frame is None:
            continue
        chk = face_check(spy, frame, f)
        canvas = np.full((sh, sw, 3), BG, np.uint8)
        vw = min(800, int(sw * .45)); vh = vw * 3 // 4
        vx, vy = (sw - vw) // 2, int(sh * .14)
        paste(canvas, cam_view(frame, chk, (vw, vh), guide=True), vx, vy)
        allok = bool(chk["msgs"]) and all(ok for _, ok, _ in chk["msgs"])
        items = [("Colócate para la calibración", (sw // 2, int(sh * .06)), 34, INK, "mm"),
                 ("Cara dentro del óvalo, a unos 50–60 cm, con luz de frente. Durante la prueba mueve solo los ojos.",
                  (sw // 2, int(sh * .1)), 20, MUTED, "mm")]
        y = vy + vh + 28
        for name, ok, msg in chk["msgs"]:
            c = (sw // 2 - 252, y + 15)
            cv2.circle(canvas, c, 7, OK if ok else (60, 170, 230), -1 if ok else 2, cv2.LINE_AA)
            items.append((name, (sw // 2 - 230, y), 22, INK))
            items.append((msg, (sw // 2 - 50, y), 22, MUTED if ok else INK))
            y += 36
        items.append(("Espacio: empezar la calibración   ·   Esc: salir" if allok else
                      "Corrige lo marcado. Espacio empieza igualmente   ·   Esc: salir",
                      (sw // 2, sh - 48), 20, INK if allok else MUTED, "mm"))
        k = show(texts(canvas, items))
        if k == 27:
            return False
        if k in (32, 13) and chk["rostro"]:
            return True


# ---------------------------------------------------------------- 2. calibración
def grid(sw, sh, m=0.08):
    xs = [int(sw * m), sw // 2, int(sw * (1 - m))]
    ys = [int(sh * m), sh // 2, int(sh * (1 - m))]
    return [(x, y) for y in ys for x in xs]


def run_points(cap, est, pts, sw, sh, title: str, capture_s=1.5, settle_s=0.7):
    """Recorre puntos; devuelve lista de (características, objetivo, índice). Repite el punto si se pierde el rostro."""
    spy = attach(est)
    thumb_w, thumb_h = 240, 180
    tx, ty = int(sw * .29) - thumb_w // 2, int(sh * .71) - thumb_h // 2  # celda vacía entre puntos
    out, prev = [], (sw // 2, sh // 2)
    for idx, (x, y) in enumerate(pts):
        while True:  # reintento del punto
            got, t0, lost_since, aborted = [], time.time(), None, False
            move_s = 0.5
            while True:
                frame, face, f, _ = read(cap, est)  # face: hay rostro; f: además no es un parpadeo
                if frame is None:
                    continue
                now = time.time() - t0
                chk = face_check(spy, frame, face)
                canvas = np.full((sh, sw, 3), BG, np.uint8)
                if now < move_s:  # el punto viaja desde el anterior: el ojo lo sigue
                    e = now / move_s; e = e * e * (3 - 2 * e)
                    cx, cy = int(prev[0] + (x - prev[0]) * e), int(prev[1] + (y - prev[1]) * e)
                    cv2.circle(canvas, (cx, cy), 14, INK, -1, cv2.LINE_AA)
                else:
                    cv2.circle(canvas, (x, y), 4, BG, -1)
                    rad = 20 if now < move_s + settle_s else 12 + int(3 * np.sin(now * 12))
                    cv2.circle(canvas, (x, y), rad, INK, -1, cv2.LINE_AA)
                    cv2.circle(canvas, (x, y), 3, BG, -1, cv2.LINE_AA)
                    if now >= move_s + settle_s:
                        p = (now - move_s - settle_s) / capture_s
                        cv2.ellipse(canvas, (x, y), (30, 30), 0, -90, -90 + 360 * p, ACCENT, 3, cv2.LINE_AA)
                        if f is not None:
                            got.append(f)
                paste(canvas, cam_view(frame, chk, (thumb_w, thumb_h)), tx, ty)
                items = [(f"{title} · punto {idx + 1} de {len(pts)}", (24, 18), 18, MUTED),
                         ("Mira el centro del punto sin mover la cabeza", (tx + thumb_w // 2, ty + thumb_h + 14), 16, MUTED, "ma")]
                if face is None:  # un parpadeo no cuenta como rostro perdido
                    lost_since = lost_since or time.time()
                    items.append(("No se detecta tu rostro", (tx + thumb_w // 2, ty - 14), 18, INK, "md"))
                else:
                    lost_since = None
                k = show(texts(canvas, items))
                if k == 27:
                    return None
                if lost_since and time.time() - lost_since > 0.6 and now >= move_s:
                    aborted = True; break
                if now >= move_s + settle_s + capture_s:
                    break
            prev = (x, y)
            if not aborted and len(got) >= 6:
                out.extend((g, (x, y), idx) for g in got)
                break
            # rostro perdido o muy pocas muestras: esperar a que vuelva y repetir el punto
            while True:
                frame, f, _, _ = read(cap, est)
                if frame is None:
                    continue
                chk = face_check(spy, frame, f)
                canvas = np.full((sh, sw, 3), BG, np.uint8)
                paste(canvas, cam_view(frame, chk, (480, 360), guide=True), (sw - 480) // 2, (sh - 360) // 2 - 30)
                k = show(texts(canvas, [("Vuelve a tu posición: repetimos este punto", (sw // 2, (sh - 360) // 2 - 70), 26, INK, "mm")]))
                if k == 27:
                    return None
                if f is not None:
                    break
    return out


def fit(est, data) -> tuple[float, float]:
    """Entrena con la alfa de ridge que mejor generaliza dejando un punto fuera. Devuelve (alfa, error CV en px)."""
    from eyetrax.models import create_model
    X = np.array([d[0] for d in data]); Y = np.array([d[1] for d in data], float)
    keys = np.array([f"{d[1][0]},{d[1][1]}" for d in data])
    best = (None, np.inf)
    for alpha in (0.3, 1, 3, 10, 30, 100, 300):
        errs = []
        for k in np.unique(keys):
            tr, te = keys != k, keys == k
            m = create_model("ridge", alpha=alpha); m.train(X[tr], Y[tr])
            errs.append(np.hypot(*(m.predict(X[te]).mean(0) - Y[te][0])))
        e = float(np.mean(errs))
        if e < best[1]:
            best = (alpha, e)
    est.model = create_model("ridge", alpha=best[0]); est.train(X, Y)
    return best


def calibrate(cap, est, sw, sh, passes: int = 2):
    pts = grid(sw, sh)
    order2 = [8, 0, 6, 2, 4, 1, 7, 3, 5]
    seq = pts + [pts[i] for i in order2] if passes > 1 else pts
    fullscreen()
    data = run_points(cap, est, seq, sw, sh, "Calibración")
    if data is None:
        return None
    alpha, cv_err = fit(est, data)
    return data, alpha, cv_err


# ---------------------------------------------------------------- 3. validación y prueba libre
def validate(cap, est, sw, sh):
    """5 puntos nuevos. Devuelve (datos, error medio px, varianza del ruido, resultados por punto)."""
    pts = [(sw // 2, int(sh * .3)), (int(sw * .27), int(sh * .29)), (int(sw * .73), int(sh * .29)),
           (int(sw * .3), int(sh * .73)), (int(sw * .7), int(sh * .73))]
    data = run_points(cap, est, pts, sw, sh, "Validación", capture_s=1.2)
    if data is None:
        return None
    X = np.array([d[0] for d in data]); Y = np.array([d[1] for d in data], float)
    P = est.predict(X)
    per = []
    for p in pts:
        m = (Y == p).all(1)
        per.append((p, tuple(P[m].mean(0)), float(np.hypot(*(P[m].mean(0) - p)))))
    var = np.maximum(np.var(P - Y, axis=0), 1.0)
    return data, float(np.mean([e for *_, e in per])), var, per


def review(cap, est, sw, sh, per, err, cv_err) -> str:
    """Muestra el error por punto y un punto que sigue la mirada. Devuelve 'ok', 'recalibrar' o 'salir'."""
    spy = attach(est)
    fullscreen()
    sm = None
    level = "Buena" if err < 120 else ("Aceptable" if err < 200 else "Insuficiente")
    col = OK if err < 120 else ((60, 170, 230) if err < 200 else BAD)
    while True:
        frame, face, f, _ = read(cap, est)
        if frame is None:
            continue
        chk = face_check(spy, frame, face)
        canvas = np.full((sh, sw, 3), BG, np.uint8)
        for (tx, ty), (px, py), e in per:
            px, py = int(np.clip(px, -4000, 6000)), int(np.clip(py, -4000, 6000))
            cv2.circle(canvas, (tx, ty), 16, MUTED, 2, cv2.LINE_AA)
            cv2.line(canvas, (tx, ty), (px, py), MUTED, 1, cv2.LINE_AA)
            cv2.circle(canvas, (px, py), 6, col, -1, cv2.LINE_AA)
        if f is not None:
            g = np.clip(est.predict(np.array([f]))[0], -4000, 6000)
            sm = g if sm is None else sm * .7 + g * .3
            cv2.circle(canvas, (int(sm[0]), int(sm[1])), 22, ACCENT, 3, cv2.LINE_AA)
        paste(canvas, cam_view(frame, chk, (240, 180)), sw - 264, sh - 204)
        items = [(f"Precisión {level.lower()}: error medio {err:.0f} px (≈ {err / 40:.1f}°)", (sw // 2, int(sh * .06)), 30, col, "mm"),
                 ("Círculos grises: dónde estaba cada punto. Puntos de color: dónde estimó tu mirada. "
                  "El anillo violeta sigue tu mirada ahora: compruébalo mirando a las esquinas.",
                  (sw // 2, int(sh * .1)), 18, MUTED, "mm"),
                 (f"Validación cruzada de la calibración: {cv_err:.0f} px", (24, sh - 40), 16, MUTED)]
        if err >= 200:
            items.append(("Consejo: más luz de frente, cabeza quieta y la cámara a la altura de los ojos; luego recalibra",
                          (sw // 2, int(sh * .14)), 18, INK, "mm"))
        items.append(("Enter: empezar la prueba   ·   R: recalibrar   ·   Esc: salir", (sw // 2, sh - 48), 20, INK, "mm"))
        k = show(texts(canvas, items))
        if k == 27:
            return "salir"
        if k in (13, 32):
            return "ok"
        if k in (ord("r"), ord("R")):
            return "recalibrar"


def close():
    try:
        cv2.destroyWindow(WIN)
    except cv2.error:
        pass


# ---------------------------------------------------------------- ventana de cámara durante la prueba
class Overlay:
    """Ventana pequeña de la cámara siempre encima, en la esquina inferior derecha.
    modo 'siempre', 'si-se-pierde' (aparece solo cuando no se detecta el rostro) o 'nunca'.
    Se crea antes de abrir el navegador y se esconde fuera de la pantalla, para no robar el foco."""

    NAME = "Camara"

    def __init__(self, mode: str, sw: int, sh: int):
        self.mode, self.sw, self.sh = mode, sw, sh
        self.visible, self.lost_since, self.ok_since = None, None, time.time()
        if mode == "nunca":
            return
        cv2.namedWindow(self.NAME, cv2.WINDOW_AUTOSIZE | cv2.WINDOW_GUI_NORMAL)
        cv2.setWindowProperty(self.NAME, cv2.WND_PROP_TOPMOST, 1)
        self._place(mode == "siempre")

    def _place(self, vis: bool):
        if vis != self.visible:
            cv2.moveWindow(self.NAME, self.sw - 236, self.sh - 230) if vis else cv2.moveWindow(self.NAME, -3000, -3000)
            self.visible = vis

    def update(self, frame, chk, face_ok: bool):
        if self.mode == "nunca" or frame is None:
            return
        now = time.time()
        if face_ok:
            self.lost_since, self.ok_since = None, self.ok_since or now
        else:
            self.lost_since, self.ok_since = self.lost_since or now, None
        if self.mode == "si-se-pierde":
            if self.lost_since and now - self.lost_since > 1.0:
                self._place(True)
            elif self.ok_since and now - self.ok_since > 2.0:
                self._place(False)
        img = cam_view(frame, chk, (220, 165))
        if not face_ok:
            img = texts(img, [("Sin rostro: vuelve a tu posición", (110, 150), 13, INK, "mm")])
        cv2.imshow(self.NAME, img)
        cv2.waitKey(1)

    def close(self):
        if self.mode != "nunca":
            try:
                cv2.destroyWindow(self.NAME)
            except cv2.error:
                pass
