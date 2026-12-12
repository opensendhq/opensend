import { DASHBOARD_DESIGN_NEW_HREF, DASHBOARD_DESIGN_NEW_IMAGE } from '@/constants/dashboard-design'
import type {
  DashboardDesignDropPositions,
  DashboardDesignKindDetail,
  DashboardDesignPaletteGroup,
  DashboardDesignPiece,
  DashboardDesignRailTabs,
} from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignRailTab } from '@/types/types/dashboard-design-panels'
import {
  Article,
  ArrowsOutLineVertical,
  BracketsAngle,
  Cards,
  Code,
  CodeBlock,
  Columns,
  CursorClick,
  Image,
  ImageSquare,
  Info,
  Link as LinkIcon,
  MarkdownLogo,
  Minus,
  Quotes,
  Rows,
  SplitHorizontal,
  Square,
  SquareSplitHorizontal,
  SquaresFour,
  Stack,
  TextH,
  TextT,
  Textbox,
} from '@phosphor-icons/react'
import {
  DASHBOARD_UNSUBSCRIBE_LABEL,
  DASHBOARD_UNSUBSCRIBE_SLOT,
} from '@repo/api/constants/dashboard-broadcasts'
import {
  DASHBOARD_DESIGN_HEADINGS,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_VALIGNS,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_DESIGN_KIND_DETAILS: Record<DashboardDesignKind, DashboardDesignKindDetail> =
  {
    [DASHBOARD_DESIGN_KINDS.SECTION]: {
      label: () => m['dashboard.designPanels.designKindDetails.section.label'](),
      icon: Square,
    },
    [DASHBOARD_DESIGN_KINDS.ROW]: {
      label: () => m['dashboard.designPanels.designKindDetails.row.label'](),
      icon: Rows,
    },
    [DASHBOARD_DESIGN_KINDS.COLUMN]: {
      label: () => m['dashboard.designPanels.designKindDetails.column.label'](),
      icon: Columns,
    },
    [DASHBOARD_DESIGN_KINDS.CONTAINER]: {
      label: () => m['dashboard.designPanels.designKindDetails.container.label'](),
      icon: Cards,
    },
    [DASHBOARD_DESIGN_KINDS.TEXT]: {
      label: () => m['dashboard.designPanels.designKindDetails.text.label'](),
      icon: TextT,
    },
    [DASHBOARD_DESIGN_KINDS.HEADING]: {
      label: () => m['dashboard.designPanels.designKindDetails.heading.label'](),
      icon: TextH,
    },
    [DASHBOARD_DESIGN_KINDS.BUTTON]: {
      label: () => m['dashboard.designPanels.designKindDetails.button.label'](),
      icon: CursorClick,
    },
    [DASHBOARD_DESIGN_KINDS.LINK]: {
      label: () => m['dashboard.designPanels.designKindDetails.link.label'](),
      icon: LinkIcon,
    },
    [DASHBOARD_DESIGN_KINDS.IMG]: {
      label: () => m['dashboard.designPanels.designKindDetails.img.label'](),
      icon: Image,
    },
    [DASHBOARD_DESIGN_KINDS.HR]: {
      label: () => m['dashboard.designPanels.designKindDetails.hr.label'](),
      icon: Minus,
    },
    [DASHBOARD_DESIGN_KINDS.MARKDOWN]: {
      label: () => m['dashboard.designPanels.designKindDetails.markdown.label'](),
      icon: MarkdownLogo,
    },
    [DASHBOARD_DESIGN_KINDS.CODE_BLOCK]: {
      label: () => m['dashboard.designPanels.designKindDetails.codeBlock.label'](),
      icon: CodeBlock,
    },
    [DASHBOARD_DESIGN_KINDS.CODE_INLINE]: {
      label: () => m['dashboard.designPanels.designKindDetails.codeInline.label'](),
      icon: Code,
    },
    [DASHBOARD_DESIGN_KINDS.HTML]: {
      label: () => m['dashboard.designPanels.designKindDetails.html.label'](),
      icon: BracketsAngle,
    },
  }

export const DASHBOARD_DESIGN_RAIL_TABS: DashboardDesignRailTabs = {
  BLOCKS: 'blocks',
  LAYERS: 'layers',
}

export const DASHBOARD_DESIGN_RAIL_TAB: DashboardDesignRailTab = DASHBOARD_DESIGN_RAIL_TABS.BLOCKS

export const DASHBOARD_DESIGN_RAIL_TAB_ITEMS = (): PageTabItem<DashboardDesignRailTab>[] => [
  {
    value: DASHBOARD_DESIGN_RAIL_TABS.BLOCKS,
    label: m['dashboard.designPanels.designRailTabItems.blocks.label'](),
    icon: SquaresFour,
  },
  {
    value: DASHBOARD_DESIGN_RAIL_TABS.LAYERS,
    label: m['dashboard.designPanels.designRailTabItems.layers.label'](),
    icon: Stack,
  },
]

export const DASHBOARD_DESIGN_RAIL_LABEL = (): string =>
  m['dashboard.designPanels.designRailLabel']()

export const DASHBOARD_DESIGN_RAIL_ROOT_CLASS: string = 'flex h-full min-h-0 min-w-0 flex-col'

export const DASHBOARD_DESIGN_RAIL_TABS_CLASS: string = 'flex min-h-0 flex-1 flex-col'

export const DASHBOARD_DESIGN_RAIL_LIST_CLASS: string = 'shrink-0 px-3'

export const DASHBOARD_DESIGN_RAIL_PANEL_CLASS: string = 'mt-0 min-h-0 flex-1'

export const DASHBOARD_DESIGN_RAIL_SCROLL_CLASS: string = 'h-full'

export const DASHBOARD_DESIGN_PALETTE_HINT = (): string =>
  m['dashboard.designPanels.designPaletteHint']()

export const DASHBOARD_DESIGN_PIECE_ID: string = 'piece'

export const DASHBOARD_DESIGN_PIECE_MUTED: string = '#6b7280'

export const DASHBOARD_DESIGN_PIECE_INK: string = '#111111'

export const DASHBOARD_DESIGN_PIECE_PAPER: string = '#ffffff'

export const DASHBOARD_DESIGN_COLUMN_PIECES = (): DashboardDesignPiece[] => [
  {
    id: 'two-columns',
    label: m['dashboard.designPanels.designColumnPieces.twoColumns.label'](),
    icon: SquareSplitHorizontal,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: DASHBOARD_DESIGN_PIECE_ID,
      stack: true,
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '50%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { paddingRight: '12px' },
          children: [
            { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: DASHBOARD_DESIGN_PIECE_ID, text: m['dashboard.designPanels.designColumnPieces.twoColumns.block.children.0.children.designPieceId.text']() },
          ],
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '50%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { paddingLeft: '12px' },
          children: [
            { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: DASHBOARD_DESIGN_PIECE_ID, text: m['dashboard.designPanels.designColumnPieces.twoColumns.block.children.1.children.designPieceId.text']() },
          ],
        },
      ],
    },
  },
  {
    id: 'three-columns',
    label: m['dashboard.designPanels.designColumnPieces.threeColumns.label'](),
    icon: Columns,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: DASHBOARD_DESIGN_PIECE_ID,
      stack: true,
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '33.33%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { paddingRight: '8px' },
          children: [
            { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: DASHBOARD_DESIGN_PIECE_ID, text: m['dashboard.designPanels.designColumnPieces.threeColumns.block.children.0.children.designPieceId.text']() },
          ],
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '33.33%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { padding: '0 8px' },
          children: [
            { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: DASHBOARD_DESIGN_PIECE_ID, text: m['dashboard.designPanels.designColumnPieces.threeColumns.block.children.1.children.designPieceId.text']() },
          ],
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '33.33%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { paddingLeft: '8px' },
          children: [
            { kind: DASHBOARD_DESIGN_KINDS.TEXT, id: DASHBOARD_DESIGN_PIECE_ID, text: m['dashboard.designPanels.designColumnPieces.threeColumns.block.children.2.children.designPieceId.text']() },
          ],
        },
      ],
    },
  },
]

