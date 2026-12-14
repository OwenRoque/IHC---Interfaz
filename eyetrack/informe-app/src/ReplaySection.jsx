import {useEffect, useRef, useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {StackItem} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {Divider} from '@astryxdesign/core/Divider';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Timeline, gapText} from './Timeline.jsx';
import {PlayIcon, PauseIcon} from './icons.jsx';
import {atTime, clamp, durationText, mmss} from './util.js';

const TRAILS = {5000: '5 s', 15000: '15 s', all: 'Todo'};

/** Círculo de fijación: el área crece con la duración. */
const radius = (dur) => clamp(10 + Math.sqrt(dur) * 0.9, 14, 46);

/** Tramo sin mirada que contiene el instante, si lo hay. */
const gapAt = (session, time) => {
  const g = session.sin_mirada ?? [];
  const i = atTime(g, time, (x) => x[0]);
  return i >= 0 && time < g[i][1] ? g[i] : null;
};

function Scanpath({session, time, trail, gap}) {
  const [W, H] = session.pantalla;
  const fx = session.fijaciones; // [inicio, duración, x, y, zona, vista]
  const shot = session.capturas[Math.max(0, atTime(session.capturas, time))];
  const segIdx = atTime(session.segmentos, time, (s) => s.t0);
  const view = segIdx >= 0 ? session.segmentos[segIdx].vista : shot?.vista;
  const segStart = segIdx >= 0 ? session.segmentos[segIdx].t0 : 0;

  const last = atTime(fx, time, (f) => f[0]);
  const from = trail === 'all' ? segStart : Math.max(segStart, time - Number(trail));
  const shown = [];
  for (let i = last; i >= 0 && fx[i][0] >= from; i--) if (fx[i][5] === view) shown.unshift(i);

  const sample = session.muestras[atTime(session.muestras, time, (m) => m[0])];
  const live = sample && time - sample[0] < 250 ? sample : null;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Recorrido de la mirada sobre la captura de la pantalla"
      style={{height: '50vh', display: 'block', background: 'var(--color-background-muted)'}}
    >
      {shot && <image href={shot.src} x="0" y="0" width={W} height={H} preserveAspectRatio="none" />}
      <rect x="0" y="0" width={W} height={H} fill="var(--color-background-body)" opacity="0.28" />
      {shown.length > 1 && (
        <polyline
          points={shown.map((i) => `${fx[i][2]},${fx[i][3]}`).join(' ')}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="3"
          strokeLinejoin="round"
          opacity="0.55"
        />
      )}
      {shown.map((i, k) => {
        const [start, dur, x, y] = fx[i];
        const current = time >= start && time <= start + dur;
        const age = shown.length > 1 ? k / (shown.length - 1) : 1;
        const r = radius(dur);
        return (
          <g key={i} opacity={current ? 1 : 0.45 + 0.5 * age}>
            <circle cx={x} cy={y} r={r} fill="var(--color-accent)" fillOpacity={current ? 0.95 : 0.7} />
            <circle cx={x} cy={y} r={r} fill="none" stroke="var(--color-background-surface)" strokeWidth="3" />
            {current && <circle cx={x} cy={y} r={r + 9} fill="none" stroke="var(--color-accent)" strokeWidth="4" />}
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--color-on-accent)" fontSize={r > 20 ? 22 : 18} fontWeight="600">
              {i + 1}
            </text>
          </g>
        );
      })}
      {live && <circle cx={live[1]} cy={live[2]} r="12" fill="none" stroke="var(--color-text-primary)" strokeWidth="3" opacity="0.7" />}
      {gap && (
        <g transform={`translate(${W / 2}, ${H - 70})`}>
          <rect x={-430} y={-30} width={860} height={60} rx="12" fill="var(--color-background-popover)" stroke="var(--color-warning)" strokeWidth="3" />
          <text textAnchor="middle" dominantBaseline="central" fontSize="26" fill="var(--color-text-primary)">
            {gapText(gap)}
          </text>
        </g>
      )}
    </svg>
  );
}

/** Una línea del panel lateral: rótulo arriba, valor abajo. */
function Fact({label, children}) {
  return (
    <VStack gap={0.5}>
      <Text type="supporting">{label}</Text>
      <Text weight="medium">{children}</Text>
    </VStack>
  );
}

