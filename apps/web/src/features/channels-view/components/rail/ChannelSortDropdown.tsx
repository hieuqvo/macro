import { ViewSidebar } from '@app/components/view-shell';
import { t } from '@app/lib/i18n';
import CheckIcon from '@icon/system/regular/check.svg';
import SortIcon from '@icon/system/regular/sort-ascending.svg';
import { Dropdown } from '@ui';
import { For } from 'solid-js';
import type { ChannelListSort, ChannelsSortGroup } from '../../types';
import { useChannelsRail } from './ChannelsRailContext';

const CHANNEL_SORT_OPTIONS: {
  value: ChannelListSort;
  label: string;
}[] = [
  {
    value: 'viewed_at',
    get label() {
      return t('channelSections.lastViewed');
    },
  },
  {
    value: 'updated_at',
    get label() {
      return t('channelSections.lastUpdated');
    },
  },
  {
    value: 'created_at',
    get label() {
      return t('channelSections.dateCreated');
    },
  },
];

export function ChannelSortDropdown(props: {
  group: ChannelsSortGroup;
  label: string;
}) {
  const rail = useChannelsRail();
  const setSort = (value: string) => {
    const option = CHANNEL_SORT_OPTIONS.find((item) => item.value === value);
    if (option) rail.setSortBy(props.group, option.value);
  };

  return (
    <Dropdown placement="bottom-end">
      <Dropdown.Trigger
        aria-label={t('channelsView.sortNamed', {
          name: props.label.toLowerCase(),
        })}
        tooltip={t('channelsView.sortNamed', {
          name: props.label.toLowerCase(),
        })}
        as={ViewSidebar.Control}
        variant="ghost"
        size="icon-sm"
      >
        <SortIcon class="size-3.5" />
      </Dropdown.Trigger>
      <Dropdown.Content class="min-w-40">
        <Dropdown.Group>
          <Dropdown.RadioGroup
            value={rail.sortBy(props.group)}
            onChange={setSort}
          >
            <For each={CHANNEL_SORT_OPTIONS}>
              {(option) => (
                <Dropdown.RadioItem closeOnSelect value={option.value}>
                  <span class="flex-1">{option.label}</span>
                  <Dropdown.ItemIndicator>
                    <CheckIcon class="size-3.5 text-accent" />
                  </Dropdown.ItemIndicator>
                </Dropdown.RadioItem>
              )}
            </For>
          </Dropdown.RadioGroup>
        </Dropdown.Group>
      </Dropdown.Content>
    </Dropdown>
  );
}
