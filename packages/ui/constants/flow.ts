import type {
  FlowAddStates,
  FlowEdgeTones,
  FlowNodeMarks,
  FlowNodeTones,
  FlowStartView,
} from '#ui/types/interfaces/flow'
import type { FlowEdgeTone, FlowNodeTone } from '#ui/types/types/flow'
import type {
  ColorMode,
  FitViewOptions,
  PanelPosition,
  ProOptions,
  ViewportHelperFunctionOptions,
} from '@xyflow/react'

export const FLOW_NODE_TONES: FlowNodeTones = {
  NEUTRAL: 'neutral',
  ACCENT: 'accent',
  MESSAGE: 'message',
  TIMING: 'timing',
  LOGIC: 'logic',
  CONTACTS: 'contacts',
  DEVELOPER: 'developer',
  END: 'end',
}

export const FLOW_NODE_MARKS: FlowNodeMarks = {
  NONE: 'none',
  WARNING: 'warning',
  PROBLEM: 'problem',
}

export const FLOW_EDGE_TONES: FlowEdgeTones = {
  NEUTRAL: 'neutral',
  YES: 'yes',
  NO: 'no',
}

export const FLOW_ADD_STATES: FlowAddStates = {
  IDLE: 'idle',
  TARGET: 'target',
  OVER: 'over',
  BLOCKED: 'blocked',
}

export const FLOW_MIN_ZOOM: number = 0.25

export const FLOW_MAX_ZOOM: number = 1.5

export const FLOW_MOTION_MS: number = 220

export const FLOW_ZOOM_OPTIONS: ViewportHelperFunctionOptions = { duration: FLOW_MOTION_MS }

export const FLOW_FIT_PADDING: number = 0.18

export const FLOW_FIT_SIDE: NonNullable<FitViewOptions['padding']> =
  `${(FLOW_FIT_PADDING / (2 * (1 + FLOW_FIT_PADDING))) * 100}%`

export const FLOW_FIT_MAX_ZOOM: number = 1

export const FLOW_FIT_OPTIONS: FitViewOptions = {
  padding: FLOW_FIT_SIDE,
  maxZoom: FLOW_FIT_MAX_ZOOM,
  duration: FLOW_MOTION_MS,
}

export const FLOW_INITIAL_FIT_OPTIONS: FitViewOptions = {
  padding: FLOW_FIT_SIDE,
  maxZoom: FLOW_FIT_MAX_ZOOM,
}

export const FLOW_WHOLE_MIN_ZOOM: number = 0.7

export const FLOW_START_MIN_ZOOM: number = 0.75

export const FLOW_START_TOP: number = 24

export const FLOW_WHOLE_START: FlowStartView = {
  fit: true,
  viewport: { x: 0, y: 0, zoom: 1 },
}

export const FLOW_EXPAND_KEYS: string = 'f'

export const FLOW_COLLAPSE_HOTKEY: string = 'escape'

export const FLOW_PRO_OPTIONS: ProOptions = { hideAttribution: true }

export const FLOW_COLOR_MODE: ColorMode = 'light'

export const FLOW_BACKGROUND_GAP: number = 20

export const FLOW_BACKGROUND_DOT: number = 1.25

export const FLOW_EDGE_RADIUS: number = 14

export const FLOW_EDGE_TURN: number = 28

export const FLOW_EDGE_SPLIT_RADIUS: number = 4

export const FLOW_EDGE_LANDING: number = 20

export const FLOW_EDGE_LABEL_DROP: number = 24

export const FLOW_EDGE_ADD_RISE: number = 28

export const FLOW_NO_PAN_CLASS: string = 'nodrag nopan'

export const FLOW_DROP_EFFECT: DataTransfer['dropEffect'] = 'copy'

export const FLOW_CANVAS_FRAME_CLASS: string =
  'bg-muted/30 relative h-full min-h-0 w-full dark:bg-black/20'

export const FLOW_CANVAS_CLASS: string =
  '[--xy-background-color:transparent] [--xy-background-pattern-color:color-mix(in_oklab,var(--foreground)_16%,transparent)] [--xy-edge-stroke-selected:var(--accent-solid)] [--xy-edge-stroke-width:1.5] [--xy-edge-stroke:color-mix(in_oklab,var(--foreground)_24%,transparent)] [--xy-handle-background-color:transparent] [--xy-minimap-background-color:var(--background)] [--xy-minimap-mask-background-color:color-mix(in_oklab,var(--foreground)_8%,transparent)] [--xy-minimap-node-background-color:color-mix(in_oklab,var(--foreground)_22%,transparent)]'

export const FLOW_COARSE_POINTER_QUERY: string = '(pointer: coarse)'

export const FLOW_MINIMAP_CLASS: string =
  'bg-background m-3! overflow-hidden rounded-xl border shadow-sm'

export const FLOW_MINIMAP_NODE_RADIUS: number = 6

export const FLOW_PORT_CLASS: string =
  'pointer-events-none! size-px! min-h-0! min-w-0! border-0! bg-transparent! opacity-0'

export const FLOW_ADD_POSITION_CLASS: string =
  'pointer-events-auto absolute left-0 top-0 flex items-center justify-center'

export const FLOW_LABEL_CLASS: string =
  'bg-background pointer-events-none absolute left-0 top-0 rounded-full border px-2 py-px text-[10.5px] font-medium leading-4'

export const FLOW_CONTROLS_CLASS: string =
  'bg-background flex items-center gap-0.5 rounded-xl border p-0.5 shadow-sm'

export const FLOW_CONTROLS_POSITION: PanelPosition = 'bottom-left'

export const FLOW_MINIMAP_POSITION: PanelPosition = 'bottom-right'

export const FLOW_NODE_ICON_TONES: Record<FlowNodeTone, string> = {
  [FLOW_NODE_TONES.NEUTRAL]: 'bg-muted text-foreground',
  [FLOW_NODE_TONES.ACCENT]: 'bg-[var(--accent-solid)] text-[var(--background)]',
  [FLOW_NODE_TONES.MESSAGE]: 'bg-sky-500/12 text-sky-700 dark:text-sky-400',
  [FLOW_NODE_TONES.TIMING]: 'bg-amber-500/14 text-amber-700 dark:text-amber-400',
  [FLOW_NODE_TONES.LOGIC]: 'bg-violet-500/12 text-violet-700 dark:text-violet-400',
  [FLOW_NODE_TONES.CONTACTS]: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
  [FLOW_NODE_TONES.DEVELOPER]: 'bg-foreground/8 text-foreground',
  [FLOW_NODE_TONES.END]: 'bg-rose-500/12 text-rose-700 dark:text-rose-400',
}

export const FLOW_EDGE_LABEL_TONES: Record<FlowEdgeTone, string> = {
  [FLOW_EDGE_TONES.NEUTRAL]: 'border-border text-muted-foreground',
  [FLOW_EDGE_TONES.YES]: 'border-emerald-500/40 text-emerald-700 dark:text-emerald-400',
  [FLOW_EDGE_TONES.NO]: 'border-rose-500/40 text-rose-700 dark:text-rose-400',
}
