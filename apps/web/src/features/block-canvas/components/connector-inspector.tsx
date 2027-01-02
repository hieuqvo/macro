import { t } from '@app/lib/i18n';
import type { ConnectorStyle } from '@macro-inc/graphics';
import { For } from 'solid-js';
import {
  ConnectorEndpointIcon,
  ConnectorRouteIcon,
} from './connector-style-icon';
import { InspectorField } from './inspector-field';
import { InspectorSection } from './inspector-section';
import { InspectorSelect } from './inspector-select';

export function ConnectorInspector(props: {
  value: Partial<ConnectorStyle>;
  onChange: (patch: Partial<ConnectorStyle>) => void;
}) {
  return (
    <InspectorSection title={t('canvas.connection')}>
      <InspectorField label={t('canvas.route')}>
        <InspectorSelect
          label={t('canvas.connectorRoute')}
          value={props.value.route}
          renderIcon={(route) => <ConnectorRouteIcon route={route} />}
          options={[
            { value: 'straight', label: t('canvas.straight') },
            { value: 'stepped', label: t('canvas.elbow') },
            { value: 'smooth', label: t('canvas.smooth') },
          ]}
          onChange={(route) => props.onChange({ route })}
        />
      </InspectorField>
      <div class="grid grid-cols-2 gap-2">
        <For each={['startHead', 'endHead'] as const}>
          {(key) => (
            <InspectorField
              label={key === 'startHead' ? t('canvas.start') : t('canvas.end')}
            >
              <InspectorSelect
                label={
                  key === 'startHead'
                    ? t('canvas.connectorStartStyle')
                    : t('canvas.connectorEndStyle')
                }
                value={props.value[key]}
                renderIcon={(head) => (
                  <ConnectorEndpointIcon
                    head={head}
                    start={key === 'startHead'}
                  />
                )}
                options={[
                  { value: 'none', label: t('canvas.none') },
                  { value: 'arrow', label: t('canvas.arrow') },
                  { value: 'arrow-filled', label: t('canvas.filledArrow') },
                  { value: 'circle', label: t('canvas.dot') },
                  { value: 'circle-small', label: t('canvas.smallDot') },
                ]}
                onChange={(value) => props.onChange({ [key]: value })}
              />
            </InspectorField>
          )}
        </For>
      </div>
    </InspectorSection>
  );
}