export function ReplaySection({session}) {
  const total = session.duracion;
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState('2');
  const [trail, setTrail] = useState('15000');
  const timeRef = useRef(0);
  timeRef.current = time;

  useEffect(() => {
    if (!playing) return undefined;
    let raf, prev = performance.now();
    const tick = (now) => {
      const next = timeRef.current + (now - prev) * Number(speed);
      prev = now;
      if (next >= total) {
        setTime(total);
        setPlaying(false);
        return;
      }
      setTime(next);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, total]);

  const seg = session.segmentos[atTime(session.segmentos, time, (s) => s.t0)];
  const vista = seg ? session.vistas[seg.vista] : null;
  const fi = atTime(session.fijaciones, time, (f) => f[0]);
  const fix = fi >= 0 ? session.fijaciones[fi] : null;
  const fixNow = fix && time <= fix[0] + fix[1];
  const zone = fix && seg && fix[5] === seg.vista ? session.zonas[fix[4]]?.nombre : null;
  const gap = gapAt(session, time);

  const toggle = () => {
    if (!playing && time >= total) setTime(0);
    setPlaying(!playing);
  };
  const seek = (t) => {
    setPlaying(false);
    setTime(t);
  };

  return (
    <VStack gap={4} as="section">
      <VStack gap={1}>
        <Heading level={2}>Recorrido de la mirada</Heading>
        <Text type="supporting">
          Cada círculo es una fijación, numerada en orden; su tamaño indica cuánto duró y el anillo gris es la mirada en ese
          instante. Debajo, las pistas muestran en qué pantalla estaba la app, cuándo la mirada cayó fuera de la pantalla y
          en qué zona estuvo cada fijación. Haz clic o arrastra sobre las pistas para moverte.
        </Text>
      </VStack>

      <Card padding={0} elevation="low">
        <VStack gap={0}>
          <HStack gap={0}>
            <StackItem size="fill">
              <Scanpath session={session} time={time} trail={trail} gap={gap} />
            </StackItem>
            <Divider orientation="vertical" />
            <StackItem size="static">
              <VStack gap={4} width={260} padding={4} height="100%" vAlign="between">
                <VStack gap={3}>
                  <Fact label="Pantalla">{vista ? vista.nombre : '—'}</Fact>
                  <Fact label="Zona">{zone ? `${zone}${fixNow ? '' : ' (última)'}` : '—'}</Fact>
                  <Fact label="Fijación">{fix ? `nº ${fi + 1}${fixNow ? ` · ${fix[1]} ms` : ''}` : '—'}</Fact>
                  <Fact label="Mirada">{gap ? (gap[2] === 1 ? 'Fuera de la pantalla' : 'Sin rostro') : 'En la pantalla'}</Fact>
                  {vista?.tiempo != null && (
                    <Fact label="Tiempo en esta pantalla">
                      {durationText(vista.tiempo * 1000)} · {Math.round(vista.segundos)} s con mirada
                    </Fact>
                  )}
                </VStack>
                <VStack gap={3}>
                  <SegmentedControl label="Rastro" size="sm" value={trail} onChange={setTrail}>
                    {Object.entries(TRAILS).map(([v, l]) => (
                      <SegmentedControlItem key={v} value={v} label={l} />
                    ))}
                  </SegmentedControl>
                  <SegmentedControl label="Velocidad" size="sm" value={speed} onChange={setSpeed}>
                    {['1', '2', '4', '8'].map((v) => (
                      <SegmentedControlItem key={v} value={v} label={`${v}×`} />
                    ))}
                  </SegmentedControl>
                </VStack>
              </VStack>
            </StackItem>
          </HStack>

          <Divider />
          <HStack gap={4} vAlign="center" paddingInline={4} paddingBlock={2}>
            <Button
              variant="primary"
              size="sm"
              label={playing ? 'Pausa' : 'Reproducir'}
              icon={<Icon icon={playing ? PauseIcon : PlayIcon} />}
              onClick={toggle}
            />
            <Text hasTabularNumbers weight="medium">
              {mmss(time)} / {mmss(total)}
            </Text>
            <Text type="supporting">Con la línea de tiempo enfocada: ← → mueven 1 s (con Mayús, 10 s) y Espacio reproduce</Text>
          </HStack>
          <Divider />
          <VStack paddingInline={4} paddingBlock={2}>
            <Timeline session={session} time={time} onSeek={seek} onToggle={toggle} />
          </VStack>
        </VStack>
      </Card>
    </VStack>
  );
}
