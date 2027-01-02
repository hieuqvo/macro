import { t } from '@app/lib/i18n';

/** Illustrator's tools, as the toolbar lists them. */

export type Tool =
  | 'select'
  | 'direct'
  | 'pen'
  | 'rectangle'
  | 'ellipse'
  | 'polygon'
  | 'star'
  | 'line'
  | 'type'
  | 'eyedropper'
  | 'artboard'
  | 'hand'
  | 'zoom';

/** Tools that draw a shape by dragging out its box. */
export type ShapeTool = 'rectangle' | 'ellipse' | 'polygon' | 'star' | 'line';

export interface ToolInfo {
  tool: Tool;
  label: string;
  /** The key that picks it, as shown (none for some, as in Illustrator). */
  key?: string;
  /** Only offered when the document is editable. */
  edit: boolean;
}

export const TOOLS: readonly ToolInfo[] = [
  {
    tool: 'select',
    get label() {
      return t('design.selection');
    },
    key: 'V',
    edit: false,
  },
  {
    tool: 'direct',
    get label() {
      return t('design.directSelection');
    },
    key: 'A',
    edit: false,
  },
  {
    tool: 'pen',
    get label() {
      return t('design.pen');
    },
    key: 'P',
    edit: true,
  },
  {
    tool: 'type',
    get label() {
      return t('design.typeTool');
    },
    key: 'T',
    edit: true,
  },
  {
    tool: 'line',
    get label() {
      return t('design.lineSegment');
    },
    key: '\\',
    edit: true,
  },
  {
    tool: 'rectangle',
    get label() {
      return t('design.rectangle');
    },
    key: 'M',
    edit: true,
  },
  {
    tool: 'ellipse',
    get label() {
      return t('design.ellipse');
    },
    key: 'L',
    edit: true,
  },
  {
    tool: 'polygon',
    get label() {
      return t('design.polygon');
    },
    edit: true,
  },
  {
    tool: 'star',
    get label() {
      return t('design.star');
    },
    edit: true,
  },
  {
    tool: 'eyedropper',
    get label() {
      return t('design.eyedropper');
    },
    key: 'I',
    edit: true,
  },
  {
    tool: 'artboard',
    get label() {
      return t('design.artboard');
    },
    key: '⇧O',
    edit: true,
  },
  {
    tool: 'hand',
    get label() {
      return t('design.hand');
    },
    key: 'H',
    edit: false,
  },
  {
    tool: 'zoom',
    get label() {
      return t('design.zoom');
    },
    key: 'Z',
    edit: false,
  },
];

export function isShapeTool(tool: Tool): tool is ShapeTool {
  return (
    tool === 'rectangle' ||
    tool === 'ellipse' ||
    tool === 'polygon' ||
    tool === 'star' ||
    tool === 'line'
  );
}

/** Sides of a new polygon and points of a new star, as Illustrator starts. */
export const POLYGON_SIDES = 6;
export const STAR_POINTS = 5;
/** A new star's inner radius, as a fraction of its outer radius. */
export const STAR_INNER = 0.5;
