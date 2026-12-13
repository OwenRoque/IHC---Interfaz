import {useEffect, useMemo, useRef, useState} from 'react';
import {mmss, clamp} from './util.js';

const LABEL_W = 210;
const BAND_H = 24;
const ROW_H = 24;
const BAR_H = 12;
const AXIS_H = 28;
const STEPS = [5, 10, 15, 30, 60, 120, 300, 600].map((s) => s * 1000);

const short = (s, n = 30) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Swimlane: una fila por zona (agrupadas por paso), una barra por fijación, cabezal sincronizado. */
export function Timeline({session, time, onSeek}) {
  const ref = useRef(null);
  const [width, setWidth] = useState(900);
  const [tip, setTip] = useState(null);
  const dragging = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(480, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const total = Math.max(1, session.duracion);
  const plotW = width - LABEL_W - 8;
  const X = (t) => LABEL_W + (t / total) * plotW;

  // filas: zonas ordenadas por paso y por primera aparición
  const rows = useMemo(() => {
    const outside = (z) => (z.nombre === 'Fuera de las zonas' ? 1 : 0);
    const order = session.zonas
      .map((z, i) => ({...z, i}))
      .sort((a, b) => a.vista - b.vista || outside(a) - outside(b) || a.i - b.i);
    const pos = new Map(order.map((z, k) => [z.i, k]));
    return {order, pos};
  }, [session]);
  const height = BAND_H + 8 + rows.order.length * ROW_H + AXIS_H;
  const plotBottom = BAND_H + 8 + rows.order.length * ROW_H;

  const step = STEPS.find((s) => total / s <= 8) ?? STEPS[STEPS.length - 1];
  const ticks = [];
  for (let t = 0; t <= total; t += step) ticks.push(t);

  const seekFrom = (e) => {
    const box = ref.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * width;
    if (x < LABEL_W) return;
    onSeek(clamp(((x - LABEL_W) / plotW) * total, 0, total));
  };

  return (
    <svg
      ref={ref}
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Línea de tiempo de fijaciones por zona"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        seekFrom(e);
      }}
      onPointerMove={(e) => dragging.current && seekFrom(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerLeave={() => setTip(null)}
      style={{cursor: 'pointer', touchAction: 'none', fontFamily: 'inherit'}}
    >
      {/* pasos de la app */}
      {session.segmentos.map((s, k) => {
        const x0 = X(s.t0), x1 = X(s.t1);
        return (
          <g key={k}>
            <rect x={x0} y={0} width={Math.max(0, x1 - x0 - 2)} height={BAND_H - 4} rx="4" fill="var(--color-background-muted)" />
            {x1 - x0 > 70 && (
              <text x={x0 + 8} y={(BAND_H - 4) / 2} dominantBaseline="central" fontSize="12" fill="var(--color-text-secondary)">
                {session.vistas[s.vista]?.nombre}
              </text>
            )}
            <line x1={x0} x2={x0} y1={BAND_H} y2={plotBottom} stroke="var(--color-border)" />
          </g>
        );
      })}

      {/* rejilla y eje */}
      {ticks.map((t) => (
        <g key={t}>
          <line x1={X(t)} x2={X(t)} y1={BAND_H + 4} y2={plotBottom} stroke="var(--color-border)" strokeDasharray="2 4" />
          <text x={X(t)} y={plotBottom + 18} textAnchor="middle" fontSize="12" fill="var(--color-text-secondary)">
            {mmss(t)}
          </text>
        </g>
      ))}

      {/* filas */}
      {rows.order.map((z, k) => {
        const y = BAND_H + 8 + k * ROW_H;
        const newGroup = k > 0 && rows.order[k - 1].vista !== z.vista;
        return (
          <g key={z.i}>
            {newGroup && <line x1={0} x2={width} y1={y} y2={y} stroke="var(--color-border)" />}
            <text x={0} y={y + ROW_H / 2} dominantBaseline="central" fontSize="12" fill="var(--color-text-primary)">
              <title>{`${session.vistas[z.vista]?.nombre} · ${z.nombre}`}</title>
              {short(z.nombre)}
            </text>
          </g>
        );
      })}

      {/* fijaciones */}
      {session.fijaciones.map((f, i) => {
        const [start, dur, , , zone] = f;
        const k = rows.pos.get(zone);
        if (k === undefined) return null;
        const y = BAND_H + 8 + k * ROW_H + (ROW_H - BAR_H) / 2;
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
            opacity={start <= time ? 0.9 : 0.35}
            onPointerEnter={() =>
              setTip({x, y, lines: [`${i + 1}. ${session.zonas[zone].nombre}`, `${mmss(start)} · ${dur} ms`]})
            }
            onPointerLeave={() => setTip(null)}
          />
        );
      })}

      {/* cabezal */}
      <line x1={X(time)} x2={X(time)} y1={0} y2={plotBottom} stroke="var(--color-accent)" strokeWidth="2" />
      <circle cx={X(time)} cy={plotBottom} r="5" fill="var(--color-accent)" />

      {tip && (
        <g transform={`translate(${clamp(tip.x - 8, LABEL_W, width - 232)}, ${Math.max(0, tip.y - 52)})`} pointerEvents="none">
          <rect width="224" height="44" rx="6" fill="var(--color-background-popover)" stroke="var(--color-border)" />
          <text x="10" y="17" fontSize="12" fontWeight="600" fill="var(--color-text-primary)">
            {short(tip.lines[0], 32)}
          </text>
          <text x="10" y="34" fontSize="12" fill="var(--color-text-secondary)">
            {tip.lines[1]}
          </text>
        </g>
      )}
    </svg>
  );
}
