import { t } from '@app/lib/i18n';
import { createHotkeyGroup, registerHotkey } from '@core/hotkey/hotkeys';
import { TOKENS } from '@core/hotkey/tokens';
import type { HotkeyRegistrationOptions } from '@core/hotkey/types';
import { fireAndForget } from '@core/util/fireAndForget';
import { nudgeCommand, selectAllCommand } from '@macro-inc/graphics';
import { onCleanup } from 'solid-js';
import type { CanvasClipboard } from './clipboard';
import type { CanvasState } from './primitives/create-canvas-state';

export function registerCanvasNextHotkeys(
  scopeId: string,
  state: CanvasState,
  clipboard: CanvasClipboard,
  canEdit: () => boolean = () => true,
  onInsert?: () => void
) {
  const group = createHotkeyGroup(),
    editor = state.editor;
  const register = (
    hotkey: HotkeyRegistrationOptions['hotkey'],
    description: string,
    action: () => void,
    token?: HotkeyRegistrationOptions['hotkeyToken'],
    proxiedHotkey = false
  ) => {
    group.add(
      registerHotkey({
        scopeId,
        hotkey,
        hotkeyToken: token,
        description,
        proxiedHotkey,
        keyDownHandler: () => {
          if (!canEdit() || state.text.draft() || state.embeds.active())
            return false;
          action();
          return true;
        },
      })
    );
  };
  register(
    'v',
    t('canvas.selectionTool'),
    () => state.chooseTool('select'),
    TOKENS.canvas.selectTool
  );
  register(
    'r',
    t('canvas.rectangleTool'),
    () => state.chooseTool('rectangle'),
    TOKENS.canvas.shapeTool
  );
  register('a', t('canvas.arrowTool'), () => state.chooseTool('arrow'));
  register('l', t('canvas.lineTool'), () => state.chooseTool('line'));
  register('e', t('canvas.eraserTool'), () => state.chooseTool('eraser'));
  register('t', t('canvas.textTool'), () => state.chooseTool('text'));
  if (onInsert) register('i', t('canvas.insert'), onInsert);
  register('enter', t('canvas.editSelectedText'), () => {
    const id = editor.getSession().selectedId;
    if (id) state.text.edit(id);
  });
  register('o', t('canvas.ellipseTool'), () => state.chooseTool('ellipse'));
  register(
    'p',
    t('canvas.pencilTool'),
    () => state.chooseTool('pencil'),
    TOKENS.canvas.pencilTool
  );
  register(
    'h',
    t('canvas.handTool'),
    () => state.chooseTool('pan'),
    TOKENS.canvas.handTool
  );
  register(
    'cmd+a',
    t('canvas.selectAll'),
    () => {
      state.chooseTool('select');
      editor.execute(selectAllCommand, undefined);
    },
    TOKENS.canvas.selectAll
  );
  register('cmd+d', t('canvas.duplicateSelection'), state.duplicate);
  register(
    'cmd+c',
    t('canvas.copySelection'),
    () => {
      fireAndForget(clipboard.copy(), 'canvas-clipboard');
    },
    TOKENS.canvas.copy,
    true
  );
  register(
    'cmd+x',
    t('canvas.cutSelection'),
    () => {
      fireAndForget(clipboard.cut(), 'canvas-clipboard');
    },
    TOKENS.canvas.cut,
    true
  );
  register(
    'cmd+v',
    t('canvas.pasteShapes'),
    () => {
      fireAndForget(clipboard.paste(), 'canvas-clipboard');
    },
    TOKENS.canvas.paste,
    true
  );
  register('cmd+z', t('canvas.undo'), editor.undo, TOKENS.canvas.undo);
  register(
    'shift+cmd+v',
    t('canvas.pasteInPlace'),
    () => {
      fireAndForget(clipboard.paste(true), 'canvas-clipboard');
    },
    undefined,
    true
  );
  register(
    ['shift+cmd+z', 'cmd+y'],
    t('canvas.redo'),
    editor.redo,
    TOKENS.canvas.redo
  );
  register(
    ['delete', 'backspace'],
    t('canvas.deleteSelection'),
    editor.deleteSelection,
    TOKENS.canvas.delete
  );
  register(
    'cmd+g',
    t('canvas.groupSelection'),
    state.group,
    TOKENS.canvas.group
  );
  register(
    'shift+cmd+g',
    t('canvas.ungroupSelection'),
    state.ungroup,
    TOKENS.canvas.ungroup
  );
  register(
    ']',
    t('canvas.bringToFront'),
    () => editor.reorderSelection('front'),
    TOKENS.canvas.bringToFront
  );
  register(
    '[',
    t('canvas.sendToBack'),
    () => editor.reorderSelection('back'),
    TOKENS.canvas.sendToBack
  );
  register(
    'opt+]',
    t('canvas.bringForward'),
    () => editor.reorderSelection('forward'),
    TOKENS.canvas.bringForward
  );
  register(
    'opt+[',
    t('canvas.sendBackward'),
    () => editor.reorderSelection('backward'),
    TOKENS.canvas.sendBackward
  );
  for (const [key, x, y, name] of [
    ['arrowleft', -1, 0, 'nudgeLeft'],
    ['arrowright', 1, 0, 'nudgeRight'],
    ['arrowup', 0, -1, 'nudgeUp'],
    ['arrowdown', 0, 1, 'nudgeDown'],
  ] as const) {
    register(key, t(`canvas.${name}`), () =>
      editor.execute(nudgeCommand, {
        x: x * (editor.getSnapUnit() ?? 1),
        y: y * (editor.getSnapUnit() ?? 1),
      })
    );
    register(`shift+${key}`, t(`canvas.${name}By10`), () =>
      editor.execute(nudgeCommand, {
        x: x * 10 * (editor.getSnapUnit() ?? 1),
        y: y * 10 * (editor.getSnapUnit() ?? 1),
      })
    );
  }
  register(
    'escape',
    t('canvas.clearSelectionCancel'),
    () => {
      state.chooseTool('select');
      editor.select();
    },
    TOKENS.canvas.cancel
  );
  // Surface also handles Escape and space-pan to release pointer capture.
  onCleanup(() => group.dispose());
}

export function registerCanvasZoomHotkeys(
  scopeId: string,
  state: CanvasState,
  zoom: (factor: number) => void,
  fit: () => void
) {
  const group = createHotkeyGroup();
  for (const [hotkey, description, factor, token] of [
    ['cmd+=', t('canvas.zoomIn'), 1.2, TOKENS.canvas.zoomIn],
    ['cmd+-', t('canvas.zoomOut'), 1 / 1.2, TOKENS.canvas.zoomOut],
  ] as const) {
    group.add(
      registerHotkey({
        scopeId,
        hotkey,
        description,
        hotkeyToken: token,
        keyDownHandler: () => {
          if (state.text.draft() || state.embeds.active()) return false;
          zoom(factor);
          return true;
        },
      })
    );
  }
  group.add(
    registerHotkey({
      scopeId,
      hotkey: '.',
      description: t('canvas.zoomToFit'),
      hotkeyToken: TOKENS.canvas.zoomFit,
      keyDownHandler: () => {
        if (state.text.draft() || state.embeds.active()) return false;
        fit();
        return true;
      },
    })
  );
  onCleanup(() => group.dispose());
}
