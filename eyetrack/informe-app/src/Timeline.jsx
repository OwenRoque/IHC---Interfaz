import {useEffect, useMemo, useRef, useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {ScrollableArea} from '@astryxdesign/core/ScrollableArea';
import {atTime, clamp, mmss} from './util.js';

// Línea de tiempo tipo editor de video: regla, pista de pantallas, pista de calidad de la mirada y una pista por
// zona, todas con la misma escala y un solo cabezal. Las pistas de zonas se desplazan; la cabecera queda fija.
const LABEL_W = 200;
const RULER_H = 22;
const SCREEN_H = 26;
const GAP_H = 16;
const HEAD_H = RULER_H + SCREEN_H + GAP_H + 8;
const ROW_H = 20;
const BAR_H = 10;
const TIP_W = 250;
const TIP_H = 44;
const STEPS = [5, 10, 15, 30, 60, 120, 300, 600].map((s) => s * 1000);

const SIDE = {derecha: 'a la derecha', izquierda: 'a la izquierda', arriba: 'por arriba', abajo: 'por abajo'};
/** Texto de un tramo sin mirada: [inicio, fin, tipo, lado]. */
export const gapText = (g) =>
  g[2] === 1 ? `Mirada estimada fuera de la pantalla, ${SIDE[g[3]] ?? ''}` : 'Sin mirada: rostro perdido o parpadeo';

const short = (s, n = 30) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const fits = (label, w) => label.length * 6.8 + 16 <= w;
const span = (a, b) => `${mmss(a)} – ${mmss(b)} · ${Math.max(1, Math.round((b - a) / 1000))} s`;

function Tip({tip, width, height}) {
  if (!tip) return null;
  const x = clamp(tip.x, LABEL_W, width - TIP_W - 4);
  const y = tip.y - TIP_H - 6 >= 0 ? tip.y - TIP_H - 6 : clamp(tip.y + tip.h + 6, 0, Math.max(0, height - TIP_H));
  return (
    <g transform={`translate(${x}, ${y})`} pointerEvents="none">
      <rect width={TIP_W} height={TIP_H} rx="6" fill="var(--color-background-popover)" stroke="var(--color-border)" />
      <text x="10" y="17" fontSize="12" fontWeight="600" fill="var(--color-text-primary)">
        {short(tip.lines[0], 36)}
      </text>
      <text x="10" y="34" fontSize="12" fill="var(--color-text-secondary)">
        {tip.lines[1]}
      </text>
    </g>
  );
}

export function Timeline({session, time, onSeek, onToggle, zonesHeight = '26vh'}) {
  const headRef = useRef(null);
  const bodyRef = useRef(null);
  const groupRefs = useRef(new Map());
  const [width, setWidth] = useState(900);
  const [tip, setTip] = useState(null); // {where: 'head'|'body', x, y, h, lines}
  const dragging = useRef(false);

  useEffect(() => {
    const el = headRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(560, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const total = Math.max(1, session.duracion);
  const plotW = width - LABEL_W - 12;
  const X = (t) => LABEL_W + (t / total) * plotW;
  const gaps = session.sin_mirada ?? [];

  // filas: por pantalla (en el orden del informe), una cabecera y sus zonas; «Fuera de las zonas» al final
  const rows = useMemo(() => {
    const out = [];
    const pos = new Map();
    session.vistas.forEach((v, vi) => {
      const zs = session.zonas
        .map((z, i) => ({...z, i}))
        .filter((z) => z.vista === vi)
        .sort((a, b) => (a.nombre === 'Fuera de las zonas') - (b.nombre === 'Fuera de las zonas') || a.i - b.i);
      if (!zs.length) return;
      out.push({head: true, vista: vi, nombre: v.nombre});
      zs.forEach((z) => {
        pos.set(z.i, out.length);
        out.push(z);
      });
    });
    return {list: out, pos};
  }, [session]);
  const bodyH = rows.list.length * ROW_H + 4;

  const segIdx = atTime(session.segmentos, time, (s) => s.t0);
  const curVista = session.segmentos[segIdx]?.vista;

  // al cambiar de pantalla, las pistas se desplazan hasta sus zonas
  useEffect(() => {
    const g = groupRefs.current.get(curVista);
    let box = bodyRef.current?.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight && /(auto|scroll)/.test(getComputedStyle(box).overflowY))) {
      box = box.parentElement;
    }
    if (!g || !box || box === document.body || box === document.documentElement) return;
    const top = Number(g.dataset.y);
    if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - ROW_H * 3) box.scrollTo({top, behavior: 'smooth'});
  }, [curVista]);

  const step = STEPS.find((s) => total / s <= 10) ?? STEPS[STEPS.length - 1];
  const ticks = [];
  for (let t = 0; t <= total; t += step) ticks.push(t);

  const seekFrom = (e, el) => {
    const box = el.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * width;
    if (x < LABEL_W - 4) return;
    onSeek(clamp(((x - LABEL_W) / plotW) * total, 0, total));
  };
  const scrub = {
    onPointerDown: (e) => {
      dragging.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      seekFrom(e, e.currentTarget);
    },
    onPointerMove: (e) => dragging.current && seekFrom(e, e.currentTarget),
    onPointerUp: () => (dragging.current = false),
    onPointerLeave: () => setTip(null),
  };

  const onKeyDown = (e) => {
    const big = e.shiftKey ? 10000 : 1000;
    const moves = {ArrowLeft: -big, ArrowRight: big, PageDown: -10000, PageUp: 10000};
    if (e.key in moves) onSeek(clamp(time + moves[e.key], 0, total));
    else if (e.key === 'Home') onSeek(0);
    else if (e.key === 'End') onSeek(total);
    else if (e.key === ' ' || e.key === 'k') onToggle?.();
    else return;
    e.preventDefault();
  };

  const head = (
    <svg
      ref={headRef}
      width="100%"
      height={HEAD_H}
      viewBox={`0 0 ${width} ${HEAD_H}`}
      role="slider"
      tabIndex={0}
      aria-label="Tiempo de la sesión"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${mmss(time)} de ${mmss(total)}${curVista !== undefined ? `, ${session.vistas[curVista]?.nombre}` : ''}`}
      onKeyDown={onKeyDown}
      {...scrub}
      style={{cursor: 'pointer', touchAction: 'none', fontFamily: 'inherit', display: 'block'}}
    >
      {/* regla */}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={RULER_H - 6} y2={HEAD_H} stroke="var(--color-border)" strokeDasharray="2 4" />
          <text x={X(t)} y={11} textAnchor="middle" fontSize="11" fill="var(--color-text-secondary)">
            {mmss(t)}
          </text>
        </g>
      ))}

      {/* pista de pantallas */}
      <text x={0} y={RULER_H + SCREEN_H / 2 - 1} dominantBaseline="central" fontSize="12" fill="var(--color-text-secondary)">
        Pantalla
      </text>
      {session.segmentos.map((s, k) => {
        const x0 = X(s.t0), x1 = X(s.t1), w = Math.max(1, x1 - x0 - 2);
        const name = session.vistas[s.vista]?.nombre ?? '';
        const on = k === segIdx;
        return (
          <g
            key={k}
            onPointerEnter={() => setTip({where: 'head', x: x0, y: RULER_H, h: SCREEN_H - 4, lines: [name, span(s.t0, s.t1)]})}
            onPointerLeave={() => setTip(null)}
          >
            <rect
              x={x0}
              y={RULER_H}
              width={w}
              height={SCREEN_H - 4}
              rx="4"
              fill={on ? 'var(--color-background-surface)' : 'var(--color-background-muted)'}
              stroke={on ? 'var(--color-accent)' : 'none'}
              strokeWidth="1.5"
            />
            {fits(name, w) && (
              <text
                x={x0 + 8}
                y={RULER_H + (SCREEN_H - 4) / 2}
                dominantBaseline="central"
                fontSize="12"
                fill={on ? 'var(--color-text-primary)' : 'var(--color-text-secondary)'}
              >
                {name}
              </text>
            )}
          </g>
        );
      })}

      {/* pista de calidad: tramos sin mirada en la pantalla */}
      <text x={0} y={RULER_H + SCREEN_H + GAP_H / 2} dominantBaseline="central" fontSize="12" fill="var(--color-text-secondary)">
        Mirada fuera
      </text>
      <rect x={LABEL_W} y={RULER_H + SCREEN_H + 3} width={plotW} height={GAP_H - 6} rx="3" fill="var(--color-background-muted)" opacity="0.5" />
      {gaps.map((g, k) => {
        const x0 = X(g[0]);
        const y = RULER_H + SCREEN_H + 3;
        return (
          <rect
            key={k}
            x={x0}
            y={y}
            width={Math.max(2, X(g[1]) - x0)}
            height={GAP_H - 6}
            rx="2"
            fill={g[2] === 1 ? 'var(--color-warning)' : 'var(--color-text-secondary)'}
            opacity={g[2] === 1 ? 0.85 : 0.5}
            onPointerEnter={() => setTip({where: 'head', x: x0, y, h: GAP_H - 6, lines: [gapText(g), span(g[0], g[1])]})}
            onPointerLeave={() => setTip(null)}
          />
        );
      })}

      {/* cabezal */}
      <line x1={X(time)} x2={X(time)} y1={RULER_H - 6} y2={HEAD_H} stroke="var(--color-accent)" strokeWidth="2" />
      <path d={`M ${X(time) - 6} ${RULER_H - 9} h 12 l -6 7 z`} fill="var(--color-accent)" />

      {tip?.where === 'head' && <Tip tip={tip} width={width} height={HEAD_H} />}
    </svg>
  );

  const body = (
    <svg
      ref={bodyRef}
      width="100%"
      height={bodyH}
      viewBox={`0 0 ${width} ${bodyH}`}
      role="img"
      aria-label="Fijaciones por zona de la interfaz a lo largo del tiempo"
      {...scrub}
      style={{cursor: 'pointer', touchAction: 'none', fontFamily: 'inherit', display: 'block'}}
    >
      {ticks.map((t) => (
        <line key={t} x1={X(t)} x2={X(t)} y1={0} y2={bodyH} stroke="var(--color-border)" strokeDasharray="2 4" />
      ))}
      {session.segmentos.map((s, k) => (
        <line key={k} x1={X(s.t0)} x2={X(s.t0)} y1={0} y2={bodyH} stroke="var(--color-border)" />
      ))}

      {rows.list.map((r, k) => {
        const y = k * ROW_H;
        if (r.head) {
          return (
            <g key={`h${r.vista}`} ref={(el) => el && groupRefs.current.set(r.vista, el)} data-y={y}>
              {k > 0 && <line x1={0} x2={width} y1={y} y2={y} stroke="var(--color-border)" />}
              <text x={0} y={y + ROW_H / 2 + 1} dominantBaseline="central" fontSize="12" fontWeight="600" fill="var(--color-text-primary)">
                {r.nombre}
              </text>
            </g>
          );
        }
        return (
          <text
            key={r.i}
            x={10}
            y={y + ROW_H / 2}
            dominantBaseline="central"
            fontSize="12"
            fill={r.vista === curVista ? 'var(--color-text-primary)' : 'var(--color-text-secondary)'}
          >
            <title>{r.nombre}</title>
            {short(r.nombre, 28)}
          </text>
        );
      })}

      {session.fijaciones.map((f, i) => {
        const [start, dur, , , zone] = f;
        const k = rows.pos.get(zone);
        if (k === undefined) return null;
        const y = k * ROW_H + (ROW_H - BAR_H) / 2;
        const x = X(start);
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={Math.max(2, X(start + dur) - x)}
            height={BAR_H}
            rx="2"
            fill="var(--color-accent)"
            opacity={start <= time ? 0.9 : 0.3}
            onPointerEnter={() =>
              setTip({where: 'body', x, y, h: BAR_H, lines: [`${i + 1}. ${session.zonas[zone].nombre}`, `${mmss(start)} · ${dur} ms`]})
            }
            onPointerLeave={() => setTip(null)}
          />
        );
      })}

      <line x1={X(time)} x2={X(time)} y1={0} y2={bodyH} stroke="var(--color-accent)" strokeWidth="2" />
      {tip?.where === 'body' && <Tip tip={tip} width={width} height={bodyH} />}
    </svg>
  );

  return (
    <VStack gap={0}>
      {head}
      <ScrollableArea label="Zonas de la interfaz" height={zonesHeight} overscroll="contain">
        {body}
      </ScrollableArea>
    </VStack>
  );
}
