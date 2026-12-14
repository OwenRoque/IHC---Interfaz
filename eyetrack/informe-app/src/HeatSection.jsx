import {useMemo, useState} from 'react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {Slider} from '@astryxdesign/core/Slider';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {renderHeat, RAMP_STOPS} from './heat.js';

function Legend() {
  return (
    <HStack gap={2} vAlign="center">
      <Text type="supporting">Poco tiempo</Text>
      <svg width="160" height="10" role="img" aria-label="Escala de tiempo de mirada">
        <defs>
          <linearGradient id="rampa-calor">
            {RAMP_STOPS.map((s) => (
              <stop key={s.offset} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
            ))}
          </linearGradient>
        </defs>
        <rect width="160" height="10" rx="3" fill="url(#rampa-calor)" />
      </svg>
      <Text type="supporting">Mucho tiempo</Text>
    </HStack>
  );
}

export function HeatSection({session, sessions}) {
  const views = session.vistas;
  const [viewKey, setViewKey] = useState(() => [...views].sort((a, b) => b.segundos - a.segundos)[0]?.clave);
  const [sigma, setSigma] = useState(50);
  const [sigmaDone, setSigmaDone] = useState(50);
  const [intensity, setIntensity] = useState(1);
  const [intensityDone, setIntensityDone] = useState(1);
  const [scope, setScope] = useState('una');

  const vi = views.findIndex((v) => v.clave === viewKey);
  const view = views[vi];
  const [W, H] = session.pantalla;
  const background = view?.fondo ?? session.capturas.find((c) => c.vista === vi)?.src;

  const groups = useMemo(() => {
    const pick = (s) => {
      const idx = s.vistas.findIndex((v) => v.clave === viewKey);
      if (idx < 0) return null;
      return {samples: s.muestras.filter((m) => m[3] === idx), sx: W / s.pantalla[0], sy: H / s.pantalla[1]};
    };
    return (scope === 'todas' ? sessions : [session]).map(pick).filter(Boolean);
  }, [scope, sessions, session, viewKey, W, H]);

  const heat = useMemo(
    () => renderHeat(groups, {width: W, height: H, sigma: sigmaDone, opacity: intensityDone}),
    [groups, W, H, sigmaDone, intensityDone],
  );

  return (
    <VStack gap={4} as="section">
      <VStack gap={1}>
        <Heading level={2}>Mapa de calor</Heading>
        <Text type="supporting">
          Dónde se concentró la mirada en cada paso. Cuenta toda la mirada registrada, no solo las fijaciones. El color va
          del azul (poco tiempo) al rojo (mucho tiempo).
        </Text>
      </VStack>

      <HStack gap={6} vAlign="end" wrap="wrap">
        <SegmentedControl label="Paso" value={viewKey} onChange={setViewKey}>
          {views.map((v) => (
            <SegmentedControlItem key={v.clave} value={v.clave} label={`${v.nombre} · ${Math.round(v.segundos)} s`} />
          ))}
        </SegmentedControl>
        {sessions.length > 1 && (
          <SegmentedControl label="Sesiones" value={scope} onChange={setScope}>
            <SegmentedControlItem value="una" label="Esta sesión" />
            <SegmentedControlItem value="todas" label={`Todas (${sessions.length})`} />
          </SegmentedControl>
        )}
        <Slider
          label="Suavizado"
          width={200}
          min={20}
          max={120}
          step={5}
          value={sigma}
          onChange={setSigma}
          onChangeEnd={setSigmaDone}
          formatValue={(v) => `${v} px`}
          labelTooltip="Radio con que se reparte cada mirada. Con webcam conviene un valor cercano a la mitad del error de calibración."
        />
        <Slider
          label="Intensidad"
          width={200}
          min={0.5}
          max={1.5}
          step={0.1}
          value={intensity}
          onChange={setIntensity}
          onChangeEnd={setIntensityDone}
          formatValue={(v) => `${Math.round(v * 100)} %`}
        />
      </HStack>

      <Card padding={0} elevation="low">
        <AspectRatio ratio={W / H}>
          <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" role="img" aria-label={`Mapa de calor de ${view?.nombre ?? ''}`}>
            {background && <image href={background} x="0" y="0" width={W} height={H} preserveAspectRatio="none" />}
            <image href={heat.url} x="0" y="0" width={W} height={H} preserveAspectRatio="none" />
          </svg>
        </AspectRatio>
      </Card>

      <HStack gap={6} vAlign="center" justify="between" wrap="wrap">
        <Legend />
        <Text type="supporting" hasTabularNumbers>
          {Math.round(heat.seconds)} s de mirada en {view?.nombre}
          {scope !== 'todas' && view?.tiempo ? ` de ${Math.round(view.tiempo)} s que estuvo en pantalla` : ''}
          {scope === 'todas' ? ` · ${groups.length} sesiones` : ''}
        </Text>
      </HStack>
      <Text type="supporting">
        El fondo es la captura de este paso que más tiempo estuvo en pantalla sin un panel emergente encima. Se suma la mirada de todo el paso: si hubo
        desplazamiento o paneles que cambiaron, parte del calor corresponde a contenido que no se ve en esta imagen. El
        recorrido de abajo muestra cada momento con su propia captura.
      </Text>
    </VStack>
  );
}