export const DASHBOARD_DESIGN_PIECE_LINE: string = '#e4e4e7'

export const DASHBOARD_DESIGN_PIECE_WASH: string = '#f4f4f5'

export const DASHBOARD_DESIGN_SPACER_PIECE = (): DashboardDesignPiece => ({
  id: 'spacer',
  label: m['dashboard.designPanels.designSpacerPiece.label'](),
  icon: ArrowsOutLineVertical,
  block: {
    kind: DASHBOARD_DESIGN_KINDS.SECTION,
    id: DASHBOARD_DESIGN_PIECE_ID,
    style: { height: '32px' },
    children: [],
  },
})

export const DASHBOARD_DESIGN_READY_PIECES = (): DashboardDesignPiece[] => [
  {
    id: 'hero',
    label: m['dashboard.designPanels.designReadyPieces.hero.label'](),
    icon: Article,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.SECTION,
      id: DASHBOARD_DESIGN_PIECE_ID,
      style: { padding: '32px 24px', textAlign: 'center' },
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.HEADING,
          id: DASHBOARD_DESIGN_PIECE_ID,
          as: DASHBOARD_DESIGN_HEADINGS.H1,
          text: m['dashboard.designPanels.designReadyPieces.hero.block.children.0.text'](),
          style: { fontSize: '28px', lineHeight: '36px', margin: '0 0 12px' },
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.TEXT,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: m['dashboard.designPanels.designReadyPieces.hero.block.children.1.text'](),
          style: { fontSize: '16px', lineHeight: '24px', margin: '0 0 20px' },
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.BUTTON,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: m['dashboard.designPanels.designReadyPieces.hero.block.children.2.text'](),
          href: DASHBOARD_DESIGN_NEW_HREF,
          style: {
            backgroundColor: DASHBOARD_DESIGN_PIECE_INK,
            color: DASHBOARD_DESIGN_PIECE_PAPER,
            padding: '12px 20px',
            borderRadius: '6px',
            fontSize: '14px',
          },
        },
      ],
    },
  },
  {
    id: 'image-text',
    label: m['dashboard.designPanels.designReadyPieces.imageText.label'](),
    icon: ImageSquare,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: DASHBOARD_DESIGN_PIECE_ID,
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '40%',
          valign: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
          children: [
            {
              kind: DASHBOARD_DESIGN_KINDS.IMG,
              id: DASHBOARD_DESIGN_PIECE_ID,
              src: DASHBOARD_DESIGN_NEW_IMAGE,
              alt: m[
                'dashboard.designPanels.designReadyPieces.imageText.block.children.0.children.designPieceId.alt'
              ](),
              width: '100%',
            },
          ],
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '60%',
          valign: DASHBOARD_DESIGN_VALIGNS.MIDDLE,
          style: { paddingLeft: '16px' },
          children: [
            {
              kind: DASHBOARD_DESIGN_KINDS.HEADING,
              id: DASHBOARD_DESIGN_PIECE_ID,
              as: DASHBOARD_DESIGN_HEADINGS.H2,
              text: m[
                'dashboard.designPanels.designReadyPieces.imageText.block.children.1.children.0.text'
              ](),
              style: { fontSize: '20px', lineHeight: '28px', margin: '0 0 8px' },
            },
            {
              kind: DASHBOARD_DESIGN_KINDS.TEXT,
              id: DASHBOARD_DESIGN_PIECE_ID,
              text: m[
                'dashboard.designPanels.designReadyPieces.imageText.block.children.1.children.1.text'
              ](),
              style: { margin: '0' },
            },
          ],
        },
      ],
    },
  },
  {
    id: 'quote',
    label: m['dashboard.designPanels.designReadyPieces.quote.label'](),
    icon: Quotes,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.SECTION,
      id: DASHBOARD_DESIGN_PIECE_ID,
      style: {
        borderLeft: `3px solid ${DASHBOARD_DESIGN_PIECE_INK}`,
        padding: '4px 0 4px 16px',
        margin: '16px 0',
      },
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.TEXT,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: m['dashboard.designPanels.designReadyPieces.quote.block.children.0.text'](),
          style: { fontSize: '18px', lineHeight: '28px', fontStyle: 'italic', margin: '0 0 8px' },
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.TEXT,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: m['dashboard.designPanels.designReadyPieces.quote.block.children.1.text'](),
          style: {
            fontSize: '13px',
            lineHeight: '20px',
            color: DASHBOARD_DESIGN_PIECE_MUTED,
            margin: '0',
          },
        },
      ],
    },
  },
  {
    id: 'callout',
    label: m['dashboard.designPanels.designReadyPieces.callout.label'](),
    icon: Info,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.SECTION,
      id: DASHBOARD_DESIGN_PIECE_ID,
      style: {
        backgroundColor: DASHBOARD_DESIGN_PIECE_WASH,
        border: `1px solid ${DASHBOARD_DESIGN_PIECE_LINE}`,
        borderRadius: '8px',
        padding: '16px',
        margin: '16px 0',
      },
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.HEADING,
          id: DASHBOARD_DESIGN_PIECE_ID,
          as: DASHBOARD_DESIGN_HEADINGS.H3,
          text: m['dashboard.designPanels.designReadyPieces.callout.block.children.0.text'](),
          style: { fontSize: '15px', lineHeight: '22px', margin: '0 0 4px' },
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.TEXT,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: m['dashboard.designPanels.designReadyPieces.callout.block.children.1.text'](),
          style: { fontSize: '14px', lineHeight: '22px', margin: '0' },
        },
      ],
    },
  },
  {
    id: 'button-row',
    label: m['dashboard.designPanels.designReadyPieces.buttonRow.label'](),
    icon: SplitHorizontal,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.ROW,
      id: DASHBOARD_DESIGN_PIECE_ID,
      stack: true,
      style: { margin: '16px 0 8px' },
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '50%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { padding: '0 6px 8px 0', textAlign: 'right' },
          children: [
            {
              kind: DASHBOARD_DESIGN_KINDS.BUTTON,
              id: DASHBOARD_DESIGN_PIECE_ID,
              text: m[
                'dashboard.designPanels.designReadyPieces.buttonRow.block.children.0.children.designPieceId.text'
              ](),
              href: DASHBOARD_DESIGN_NEW_HREF,
              style: {
                backgroundColor: DASHBOARD_DESIGN_PIECE_INK,
                color: DASHBOARD_DESIGN_PIECE_PAPER,
                border: `1px solid ${DASHBOARD_DESIGN_PIECE_INK}`,
                padding: '12px 20px',
                borderRadius: '6px',
                fontSize: '14px',
              },
            },
          ],
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.COLUMN,
          id: DASHBOARD_DESIGN_PIECE_ID,
          width: '50%',
          valign: DASHBOARD_DESIGN_VALIGNS.TOP,
          style: { padding: '0 0 8px 6px', textAlign: 'left' },
          children: [
            {
              kind: DASHBOARD_DESIGN_KINDS.BUTTON,
              id: DASHBOARD_DESIGN_PIECE_ID,
              text: m[
                'dashboard.designPanels.designReadyPieces.buttonRow.block.children.1.children.designPieceId.text'
              ](),
              href: DASHBOARD_DESIGN_NEW_HREF,
              style: {
                backgroundColor: DASHBOARD_DESIGN_PIECE_PAPER,
                color: DASHBOARD_DESIGN_PIECE_INK,
                border: `1px solid ${DASHBOARD_DESIGN_PIECE_INK}`,
                padding: '12px 20px',
                borderRadius: '6px',
                fontSize: '14px',
              },
            },
          ],
        },
      ],
    },
  },
  {
    id: 'footer',
    label: m['dashboard.designPanels.designReadyPieces.footer.label'](),
    icon: Textbox,
    block: {
      kind: DASHBOARD_DESIGN_KINDS.SECTION,
      id: DASHBOARD_DESIGN_PIECE_ID,
      style: { padding: '24px', textAlign: 'center' },
      children: [
        {
          kind: DASHBOARD_DESIGN_KINDS.TEXT,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: m['dashboard.designPanels.designReadyPieces.footer.block.children.0.text'](),
          style: {
            fontSize: '12px',
            lineHeight: '18px',
            color: DASHBOARD_DESIGN_PIECE_MUTED,
            margin: '0 0 4px',
          },
        },
        {
          kind: DASHBOARD_DESIGN_KINDS.LINK,
          id: DASHBOARD_DESIGN_PIECE_ID,
          text: DASHBOARD_UNSUBSCRIBE_LABEL,
          href: DASHBOARD_UNSUBSCRIBE_SLOT,
          style: { fontSize: '12px', color: DASHBOARD_DESIGN_PIECE_MUTED },
        },
      ],
    },
  },
]

