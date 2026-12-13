import {useMemo, useState} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {TopNav} from '@astryxdesign/core/TopNav';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Selector} from '@astryxdesign/core/Selector';
import {HeatSection} from './HeatSection.jsx';
import {ReplaySection} from './ReplaySection.jsx';
import {durationText} from './util.js';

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
            options={sessions.map((s) => ({value: s.id, label: `${s.participante} · ${s.tarea}`}))}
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
              <Heading level={1}>
                {session.participante} · tarea {session.tarea}
              </Heading>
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
