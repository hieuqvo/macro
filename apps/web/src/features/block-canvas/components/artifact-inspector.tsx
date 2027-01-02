import { t } from '@app/lib/i18n';
import type { ArtifactContent, ArtifactItem } from '@macro-inc/graphics';
import { Button, Input } from '@ui';
import { InspectorField } from './inspector-field';
import { InspectorSection } from './inspector-section';

export function ArtifactInspector(props: {
  item: ArtifactItem;
  onChange: (content: ArtifactContent) => void;
  position: number;
  count: number;
  onMove: (delta: number) => void;
  onPresent: () => void;
}) {
  return (
    <InspectorSection title={t('canvas.artifact')}>
      <InspectorField label={t('canvas.title')}>
        <Input
          size="sm"
          aria-label={t('canvas.artifactTitle')}
          value={props.item.geometry.title}
          onChange={(event) =>
            props.onChange({ title: event.currentTarget.value })
          }
        />
      </InspectorField>
      <Button variant="ghost" size="sm" onClick={props.onPresent}>
        {t('canvas.present')}
      </Button>
      <InspectorField
        label={t('canvas.presentedPositionOfCount', {
          position: props.position,
          count: props.count,
        })}
      >
        <div class="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={props.position <= 1}
            onClick={() => props.onMove(-1)}
          >
            {t('canvas.earlier')}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={props.position >= props.count}
            onClick={() => props.onMove(1)}
          >
            {t('canvas.later')}
          </Button>
        </div>
      </InspectorField>
    </InspectorSection>
  );
}