export const DASHBOARD_DESIGN_PALETTE = (): DashboardDesignPaletteGroup[] => [
  {
    id: 'layout',
    label: () => m['dashboard.designPanels.designPalette.layout.label'](),
    kinds: [DASHBOARD_DESIGN_KINDS.SECTION, DASHBOARD_DESIGN_KINDS.CONTAINER],
    pieces: [...DASHBOARD_DESIGN_COLUMN_PIECES(), DASHBOARD_DESIGN_SPACER_PIECE()],
  },
  {
    id: 'content',
    label: () => m['dashboard.designPanels.designPalette.content.label'](),
    kinds: [
      DASHBOARD_DESIGN_KINDS.HEADING,
      DASHBOARD_DESIGN_KINDS.TEXT,
      DASHBOARD_DESIGN_KINDS.BUTTON,
      DASHBOARD_DESIGN_KINDS.IMG,
      DASHBOARD_DESIGN_KINDS.LINK,
      DASHBOARD_DESIGN_KINDS.HR,
    ],
    pieces: [],
  },
  {
    id: 'more',
    label: () => m['dashboard.designPanels.designPalette.more.label'](),
    kinds: [
      DASHBOARD_DESIGN_KINDS.MARKDOWN,
      DASHBOARD_DESIGN_KINDS.CODE_BLOCK,
      DASHBOARD_DESIGN_KINDS.CODE_INLINE,
      DASHBOARD_DESIGN_KINDS.HTML,
    ],
    pieces: [],
  },
  {
    id: 'pieces',
    label: () => m['dashboard.designPanels.designPalette.pieces.label'](),
    kinds: [],
    pieces: DASHBOARD_DESIGN_READY_PIECES(),
  },
]

