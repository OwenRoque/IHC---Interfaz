import {useMemo, useState} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav} from '@astryxdesign/core/TopNav';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Selector} from '@astryxdesign/core/Selector';
import {Banner} from '@astryxdesign/core/Banner';
import {HeatSection} from './HeatSection.jsx';
import {ReplaySection} from './ReplaySection.jsx';
import {durationText} from './util.js';

// "P01 · intento 2"; las sesiones antiguas traen "tarea T1" en su lugar
const sessionName = (s) => [s.participante, s.intento].filter(Boolean).join(' · ');

const SIDE_X = (dx) => (dx > 0 ? 'a la derecha' : 'a la izquierda');
const SIDE_Y = (dy) => (dy > 0 ? 'hacia abajo' : 'hacia arriba');

/** Precisión real durante la tarea, medida con los clics. Avisa si es mucho peor que la validación inicial. */
function Quality({session}) {
  const q = session.calidad;
  if (!q?.error_px) return null;
  const bad = q.error_px > 200;
  const drift = [
    Math.abs(q.desvio_x) >= 100 ? `${Math.abs(q.desvio_x)} px ${SIDE_X(q.desvio_x)}` : null,
    Math.abs(q.desvio_y) >= 100 ? `${Math.abs(q.desvio_y)} px ${SIDE_Y(q.desvio_y)}` : null,
  ].filter(Boolean);
  const text =
    `Error medido con ${q.clics} clics: ${q.error_px} px` +
    (q.validacion_px ? ` (en la validación inicial: ${Math.round(q.validacion_px)} px)` : '') +
    (drift.length ? `. La mirada estimada se desplazó ${drift.join(' y ')}.` : '.');
  return bad ? (
    <Banner
      status="warning"
      title="La precisión empeoró durante la sesión"
      description={`${text} Con este error solo son fiables las zonas grandes; las pequeñas o vecinas pueden intercambiarse.`}
      collapsible={false}
    />
  ) : (
    <Text type="supporting">{text}</Text>
  );
}

export function App({data}) {
  const sessions = data?.sesiones ?? [];
  const [sid, setSid] = useState(sessions[0]?.id ?? null);
  const session = useMemo(() => sessions.find((s) => s.id === sid) ?? sessions[0], [sessions, sid]);

  const nav = (
    <TopNav
      label="Informe"
      heading={
        <HStack gap={2} vAlign="center">
          <Text weight="semibold">Wayfinder</Text>
          <Text color="secondary">Eye tracking</Text>
        </HStack>
      }
      endContent={
        sessions.length > 1 ? (
          <Selector
            label="Sesión"
            size="sm"
            value={session.id}
            onChange={(v) => v && setSid(v)}
            options={sessions.map((s) => ({value: s.id, label: sessionName(s)}))}
          />
        ) : null
      }
    />
  );

  return (
    <AppShell height="auto" variant="surface" topNav={nav} contentPadding={6}>
      <VStack hAlign="center" width="100%">
        {session ? (
          <VStack gap={10} width="100%" maxWidth={1280} paddingBlockEnd={10}>
            <VStack gap={1}>
              <Heading level={1}>{sessionName(session)}</Heading>
              <Text type="supporting">
                {[
                  `${durationText(session.duracion)} grabados`,
                  `pantalla ${session.pantalla[0]} × ${session.pantalla[1]}`,
                  session.fuente === 'simulada' ? 'datos simulados para probar el informe' : null,
                  `generado ${data.generado}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
            </VStack>
            <Quality session={session} />
            <HeatSection key={`h-${session.id}`} session={session} sessions={sessions} />
            <ReplaySection key={`r-${session.id}`} session={session} />
          </VStack>
        ) : (
          <VStack gap={2} width="100%" maxWidth={720} paddingBlock={10}>
            <Heading level={1}>No hay datos que mostrar</Heading>
            <Text>
              Falta datos.js o no tiene sesiones. Genera el informe con python analyze.py desde la carpeta eyetrack.
            </Text>
          </VStack>
        )}
      </VStack>
    </AppShell>
  );
}
