import {useEffect, useMemo, useRef, useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {Slider} from '@astryxdesign/core/Slider';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Timeline} from './Timeline.jsx';
import {PlayIcon, PauseIcon} from './icons.jsx';
import {atTime, clamp, mmss} from './util.js';

const TRAILS = {5000: 'Últimos 5 s', 15000: 'Últimos 15 s', all: 'Todo el paso'};

/** Círculo de fijación: el área crece con la duración. */
const radius = (dur) => clamp(10 + Math.sqrt(dur) * 0.9, 14, 46);

function Scanpath({session, time, trail}) {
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
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" role="img" aria-label="Recorrido de la mirada">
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
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--color-on-accent)"
              fontSize={r > 20 ? 22 : 18}
              fontWeight="600"
            >
              {i + 1}
            </text>
          </g>
        );
      })}
      {live && (
        <circle cx={live[1]} cy={live[2]} r="12" fill="none" stroke="var(--color-text-primary)" strokeWidth="3" opacity="0.7" />
      )}
    </svg>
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

  const marks = useMemo(
    () => session.segmentos.map((s) => ({value: s.t0, label: session.vistas[s.vista]?.nombre})),
    [session],
  );
  const segIdx = atTime(session.segmentos, time, (s) => s.t0);
  const viewName = session.vistas[session.segmentos[segIdx]?.vista]?.nombre ?? '';
  const count = atTime(session.fijaciones, time, (f) => f[0]) + 1;

  const toggle = () => {
    if (!playing && time >= total) setTime(0);
    setPlaying(!playing);
  };

  return (
    <VStack gap={4} as="section">
      <VStack gap={1}>
        <Heading level={2}>Recorrido de la mirada</Heading>
        <Text type="supporting">
          Cada círculo es una fijación, numerada en el orden en que ocurrió; su tamaño indica cuánto duró y el anillo
          gris es la mirada en ese instante. Reproduce la sesión o mueve la barra de tiempo para recorrerla.
        </Text>
      </VStack>

      <HStack gap={4} vAlign="center" justify="between" wrap="wrap">
        <HStack gap={4} vAlign="center">
          <Button
            variant="primary"
            label={playing ? 'Pausa' : 'Reproducir'}
            icon={<Icon icon={playing ? PauseIcon : PlayIcon} />}
            onClick={toggle}
          />
          <Text hasTabularNumbers weight="medium">
            {mmss(time)} / {mmss(total)}
          </Text>
          <Text type="supporting">
            {viewName} · {count} {count === 1 ? 'fijación' : 'fijaciones'} hasta aquí
          </Text>
        </HStack>
        <HStack gap={3} vAlign="center">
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
        </HStack>
      </HStack>

      <Slider
        label="Tiempo de la sesión"
        isLabelHidden
        width="100%"
        min={0}
        max={total}
        step={100}
        value={Math.round(time)}
        onChange={(v) => {
          setPlaying(false);
          setTime(v);
        }}
        formatValue={mmss}
        marks={marks}
      />

      <Card padding={0} elevation="low">
        <AspectRatio ratio={session.pantalla[0] / session.pantalla[1]}>
          <Scanpath session={session} time={time} trail={trail} />
        </AspectRatio>
      </Card>

      <VStack gap={2}>
        <Heading level={3}>Línea de tiempo por zona</Heading>
        <Text type="supporting">
          Cada barra es una fijación en una zona de la interfaz; su largo es su duración. Haz clic en la línea para ir a ese
          momento.
        </Text>
      </VStack>
      <Card padding={4}>
        <Timeline
          session={session}
          time={time}
          onSeek={(t) => {
            setPlaying(false);
            setTime(t);
          }}
        />
      </Card>
    </VStack>
  );
}