export const DASHBOARD_DESIGN_DROP_POSITIONS: DashboardDesignDropPositions = {
  BEFORE: 'before',
  AFTER: 'after',
  INSIDE: 'inside',
}

export const DASHBOARD_DESIGN_LAYER_PREVIEW_LIMIT: number = 40

export const DASHBOARD_DESIGN_LAYER_WHITESPACE: RegExp = /\s+/g

export const DASHBOARD_DESIGN_LAYER_EDGE_RATIO: number = 0.3

export const DASHBOARD_DESIGN_LAYER_HALF: number = 0.5

export const DASHBOARD_DESIGN_LAYER_SELECTOR: string = '[data-design-layer]'

export const DASHBOARD_DESIGN_LAYER_TREE_CLASS: string =
  'relative flex min-h-full flex-col px-1.5 py-2'

export const DASHBOARD_DESIGN_LAYER_ROW_CLASS: string =
  'group/row relative flex w-full items-stretch rounded-lg pe-1 transition-hover'

export const DASHBOARD_DESIGN_LAYER_ROW_IDLE_CLASS: string = 'hover:bg-[var(--glass-fill)]'

export const DASHBOARD_DESIGN_LAYER_ROW_ON_CLASS: string = 'bg-[var(--glass-fill)] text-foreground'

