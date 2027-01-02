/** File, edit, view, and layer commands grouped like Figma's main menu. */
import { t } from '@app/lib/i18n';
import { IS_MAC } from '@core/constant/isMac';
import List from '@icon/system/regular/list.svg';
import { paletteActions } from '../core/palette';
import { EDIT_ACTIONS, type ViewerAction } from '../core/shortcuts';
import { EditorMenu, type EditorMenuItem } from './editor-menu';

const SELECTION_COMMANDS: ReadonlySet<ViewerAction> = new Set([
  'copy',
  'cut',
  'paste-replace',
  'duplicate',
  'delete',
  'group',
  'ungroup',
  'frame-selection',
  'add-auto-layout',
  'remove-auto-layout',
  'create-component',
  'detach-instance',
  'toggle-visible',
  'toggle-locked',
  'rename',
  'bring-to-front',
  'bring-forward',
  'send-backward',
  'send-to-back',
  'align-left',
  'align-center',
  'align-right',
  'align-top',
  'align-middle',
  'align-bottom',
  'distribute-horizontal',
  'distribute-vertical',
  'flip-horizontal',
  'flip-vertical',
]);

export function MainMenu(props: {
  canEdit: boolean;
  hasSelection: boolean;
  canUndo: boolean;
  canRedo: boolean;
  zoomItems: (EditorMenuItem | 'divider')[];
  onRun: (action: ViewerAction) => void;
  onExportFramesPdf: () => void;
}) {
  const menuAction = (id: ViewerAction, label?: string): EditorMenuItem => {
    const action = paletteActions('').find((item) => item.id === id);
    const keys = !IS_MAC && action?.otherKeys ? action.otherKeys : action?.keys;
    return {
      label: label ?? action?.label ?? id,
      shortcut: keys
        ?.map((key) => (key === 'mod' ? (IS_MAC ? '⌘' : 'Ctrl') : key))
        .join(IS_MAC ? '' : '+'),
      disabled:
        (EDIT_ACTIONS.has(id) && !props.canEdit) ||
        (SELECTION_COMMANDS.has(id) && !props.hasSelection) ||
        (id === 'undo' && !props.canUndo) ||
        (id === 'redo' && !props.canRedo),
      onSelect: () => props.onRun(id),
      testId: id === 'undo' || id === 'redo' ? `fig-${id}` : `fig-main-${id}`,
    };
  };

  return (
    <EditorMenu
      label={t('design.mainMenu')}
      testId="fig-main-menu"
      items={[
        {
          label: t('design.actions'),
          shortcut: IS_MAC ? '⌘P' : 'Ctrl+P',
          onSelect: () => props.onRun('open-actions'),
        },
        'divider',
        {
          label: t('design.file'),
          testId: 'fig-main-file',
          items: [
            menuAction('place-image', t('design.placeImage')),
            'divider',
            {
              label: t('design.exportFramesToPdf'),
              onSelect: () => props.onExportFramesPdf(),
              testId: 'fig-menu-export-frames-pdf',
            },
            {
              ...menuAction('export', t('design.exportSelection')),
              testId: 'fig-menu-export-selection',
            },
          ],
        },
        {
          label: t('design.edit'),
          testId: 'fig-main-edit',
          items: [
            menuAction('undo'),
            menuAction('redo'),
            'divider',
            menuAction('copy'),
            menuAction('cut'),
            {
              ...menuAction('paste', t('design.paste')),
              shortcut: IS_MAC ? '⌘V' : 'Ctrl+V',
            },
            menuAction('paste-replace'),
            'divider',
            menuAction('duplicate'),
            menuAction('delete'),
            'divider',
            menuAction('select-all'),
            menuAction('find'),
          ],
        },
        {
          label: t('design.view'),
          testId: 'fig-main-view',
          items: [
            ...props.zoomItems,
            'divider',
            menuAction('toggle-layers'),
            menuAction('toggle-assets'),
            menuAction('toggle-design'),
          ],
        },
        {
          label: t('design.object'),
          testId: 'fig-main-object',
          items: [
            menuAction('group', t('design.groupSelection')),
            menuAction('ungroup'),
            menuAction('frame-selection'),
            'divider',
            menuAction('add-auto-layout'),
            menuAction('remove-auto-layout'),
            'divider',
            menuAction('create-component'),
            menuAction('detach-instance'),
            'divider',
            menuAction('toggle-visible', t('design.showHideSelection')),
            menuAction('toggle-locked', t('design.lockUnlockSelection')),
            menuAction('rename'),
          ],
        },
        {
          label: t('design.arrange'),
          testId: 'fig-main-arrange',
          items: [
            menuAction('bring-to-front'),
            menuAction('bring-forward'),
            menuAction('send-backward'),
            menuAction('send-to-back'),
            'divider',
            menuAction('align-left'),
            menuAction('align-center'),
            menuAction('align-right'),
            menuAction('align-top'),
            menuAction('align-middle'),
            menuAction('align-bottom'),
            'divider',
            menuAction('distribute-horizontal'),
            menuAction('distribute-vertical'),
            'divider',
            menuAction('flip-horizontal'),
            menuAction('flip-vertical'),
          ],
        },
        'divider',
        menuAction('show-shortcuts'),
      ]}
    >
      <List class="size-4" />
    </EditorMenu>
  );
}
