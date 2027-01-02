/** Figma's compact, grouped drawing tools in a single floating strip. */
import { t } from '@app/lib/i18n';
import ArrowUpRight from '@icon/system/regular/arrow-up-right.svg';
import CaretDown from '@icon/system/regular/caret-down.svg';
import Circle from '@icon/system/regular/circle.svg';
import Code from '@icon/system/regular/code.svg';
import Hand from '@icon/system/regular/hand.svg';
import Hash from '@icon/system/regular/hash.svg';
import LineSegment from '@icon/system/regular/line-segment.svg';
import NavigationArrow from '@icon/system/regular/navigation-arrow.svg';
import PenNib from '@icon/system/regular/pen-nib.svg';
import PencilSimple from '@icon/system/regular/pencil-simple.svg';
import Shapes from '@icon/system/regular/shapes.svg';
import Square from '@icon/system/regular/square.svg';
import TextT from '@icon/system/regular/text-t.svg';
import { createMemo, For, type JSX, Show } from 'solid-js';
import type { Tool } from '../primitives/create-fig-viewer';
import { EditorMenu } from './editor-menu';

export type { EditorMenuItem as ZoomMenuItem } from './editor-menu';

interface ToolButton {
  tool: Tool;
  label: string;
  key: string;
  icon: (props: { class?: string }) => JSX.Element;
}

const GROUPS: { label: string; edit?: boolean; tools: ToolButton[] }[] = [
  {
    get label() {
      return t('design.moveTools');
    },
    tools: [
      {
        tool: 'move',
        get label() {
          return t('design.move');
        },
        key: 'V',
        icon: NavigationArrow,
      },
      {
        tool: 'hand',
        get label() {
          return t('design.handTool');
        },
        key: 'H',
        icon: Hand,
      },
    ],
  },
  {
    get label() {
      return t('design.frameTools');
    },
    edit: true,
    tools: [
      {
        tool: 'frame',
        get label() {
          return t('design.frame');
        },
        key: 'F',
        icon: Hash,
      },
    ],
  },
  {
    get label() {
      return t('design.shapeTools');
    },
    edit: true,
    tools: [
      {
        tool: 'rectangle',
        get label() {
          return t('design.rectangle');
        },
        key: 'R',
        icon: Square,
      },
      {
        tool: 'line',
        get label() {
          return t('design.line');
        },
        key: 'L',
        icon: LineSegment,
      },
      {
        tool: 'arrow',
        get label() {
          return t('design.arrow');
        },
        key: '⇧L',
        icon: ArrowUpRight,
      },
      {
        tool: 'ellipse',
        get label() {
          return t('design.ellipse');
        },
        key: 'O',
        icon: Circle,
      },
    ],
  },
  {
    get label() {
      return t('design.drawingTools');
    },
    edit: true,
    tools: [
      {
        tool: 'pen',
        get label() {
          return t('design.pen');
        },
        key: 'P',
        icon: PenNib,
      },
      {
        tool: 'pencil',
        get label() {
          return t('design.pencil');
        },
        key: '⇧P',
        icon: PencilSimple,
      },
    ],
  },
  {
    get label() {
      return t('design.textTools');
    },
    edit: true,
    tools: [
      {
        tool: 'text',
        get label() {
          return t('design.text');
        },
        key: 'T',
        icon: TextT,
      },
    ],
  },
];

function ToolGroup(props: {
  label: string;
  tools: ToolButton[];
  tool: Tool | undefined;
  onTool: (tool: Tool) => void;
}) {
  // Retain the last tool used in each group, including shortcut selections.
  const current = createMemo<ToolButton>(
    (previous) =>
      props.tools.find((t) => t.tool === props.tool) ??
      previous ??
      props.tools[0]
  );
  return (
    <div class="flex shrink-0 items-center gap-px">
      <button
        type="button"
        aria-label={`${current().label} (${current().key})`}
        title={`${current().label} · ${current().key}`}
        aria-pressed={props.tool === current().tool}
        data-testid={`fig-tool-${current().tool}`}
        class="flex size-8 items-center justify-center rounded-lg text-ink-muted outline-none hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent aria-pressed:bg-accent aria-pressed:text-accent-contrast"
        onClick={() => props.onTool(current().tool)}
      >
        {current().icon({ class: 'size-4' })}
      </button>
      <Show when={props.tools.length > 1}>
        <EditorMenu
          label={props.label}
          testId={`fig-tool-menu-${props.tools[0].tool}`}
          above
          items={props.tools.map((t) => ({
            label: t.label,
            shortcut: t.key,
            icon: t.icon({ class: 'size-4' }),
            checked: props.tool === t.tool,
            testId: `fig-choose-${t.tool}`,
            onSelect: () => props.onTool(t.tool),
          }))}
        >
          <CaretDown class="size-2.5" />
        </EditorMenu>
      </Show>
    </div>
  );
}

export function ViewerToolbar(props: {
  tool: Tool | undefined;
  onTool: (tool: Tool) => void;
  editable?: boolean;
  onActions: () => void;
  devMode: boolean;
  onDevMode: () => void;
  review?: JSX.Element;
}) {
  return (
    <div
      class="menu-surface -translate-x-1/2 absolute bottom-4 left-1/2 z-10 flex w-max max-w-[calc(100%-1rem)] items-center gap-1 rounded-2xl p-2"
      data-testid="fig-toolbar"
      aria-label={t('design.drawingTools')}
      role="toolbar"
      onPointerDown={(e) => e.stopPropagation()}
    >
      <For each={GROUPS.filter((g) => props.editable || !g.edit)}>
        {(group) => (
          <ToolGroup {...group} tool={props.tool} onTool={props.onTool} />
        )}
      </For>
      {props.review}
      <button
        type="button"
        class="flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-muted hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent"
        aria-label={t('design.actions2')}
        title={t('design.actionsCmdCtrl')}
        data-testid="fig-actions-button"
        onClick={props.onActions}
      >
        <Shapes class="size-4" />
      </button>
      <div aria-hidden="true" class="mx-1 h-5 w-px shrink-0 bg-edge-muted" />
      <button
        type="button"
        aria-label={t('design.devMode')}
        aria-pressed={props.devMode}
        title={t('design.devMode')}
        data-testid="fig-panel-tab-code"
        class="flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-inset px-2 text-ink-muted hover:bg-hover focus-visible:ring-2 focus-visible:ring-accent aria-pressed:bg-success aria-pressed:text-accent-contrast"
        onClick={props.onDevMode}
      >
        <Code class="size-4" />
      </button>
    </div>
  );
}