export const DASHBOARD_DESIGN_LAYER_BUTTON_CLASS: string =
  'focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-1.5 rounded-md py-1.5 pe-1 text-left text-caption leading-4 outline-none focus-visible:ring-2'

export const DASHBOARD_DESIGN_LAYER_GUIDE_CLASS: string =
  'border-border/60 ms-1 w-1.5 shrink-0 border-s'

export const DASHBOARD_DESIGN_LAYER_TOOLS_CLASS: string =
  'hidden shrink-0 items-center group-focus-within/row:flex group-hover/row:flex has-[[data-state=open]]:flex any-pointer-coarse:flex'

export const DASHBOARD_DESIGN_LAYER_CARET_CLASS: string = 'size-5 shrink-0 self-center [&_svg]:size-3'

export const DASHBOARD_DESIGN_LAYER_CARET_SPACER_CLASS: string = 'size-5 shrink-0'

export const DASHBOARD_DESIGN_LAYER_HANDLE_CLASS: string =
  'size-5 shrink-0 cursor-grab self-center active:cursor-grabbing [&_svg]:size-3'

export const DASHBOARD_DESIGN_LAYER_TAIL_CLASS: string = 'relative min-h-8 flex-1'

export const DASHBOARD_DESIGN_LAYER_MENU_ITEM_CLASS: string = 'text-support [&_svg]:size-3.5'

