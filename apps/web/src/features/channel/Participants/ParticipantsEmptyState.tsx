import { t } from '@app/lib/i18n';
import { Item } from '@ui';

export function ParticipantsEmptyState(props: { searchQuery: string }) {
  return (
    <Item role="status">
      <Item.Content>
        <Item.Description>
          {props.searchQuery.trim().length > 0
            ? t('channel.noParticipantsMatch', { query: props.searchQuery })
            : t('channel.noParticipants')}
        </Item.Description>
      </Item.Content>
    </Item>
  );
}
