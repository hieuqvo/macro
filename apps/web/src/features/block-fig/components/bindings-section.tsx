/**
 * For a layer inside a main component: which component property drives
 * its visibility, its text, or (for a nested instance) which component it
 * shows, as Figma's "Apply component property" controls do, with "Create
 * property…" to make one from the layer; and, for nested instances,
 * whether their properties show on the component's instances.
 * Presentational: data and actions come in as props.
 */

import { t } from '@app/lib/i18n';
import type {
  BindableField,
  LayerBindings,
} from '@core/fig-engine/design-types';
import { For, Show } from 'solid-js';
import { designLabel } from '../core/design-text';
import { InspectorSelect } from './inspector-select';
import { Section } from './panel-section';
import { PropertyRow } from './property-controls';

const CREATE_LABELS = {
  BOOL: 'Create boolean property…',
  TEXT: 'Create text property…',
  INSTANCE_SWAP: 'Create instance swap property…',
} as const;

export interface BindingActions {
  onBind: (field: BindableField, property: string | undefined) => void;
  /** Makes a property from the layer's value and binds the field to it. */
  onCreate: (field: BindableField) => void;
  onExpose: (exposed: boolean) => void;
}

const FIELD_LABELS: Record<BindableField, string> = {
  get VISIBLE() {
    return t('design.visibility');
  },
  get TEXT() {
    return t('design.text');
  },
  get INSTANCE_SWAP() {
    return t('design.instance');
  },
};

/** The menu value that creates a property instead of choosing one. */
const CREATE = '__create__';

export function BindingsSection(props: {
  bindings: LayerBindings;
  /** Absent when read-only. */
  actions?: BindingActions;
}) {
  const b = () => props.bindings;
  return (
    <Section
      title={t('design.componentProperties')}
      testId="fig-bindings-section"
    >
      <For each={b().fields}>
        {(f) => (
          <PropertyRow label={FIELD_LABELS[f.field]}>
            <InspectorSelect
              label={FIELD_LABELS[f.field]}
              value={f.property ?? ''}
              disabled={!props.actions}
              testId={`fig-bind-${f.field}`}
              options={[
                { value: '', label: t('design.none') },
                ...b()
                  .properties.filter((p) => p.kind === f.kind)
                  .map((p) => ({ value: p.id, label: p.name })),
                {
                  value: CREATE,
                  label: designLabel(CREATE_LABELS[f.kind]),
                },
              ]}
              onChange={(value) =>
                value === CREATE
                  ? props.actions?.onCreate(f.field)
                  : props.actions?.onBind(f.field, value || undefined)
              }
            />
          </PropertyRow>
        )}
      </For>
      <Show when={b().exposed !== null}>
        <label class="flex items-center gap-2 text-ink-muted">
          <input
            type="checkbox"
            checked={b().exposed ?? false}
            disabled={!props.actions}
            data-testid="fig-expose-instance"
            onChange={(e) => props.actions?.onExpose(e.currentTarget.checked)}
          />
          {t('design.exposeItsPropertiesInstances')}
        </label>
      </Show>
    </Section>
  );
}