export const DASHBOARD_DESIGN_DROP_LINE_CLASS: string =
  'bg-foreground pointer-events-none absolute h-0.5 rounded-full'

export const DASHBOARD_DESIGN_DROP_RING_CLASS: string =
  'ring-foreground/70 pointer-events-none absolute rounded-lg ring-2'

export const DASHBOARD_DESIGN_LAYERS_EMPTY_TITLE = (): string =>
  m['dashboard.designPanels.designLayersEmptyTitle']()

export const DASHBOARD_DESIGN_LAYERS_EMPTY_DESCRIPTION = (): string =>
  m['dashboard.designPanels.designLayersEmptyDescription']()

export const DASHBOARD_DESIGN_LAYERS_ADD = (): string =>
  m['dashboard.designPanels.designLayersAdd']()

export const DASHBOARD_DESIGN_LAYER_EXPAND = (): string =>
  m['dashboard.designPanels.designLayerExpand']()

export const DASHBOARD_DESIGN_LAYER_COLLAPSE = (): string =>
  m['dashboard.designPanels.designLayerCollapse']()

export const DASHBOARD_DESIGN_LAYER_DRAG = (): string =>
  m['dashboard.designPanels.designLayerDrag']()

export const DASHBOARD_DESIGN_LAYER_ACTIONS = (): string =>
  m['dashboard.designPanels.designLayerActions']()

export const DASHBOARD_DESIGN_ACTION_DUPLICATE = (): string =>
  m['dashboard.designPanels.designActionDuplicate']()

export const DASHBOARD_DESIGN_ACTION_MOVE_UP = (): string =>
  m['dashboard.designPanels.designActionMoveUp']()

export const DASHBOARD_DESIGN_ACTION_MOVE_DOWN = (): string =>
  m['dashboard.designPanels.designActionMoveDown']()

export const DASHBOARD_DESIGN_ACTION_SELECT_PARENT = (): string =>
  m['dashboard.designPanels.designActionSelectParent']()

export const DASHBOARD_DESIGN_ACTION_REMOVE = (): string =>
  m['dashboard.designPanels.designActionRemove']()

export const DASHBOARD_DESIGN_ACTION_ADD_COLUMN = (): string =>
  m['dashboard.designPanels.designActionAddColumn']()

export const DASHBOARD_DESIGN_CONVERT_ORDER: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.SECTION,
  DASHBOARD_DESIGN_KINDS.ROW,
  DASHBOARD_DESIGN_KINDS.COLUMN,
  DASHBOARD_DESIGN_KINDS.CONTAINER,
  DASHBOARD_DESIGN_KINDS.HEADING,
  DASHBOARD_DESIGN_KINDS.TEXT,
  DASHBOARD_DESIGN_KINDS.BUTTON,
  DASHBOARD_DESIGN_KINDS.IMG,
  DASHBOARD_DESIGN_KINDS.LINK,
  DASHBOARD_DESIGN_KINDS.HR,
  DASHBOARD_DESIGN_KINDS.MARKDOWN,
  DASHBOARD_DESIGN_KINDS.CODE_BLOCK,
  DASHBOARD_DESIGN_KINDS.CODE_INLINE,
]

export const DASHBOARD_DESIGN_COLUMN_KINDS: DashboardDesignKind[] = [
  DASHBOARD_DESIGN_KINDS.ROW,
  DASHBOARD_DESIGN_KINDS.COLUMN,
]

export const DASHBOARD_DESIGN_FIRST_ALREADY = (): string =>
  m['dashboard.designPanels.designFirstAlready']()

export const DASHBOARD_DESIGN_LAST_ALREADY = (): string =>
  m['dashboard.designPanels.designLastAlready']()

export const DASHBOARD_DESIGN_NO_PARENT = (): string => m['dashboard.designPanels.designNoParent']()
