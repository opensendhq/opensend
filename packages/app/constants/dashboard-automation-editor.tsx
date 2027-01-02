import {
  DASHBOARD_AI_MODELS,
  DASHBOARD_AUTOMATION_REENTRIES,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_CAP_ACTIONS,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_CONDITION_EMAIL_STATUSES,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_MATCHES,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_PAUSE_MODES,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_WEEKDAYS,
} from '@repo/api/constants/dashboard-automations'
import type {
  DashboardEditorContentModes,
  DashboardEditorEdgeLook,
  DashboardEditorFieldKinds,
  DashboardEditorNodeKinds,
  DashboardEditorPaletteGroups,
  DashboardEditorPaletteSection,
  DashboardEditorPauseChoice,
  DashboardEditorReach,
  DashboardEditorRunRow,
  DashboardEditorSlots,
  DashboardEditorSources,
  DashboardEditorStepLook,
} from '@/types/interfaces/dashboard-automation-editor'
import {
  ArrowsSplit,
  BellSimpleRinging,
  Broadcast,
  Clock,
  EnvelopeSimple,
  Eye,
  FlowArrow,
  GearSix,
  GitBranch,
  Layout,
  ListChecks,
  PaintBrush,
  PencilSimple,
  Repeat,
  SignOut,
  Signpost,
  Sparkle,
  Timer,
  UserCircleMinus,
  UserGear,
  UserMinus,
  UserPlus,
  WebhooksLogo,
} from '@phosphor-icons/react'
import type {
  DashboardAutomationStepKind,
  DashboardAutomationTriggerKind,
  DashboardConditionKind,
  DashboardConditionOperator,
  DashboardStepCounter,
  DashboardStepOutcome,
  DashboardWeekday,
} from '@repo/api/types/types/dashboard-automations'
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '@repo/api/constants/dashboard-broadcasts'
import type {
  DashboardEditorContentMode,
  DashboardEditorTab,
} from '@/types/types/dashboard-automation-editor'
import type {
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
} from '@/types/types/dashboard-api'
import type {
  DataColumn,
  DataTableSlot,
  PageTabItem,
  SegmentedTabItem,
} from '@repo/ui/types/types/ui'
import { DASHBOARD_EDITOR_RUN_TEST_BADGE } from '@/constants/dashboard-automation-editor-copy'
import { CHOICE_ROW_CLASS, DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_EDITOR_TABS } from '@/constants/dashboard-automation-tabs'
import { DASHBOARD_RUN_LOOKS } from '@/constants/dashboard-automation-text'
import { DASHBOARD_DESIGN_TABS } from '@/constants/dashboard-design-studio'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { FLOW_EDGE_TONES, FLOW_NODE_TONES } from '@repo/ui/constants/flow'
import type { DashboardDesignTab } from '@/types/types/dashboard-design'
import type { FlowControlLabels } from '@repo/ui/types/interfaces/flow'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'
import type { TimelineTone } from '@repo/ui/types/types/shell'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { m } from '@repo/messages/paraglide/messages'
import { valuesOf } from '@repo/api/constants/sets'
import { Badge } from '@repo/ui/components/badge'

export const DASHBOARD_EDITOR_FIELD_KINDS: DashboardEditorFieldKinds = {
  TEXT: 'text',
  KEY: 'key',
  NUMBER: 'number',
  SELECT: 'select',
  TIME: 'time',
  WEEKDAYS: 'weekdays',
  SWITCH: 'switch',
  PROPERTIES: 'properties',
  EVENT: 'event',
  CONDITIONS: 'conditions',
  BRANCHES: 'branches',
  SHARES: 'shares',
  CHOICES: 'choices',
  LONG: 'long',
  CONTENT: 'content',
  NOTE: 'note',
}

export const DASHBOARD_EDITOR_SOURCES: DashboardEditorSources = {
  AUDIENCES: 'audiences',
  TEMPLATES: 'templates',
  WEBHOOKS: 'webhooks',
  TOPICS: 'topics',
  EVENTS: 'events',
  OWN_EVENTS: 'own_events',
  EMAIL_STEPS: 'email_steps',
  LOOP_STEPS: 'loop_steps',
}

export const DASHBOARD_EDITOR_NODE_KINDS: DashboardEditorNodeKinds = {
  CARD: 'card',
  MARKER: 'marker',
}

export const DASHBOARD_EDITOR_SLOTS: DashboardEditorSlots = {
  ENTRY: 'entry',
  NEXT: 'next',
  YES: 'yes',
  NO: 'no',
  BACK: 'back',
}

export const DASHBOARD_EDITOR_PALETTE_GROUPS: DashboardEditorPaletteGroups = {
  MESSAGES: 'messages',
  TIMING: 'timing',
  LOGIC: 'logic',
  CONTACTS: 'contacts',
  DEVELOPER: 'developer',
  END: 'end',
}

export const DASHBOARD_EDITOR_CONTENT_MODES: DashboardEditorContentModes = {
  WRITE: 'write',
  DESIGN: 'design',
  TEMPLATE: 'template',
}

export const DASHBOARD_EDITOR_TAB_ITEMS = (): PageTabItem<DashboardEditorTab>[] => [
  {
    value: DASHBOARD_EDITOR_TABS.FLOW,
    label: m['dashboard.automationEditor.editorTabItems.flow.label'](),
    icon: FlowArrow,
  },
  {
    value: DASHBOARD_EDITOR_TABS.RUNS,
    label: m['dashboard.automationEditor.editorTabItems.runs.label'](),
    icon: ListChecks,
  },
  {
    value: DASHBOARD_EDITOR_TABS.SETTINGS,
    label: m['dashboard.automationEditor.editorTabItems.settings.label'](),
    icon: GearSix,
  },
]

export const DASHBOARD_EDITOR_EYEBROW = (): string =>
  m['dashboard.automationEditor.editorEyebrow']()

export const DASHBOARD_EDITOR_BACK = (): string => m['dashboard.automationEditor.editorBack']()

export const DASHBOARD_EDITOR_BACK_HINT = (): string =>
  m['dashboard.automationEditor.editorBackHint']()

export const DASHBOARD_EDITOR_RENAME = (): string => m['dashboard.automationEditor.editorRename']()

export const DASHBOARD_EDITOR_FIGURES_LABEL = (): string =>
  m['dashboard.automationEditor.editorFiguresLabel']()

export const DASHBOARD_EDITOR_MISSING = (): string =>
  m['dashboard.automationEditor.editorMissing']()

export const DASHBOARD_EDITOR_CHANGED = (): string =>
  m['dashboard.automationEditor.editorChanged']()

export const DASHBOARD_EDITOR_SAVE_MS: number = 700

export const DASHBOARD_EDITOR_UNDO_GAP_MS: number = 800

export const DASHBOARD_EDITOR_NO_REACH: DashboardEditorReach = { undo: false, redo: false }

export const DASHBOARD_EDITOR_UNDO_MAX: number = 100

export const DASHBOARD_EDITOR_UNDO_HOTKEY: string = 'mod+z'

export const DASHBOARD_EDITOR_REDO_HOTKEY: string = 'mod+shift+z, mod+y'

export const DASHBOARD_EDITOR_REMOVE_HOTKEY: string = 'backspace, delete'

export const DASHBOARD_EDITOR_DESELECT_HOTKEY: string = 'escape'

export const DASHBOARD_EDITOR_SAVE_HINT = (): string =>
  m['dashboard.automationEditor.editorSaveHint']()

export const DASHBOARD_EDITOR_SAVE_FAILED_HINT = (): string =>
  m['dashboard.automationEditor.editorSaveFailedHint']()

export const DASHBOARD_EDITOR_TRIGGER_ID: string = '@trigger'

export const DASHBOARD_EDITOR_MARKER_PREFIX: string = '@marker:'

export const DASHBOARD_EDITOR_EDGE_SEPARATOR: string = ':'

export const DASHBOARD_EDITOR_BRANCH_SLOT_PREFIX: string = 'branch:'

export const DASHBOARD_EDITOR_EDGE_TYPE: string = 'add'

export const DASHBOARD_EDITOR_DRAG_FORMAT: string = 'application/x-dashboard-automation-step'

export const DASHBOARD_EDITOR_JUMP_WIDTH: number = 232

export const DASHBOARD_EDITOR_ORPHAN_GAP: number = 96

export const DASHBOARD_EDITOR_ID_SEPARATOR: string = '_'

export const DASHBOARD_EDITOR_END_LABEL = (): string =>
  m['dashboard.automationEditor.editorEndLabel']()

export const DASHBOARD_EDITOR_BACK_UNSET = (): string =>
  m['dashboard.automationEditor.editorBackUnset']()

export const DASHBOARD_EDITOR_LOOP_AGAIN = (): string =>
  m['dashboard.automationEditor.editorLoopAgain']()

export const DASHBOARD_EDITOR_LOOP_DONE = (): string =>
  m['dashboard.automationEditor.editorLoopDone']()

export const DASHBOARD_EDITOR_TRIGGER_TITLE = (): string =>
  m['dashboard.automationEditor.editorTriggerTitle']()

export const DASHBOARD_EDITOR_ADD_LABEL = (): string =>
  m['dashboard.automationEditor.editorAddLabel']()

export const DASHBOARD_EDITOR_PALETTE_TITLE = (): string =>
  m['dashboard.automationEditor.editorPaletteTitle']()

export const DASHBOARD_EDITOR_PALETTE_HINT = (): string =>
  m['dashboard.automationEditor.editorPaletteHint']()

export const DASHBOARD_EDITOR_LAST_REASON = (): string =>
  m['dashboard.automationEditor.editorLastReason']()

export const DASHBOARD_EDITOR_TABS_CLASS: string = 'flex h-full min-h-0 flex-col'

export const DASHBOARD_EDITOR_BAR_CLASS: string =
  'flex min-h-12 shrink-0 items-stretch justify-between gap-x-4 border-b px-4 max-sm:flex-col'

export const DASHBOARD_EDITOR_TABS_LIST_CLASS: string = 'w-auto min-w-0 items-end shadow-none max-sm:shrink-0'

export const DASHBOARD_EDITOR_NOTICE_CLASS: string = 'shrink-0 border-b px-3 py-2.5'

export const DASHBOARD_EDITOR_PANEL_CLASS: string = 'mt-0 min-h-0 flex-1'

export const DASHBOARD_EDITOR_SCROLL_PANEL_CLASS: string = 'mt-0 min-h-0 flex-1'

export const DASHBOARD_EDITOR_SCROLL_AREA_CLASS: string = 'bg-background h-full'

export const DASHBOARD_EDITOR_SCROLL_BODY_CLASS: string =
  'mx-auto w-full max-w-[1320px] px-5 py-6 md:px-8'

export const DASHBOARD_EDITOR_CANVAS_CLASS: string = 'bg-background relative min-h-0 min-w-0'

export const DASHBOARD_EDITOR_INSPECTOR_CLASS: string =
  'bg-card flex min-h-0 min-w-0 flex-col border-t @4xl:border-l @4xl:border-t-0'

export const DASHBOARD_EDITOR_CONTROL_LABELS = (): FlowControlLabels => ({
  zoomIn: m['dashboard.automationEditor.editorControlLabels.zoomIn'](),
  zoomOut: m['dashboard.automationEditor.editorControlLabels.zoomOut'](),
  fit: m['dashboard.automationEditor.editorControlLabels.fit'](),
  showMinimap: m['dashboard.automationEditor.editorControlLabels.showMinimap'](),
  hideMinimap: m['dashboard.automationEditor.editorControlLabels.hideMinimap'](),
  expand: m['dashboard.automationEditor.editorControlLabels.expand'](),
  collapse: m['dashboard.automationEditor.editorControlLabels.collapse'](),
})

export const DASHBOARD_EDITOR_STEP_LOOKS: Record<
  DashboardAutomationStepKind,
  DashboardEditorStepLook
> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: {
    icon: EnvelopeSimple,
    tone: FLOW_NODE_TONES.MESSAGE,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.MESSAGES,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: {
    icon: Timer,
    tone: FLOW_NODE_TONES.TIMING,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.TIMING,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: {
    icon: Clock,
    tone: FLOW_NODE_TONES.TIMING,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.TIMING,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: {
    icon: BellSimpleRinging,
    tone: FLOW_NODE_TONES.TIMING,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.TIMING,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: {
    icon: GitBranch,
    tone: FLOW_NODE_TONES.LOGIC,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: {
    icon: Signpost,
    tone: FLOW_NODE_TONES.LOGIC,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: {
    icon: ArrowsSplit,
    tone: FLOW_NODE_TONES.LOGIC,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: {
    icon: UserGear,
    tone: FLOW_NODE_TONES.CONTACTS,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.CONTACTS,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: {
    icon: UserMinus,
    tone: FLOW_NODE_TONES.END,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.END,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: {
    icon: UserPlus,
    tone: FLOW_NODE_TONES.CONTACTS,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.CONTACTS,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: {
    icon: UserCircleMinus,
    tone: FLOW_NODE_TONES.CONTACTS,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.CONTACTS,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: {
    icon: WebhooksLogo,
    tone: FLOW_NODE_TONES.DEVELOPER,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.DEVELOPER,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]: {
    icon: Broadcast,
    tone: FLOW_NODE_TONES.DEVELOPER,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.DEVELOPER,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]: {
    icon: Sparkle,
    tone: FLOW_NODE_TONES.LOGIC,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: {
    icon: Repeat,
    tone: FLOW_NODE_TONES.LOGIC,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: {
    icon: SignOut,
    tone: FLOW_NODE_TONES.END,
    group: DASHBOARD_EDITOR_PALETTE_GROUPS.END,
  },
}

export const DASHBOARD_EDITOR_PALETTE: DashboardEditorPaletteSection[] = [
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.MESSAGES,
    label: () => m['dashboard.automationEditor.editorPalette.messages.label'](),
    kinds: [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.TIMING,
    label: () => m['dashboard.automationEditor.editorPalette.timing.label'](),
    kinds: [
      DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
      DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL,
      DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
    ],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
    label: () => m['dashboard.automationEditor.editorPalette.logic.label'](),
    kinds: [
      DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
      DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH,
      DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT,
      DASHBOARD_AUTOMATION_STEP_KINDS.LOOP,
      DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI,
    ],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.CONTACTS,
    label: () => m['dashboard.automationEditor.editorPalette.contacts.label'](),
    kinds: [
      DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
      DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE,
      DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE,
    ],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.DEVELOPER,
    label: () => m['dashboard.automationEditor.editorPalette.developer.label'](),
    kinds: [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK, DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.END,
    label: () => m['dashboard.automationEditor.editorPalette.end.label'](),
    kinds: [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT, DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT],
  },
]

export const DASHBOARD_EDITOR_EDGE_LOOKS = (): Partial<
  Record<DashboardAutomationStepKind, DashboardEditorEdgeLook>
> => ({
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: {
    yes: m['dashboard.automationEditor.editorEdgeLooks.condition.yes'](),
    no: m['dashboard.automationEditor.editorEdgeLooks.condition.no'](),
    yesTone: FLOW_EDGE_TONES.YES,
    noTone: FLOW_EDGE_TONES.NO,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: {
    yes: 'A',
    no: 'B',
    yesTone: FLOW_EDGE_TONES.NEUTRAL,
    noTone: FLOW_EDGE_TONES.NEUTRAL,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: {
    yes: m['dashboard.automationEditor.editorEdgeLooks.waitForEvent.yes'](),
    no: m['dashboard.automationEditor.editorEdgeLooks.waitForEvent.no'](),
    yesTone: FLOW_EDGE_TONES.YES,
    noTone: FLOW_EDGE_TONES.NO,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: {
    yes: m['dashboard.automationEditor.editorEdgeLooks.loop.yes'](),
    no: m['dashboard.automationEditor.editorEdgeLooks.loop.no'](),
    yesTone: FLOW_EDGE_TONES.NEUTRAL,
    noTone: FLOW_EDGE_TONES.NEUTRAL,
  },
})

export const DASHBOARD_EDITOR_DEFAULT_TIME: string = '09:00'

export const DASHBOARD_EDITOR_HALF: number = 50

export const DASHBOARD_EDITOR_STEP_DEFAULTS = (): Partial<
  Record<DashboardAutomationStepKind, Partial<DashboardApiAutomationStep>>
> => ({
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: { amount: 1, unit: DASHBOARD_DURATION_UNITS.DAYS },
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: { time: DASHBOARD_EDITOR_DEFAULT_TIME },
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: {
    amount: 3,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: {
    conditions: [
      { kind: DASHBOARD_CONDITION_KINDS.DATA, operator: DASHBOARD_CONDITION_OPERATORS.EQUALS },
    ],
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: {
    branches: [
      {
        name: m['dashboard.automationEditor.editorStepDefaults.branch.branches.0.name'](),
        conditions: [
          { kind: DASHBOARD_CONDITION_KINDS.DATA, operator: DASHBOARD_CONDITION_OPERATORS.EQUALS },
        ],
      },
      {
        name: m['dashboard.automationEditor.editorStepDefaults.branch.branches.1.name'](),
        conditions: [
          { kind: DASHBOARD_CONDITION_KINDS.DATA, operator: DASHBOARD_CONDITION_OPERATORS.EQUALS },
        ],
      },
    ],
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: { percent: DASHBOARD_EDITOR_HALF },
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: { times: 3 },
})

export const DASHBOARD_EDITOR_TRIGGER_DEFAULTS: Record<
  DashboardAutomationTriggerKind,
  Partial<DashboardApiAutomationTrigger>
> = {
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT]: {},
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE]: {
    every: DASHBOARD_SCHEDULE_INTERVALS.DAY,
    time: DASHBOARD_EDITOR_DEFAULT_TIME,
  },
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE]: { time: DASHBOARD_EDITOR_DEFAULT_TIME },
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL]: {},
}

export const DASHBOARD_EDITOR_BUILT_IN_SLOTS: readonly string[] = [
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
]

export const DASHBOARD_EDITOR_ELLIPSIS: string = '\u2026'

export const DASHBOARD_EDITOR_LABEL_MAX: number = 22

export const DASHBOARD_EDITOR_PALETTE_CLASS: string =
  'bg-card flex min-h-0 gap-3 border-b px-2 @max-4xl:max-h-44 @max-2xl:items-center @max-2xl:overflow-x-auto @max-2xl:overflow-y-hidden @max-2xl:py-1.5 @2xl:flex-col @2xl:pb-4 @2xl:pt-3 @4xl:border-b-0 @4xl:border-r'

export const DASHBOARD_EDITOR_PALETTE_GROUP_CLASS: string =
  'flex gap-0.5 @max-2xl:shrink-0 @max-2xl:[&>button]:w-auto @max-2xl:[&>button]:shrink-0 @max-2xl:[&>button]:pr-2.5 @2xl:flex-col'

export const DASHBOARD_EDITOR_FLOW_CLASS: string = '@container flex h-full min-h-0 flex-col'

export const DASHBOARD_EDITOR_LAYOUT_CLASS: string =
  'grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,3fr)_minmax(0,2fr)] @4xl:grid-cols-[13rem_minmax(0,1fr)_23.75rem] @4xl:grid-rows-1'

export const DASHBOARD_EDITOR_LAYOUT_BARE_CLASS: string =
  'grid min-h-0 flex-1 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] @4xl:grid-cols-[13rem_minmax(0,1fr)] @4xl:grid-rows-1'

export const DASHBOARD_EDITOR_EVENT_STRIP: RegExp = /[^A-Za-z0-9_.:-]/g

export const DASHBOARD_EDITOR_EVENT_LEAD: RegExp = /^[^A-Za-z0-9]+/

export const DASHBOARD_EDITOR_KEY_STRIP: RegExp = /[^A-Za-z0-9_]/g

export const DASHBOARD_EDITOR_KEY_LEAD: RegExp = /^[^A-Za-z_]+/

export const DASHBOARD_EDITOR_NAME_LENGTH: number = 64

export const DASHBOARD_EDITOR_CLOCK_LENGTH: number = 5

export const DASHBOARD_EDITOR_TEXT_ROWS: number = 4

export const DASHBOARD_EDITOR_NO_SUBJECT = (): string =>
  m['dashboard.automationEditor.editorNoSubject']()

export const DASHBOARD_EDITOR_NO_TIME = (): string => m['dashboard.automationEditor.editorNoTime']()

export const DASHBOARD_EDITOR_NO_CONDITION = (): string =>
  m['dashboard.automationEditor.editorNoCondition']()

export const DASHBOARD_EDITOR_NO_SPLIT = (): string =>
  m['dashboard.automationEditor.editorNoSplit']()

export const DASHBOARD_EDITOR_NO_CHANGE = (): string =>
  m['dashboard.automationEditor.editorNoChange']()

export const DASHBOARD_EDITOR_NO_AUDIENCE = (): string =>
  m['dashboard.automationEditor.editorNoAudience']()

export const DASHBOARD_EDITOR_NO_WEBHOOK = (): string =>
  m['dashboard.automationEditor.editorNoWebhook']()

export const DASHBOARD_EDITOR_DELETE_TEXT = (): string =>
  m['dashboard.automationEditor.editorDeleteText']()

export const DASHBOARD_EDITOR_EXIT_TEXT = (): string =>
  m['dashboard.automationEditor.editorExitText']()

export const DASHBOARD_EDITOR_UNSUBSCRIBE_TEXT = (): string =>
  m['dashboard.automationEditor.editorUnsubscribeText']()

export const DASHBOARD_EDITOR_SUBSCRIBE_TEXT = (): string =>
  m['dashboard.automationEditor.editorSubscribeText']()

export const DASHBOARD_EDITOR_OPERATOR_WORDS: Record<DashboardConditionOperator, () => string> = {
  [DASHBOARD_CONDITION_OPERATORS.EQUALS]: () =>
    m['dashboard.automationEditor.editorOperatorWords.equals'](),
  [DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS]: () =>
    m['dashboard.automationEditor.editorOperatorWords.notEquals'](),
  [DASHBOARD_CONDITION_OPERATORS.GREATER_THAN]: () =>
    m['dashboard.automationEditor.editorOperatorWords.greaterThan'](),
  [DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL]: () =>
    m['dashboard.automationEditor.editorOperatorWords.greaterOrEqual'](),
  [DASHBOARD_CONDITION_OPERATORS.LESS_THAN]: () =>
    m['dashboard.automationEditor.editorOperatorWords.lessThan'](),
  [DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL]: () =>
    m['dashboard.automationEditor.editorOperatorWords.lessOrEqual'](),
  [DASHBOARD_CONDITION_OPERATORS.CONTAINS]: () =>
    m['dashboard.automationEditor.editorOperatorWords.contains'](),
  [DASHBOARD_CONDITION_OPERATORS.NOT_CONTAINS]: () =>
    m['dashboard.automationEditor.editorOperatorWords.notContains'](),
  [DASHBOARD_CONDITION_OPERATORS.STARTS_WITH]: () =>
    m['dashboard.automationEditor.editorOperatorWords.startsWith'](),
  [DASHBOARD_CONDITION_OPERATORS.ENDS_WITH]: () =>
    m['dashboard.automationEditor.editorOperatorWords.endsWith'](),
  [DASHBOARD_CONDITION_OPERATORS.EXISTS]: () =>
    m['dashboard.automationEditor.editorOperatorWords.exists'](),
  [DASHBOARD_CONDITION_OPERATORS.IS_EMPTY]: () =>
    m['dashboard.automationEditor.editorOperatorWords.isEmpty'](),
}

export const DASHBOARD_EDITOR_OPERATOR_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_CONDITION_OPERATORS.EQUALS,
    label: m['dashboard.automationEditor.editorOperatorOptions.equals.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS,
    label: m['dashboard.automationEditor.editorOperatorOptions.notEquals.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.GREATER_THAN,
    label: m['dashboard.automationEditor.editorOperatorOptions.greaterThan.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL,
    label: m['dashboard.automationEditor.editorOperatorOptions.greaterOrEqual.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.LESS_THAN,
    label: m['dashboard.automationEditor.editorOperatorOptions.lessThan.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL,
    label: m['dashboard.automationEditor.editorOperatorOptions.lessOrEqual.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.CONTAINS,
    label: m['dashboard.automationEditor.editorOperatorOptions.contains.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.NOT_CONTAINS,
    label: m['dashboard.automationEditor.editorOperatorOptions.notContains.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.STARTS_WITH,
    label: m['dashboard.automationEditor.editorOperatorOptions.startsWith.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.ENDS_WITH,
    label: m['dashboard.automationEditor.editorOperatorOptions.endsWith.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.EXISTS,
    label: m['dashboard.automationEditor.editorOperatorOptions.exists.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_OPERATORS.IS_EMPTY,
    label: m['dashboard.automationEditor.editorOperatorOptions.isEmpty.label'](),
    description: '',
  },
]

export const DASHBOARD_EDITOR_CONDITION_LABELS: Record<DashboardConditionKind, () => string> = {
  [DASHBOARD_CONDITION_KINDS.DATA]: () =>
    m['dashboard.automationEditor.editorConditionLabels.data'](),
  [DASHBOARD_CONDITION_KINDS.WAITED]: () =>
    m['dashboard.automationEditor.editorConditionLabels.waited'](),
  [DASHBOARD_CONDITION_KINDS.CONTACT]: () =>
    m['dashboard.automationEditor.editorConditionLabels.contact'](),
  [DASHBOARD_CONDITION_KINDS.EMAIL]: () =>
    m['dashboard.automationEditor.editorConditionLabels.email'](),
  [DASHBOARD_CONDITION_KINDS.EVENT]: () =>
    m['dashboard.automationEditor.editorConditionLabels.event'](),
  [DASHBOARD_CONDITION_KINDS.AUDIENCE]: () =>
    m['dashboard.automationEditor.editorConditionLabels.audience'](),
  [DASHBOARD_CONDITION_KINDS.SUBSCRIBED]: () =>
    m['dashboard.automationEditor.editorConditionLabels.subscribed'](),
  [DASHBOARD_CONDITION_KINDS.GROUP]: () =>
    m['dashboard.automationEditor.editorConditionLabels.group'](),
}

export const DASHBOARD_EDITOR_EVENT_CONDITIONS: readonly DashboardConditionKind[] = [
  DASHBOARD_CONDITION_KINDS.WAITED,
  DASHBOARD_CONDITION_KINDS.EVENT,
]

export const DASHBOARD_EDITOR_STEP_CONDITIONS: readonly DashboardConditionKind[] = [
  DASHBOARD_CONDITION_KINDS.DATA,
  DASHBOARD_CONDITION_KINDS.CONTACT,
  DASHBOARD_CONDITION_KINDS.EMAIL,
  DASHBOARD_CONDITION_KINDS.EVENT,
  DASHBOARD_CONDITION_KINDS.WAITED,
  DASHBOARD_CONDITION_KINDS.AUDIENCE,
  DASHBOARD_CONDITION_KINDS.SUBSCRIBED,
  DASHBOARD_CONDITION_KINDS.GROUP,
]

export const DASHBOARD_EDITOR_TRIGGER_CONDITIONS: readonly DashboardConditionKind[] = [
  DASHBOARD_CONDITION_KINDS.DATA,
  DASHBOARD_CONDITION_KINDS.CONTACT,
  DASHBOARD_CONDITION_KINDS.AUDIENCE,
  DASHBOARD_CONDITION_KINDS.SUBSCRIBED,
  DASHBOARD_CONDITION_KINDS.GROUP,
]

export const DASHBOARD_EDITOR_WAIT_CONDITIONS: readonly DashboardConditionKind[] = [
  DASHBOARD_CONDITION_KINDS.DATA,
  DASHBOARD_CONDITION_KINDS.CONTACT,
  DASHBOARD_CONDITION_KINDS.GROUP,
]

export const DASHBOARD_EDITOR_CONTACT_FIELD_OPTIONS: SearchSelectOption[] = [
  { value: 'email', label: 'email' },
  { value: 'first_name', label: 'first_name' },
  { value: 'last_name', label: 'last_name' },
  { value: 'status', label: 'status' },
]

export const DASHBOARD_EDITOR_EMAIL_STATUS_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_CONDITION_EMAIL_STATUSES.DELIVERED,
    label: m['dashboard.automationEditor.editorEmailStatusOptions.delivered.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED,
    label: m['dashboard.automationEditor.editorEmailStatusOptions.opened.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_EMAIL_STATUSES.CLICKED,
    label: m['dashboard.automationEditor.editorEmailStatusOptions.clicked.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_EMAIL_STATUSES.BOUNCED,
    label: m['dashboard.automationEditor.editorEmailStatusOptions.bounced.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_EMAIL_STATUSES.COMPLAINED,
    label: m['dashboard.automationEditor.editorEmailStatusOptions.complained.label'](),
    description: '',
  },
]

export const DASHBOARD_EDITOR_MATCH_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_CONDITION_MATCHES.ALL,
    label: m['dashboard.automationEditor.editorMatchOptions.all.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONDITION_MATCHES.ANY,
    label: m['dashboard.automationEditor.editorMatchOptions.any.label'](),
    description: '',
  },
]

export const DASHBOARD_EDITOR_CONDITION_ADD = (): string =>
  m['dashboard.automationEditor.editorConditionAdd']()

export const DASHBOARD_EDITOR_CONDITION_REMOVE = (): string =>
  m['dashboard.automationEditor.editorConditionRemove']()

export const DASHBOARD_EDITOR_CONDITION_NOT = (): string =>
  m['dashboard.automationEditor.editorConditionNot']()

export const DASHBOARD_EDITOR_CONDITION_NONE = (): string =>
  m['dashboard.automationEditor.editorConditionNone']()

export const DASHBOARD_EDITOR_CONDITION_NONE_HINT = (): string =>
  m['dashboard.automationEditor.editorConditionNoneHint']()

export const DASHBOARD_EDITOR_CONDITION_KIND_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionKindLabel']()

export const DASHBOARD_EDITOR_CONDITION_FIELD_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionFieldLabel']()

export const DASHBOARD_EDITOR_CONDITION_OPERATOR_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionOperatorLabel']()

export const DASHBOARD_EDITOR_CONDITION_VALUE_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionValueLabel']()

export const DASHBOARD_EDITOR_CONDITION_EVENT_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionEventLabel']()

export const DASHBOARD_EDITOR_CONDITION_STEP_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionStepLabel']()

export const DASHBOARD_EDITOR_CONDITION_STATUS_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionStatusLabel']()

export const DASHBOARD_EDITOR_CONDITION_DAYS_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionDaysLabel']()

export const DASHBOARD_EDITOR_CONDITION_AUDIENCE_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionAudienceLabel']()

export const DASHBOARD_EDITOR_CONDITION_MATCH_LABEL = (): string =>
  m['dashboard.automationEditor.editorConditionMatchLabel']()

export const DASHBOARD_EDITOR_MISSING_OPTION = (): string =>
  m['dashboard.automationEditor.editorMissingOption']()

export const DASHBOARD_EDITOR_LINE_BREAK: string = '\n'

export const DASHBOARD_EDITOR_LINE_ASSIGN: string = '='

export const DASHBOARD_EDITOR_LINE_NUMBER: RegExp = /^-?\d+(?:\.\d+)?$/

export const DASHBOARD_EDITOR_LINES_ROWS: number = 4

export const DASHBOARD_EDITOR_CODE_CLASS: string = 'bg-card rounded-surface h-[240px] border'

export const DASHBOARD_EDITOR_PREVIEW_CLASS: string = 'rounded-surface h-[240px] border'

export const DASHBOARD_EDITOR_PREVIEW_TITLE = (): string =>
  m['dashboard.automationEditor.editorPreviewTitle']()

export const DASHBOARD_EDITOR_CONTENT_ITEMS =
  (): SegmentedTabItem<DashboardEditorContentMode>[] => [
    {
      value: DASHBOARD_EDITOR_CONTENT_MODES.WRITE,
      label: m['dashboard.automationEditor.editorContentItems.write.label'](),
      icon: PencilSimple,
    },
    {
      value: DASHBOARD_EDITOR_CONTENT_MODES.DESIGN,
      label: m['dashboard.automationEditor.editorContentItems.design.label'](),
      icon: PaintBrush,
    },
    {
      value: DASHBOARD_EDITOR_CONTENT_MODES.TEMPLATE,
      label: m['dashboard.automationEditor.editorContentItems.template.label'](),
      icon: Layout,
    },
  ]

export const DASHBOARD_EDITOR_DESIGN_TAB_ITEMS = (): PageTabItem<DashboardDesignTab>[] => [
  {
    value: DASHBOARD_DESIGN_TABS.DESIGN,
    label: m['dashboard.automationEditor.editorDesignTabItems.design.label'](),
    icon: PaintBrush,
  },
  {
    value: DASHBOARD_DESIGN_TABS.PREVIEW,
    label: m['dashboard.automationEditor.editorDesignTabItems.preview.label'](),
    icon: Eye,
  },
]

export const DASHBOARD_EDITOR_DESIGN_DIALOG_CLASS: string =
  'h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] p-0 sm:max-w-[calc(100vw-2rem)]'

export const DASHBOARD_EDITOR_NO_TEMPLATES = (): string =>
  m['dashboard.automationEditor.editorNoTemplates']()

export const DASHBOARD_EDITOR_WEEK_DAYS: readonly DashboardWeekday[] = [
  DASHBOARD_WEEKDAYS.MON,
  DASHBOARD_WEEKDAYS.TUE,
  DASHBOARD_WEEKDAYS.WED,
  DASHBOARD_WEEKDAYS.THU,
  DASHBOARD_WEEKDAYS.FRI,
]

export const DASHBOARD_EDITOR_WINDOW_FROM: string = DASHBOARD_EDITOR_DEFAULT_TIME

export const DASHBOARD_EDITOR_WINDOW_TO: string = '17:00'

export const DASHBOARD_EDITOR_INSPECTOR_CLOSE = (): string =>
  m['dashboard.automationEditor.editorInspectorClose']()

export const DASHBOARD_EDITOR_STEP_REMOVE = (): string =>
  m['dashboard.automationEditor.editorStepRemove']()

export const DASHBOARD_EDITOR_STEP_ID_LABEL = (): string =>
  m['dashboard.automationEditor.editorStepIdLabel']()

export const DASHBOARD_EDITOR_REMOVE_ACTION = (): string =>
  m['dashboard.automationEditor.editorRemoveAction']()

export const DASHBOARD_EDITOR_REMOVE_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorRemoveDescription']()

export const DASHBOARD_EDITOR_WAITING_LABEL = (): string =>
  m['dashboard.automationEditor.editorWaitingLabel']()

export const DASHBOARD_EDITOR_SENT_LABEL = (): string =>
  m['dashboard.automationEditor.editorSentLabel']()

export const DASHBOARD_EDITOR_PUBLISH = (): string =>
  m['dashboard.automationEditor.editorPublish']()

export const DASHBOARD_EDITOR_PUBLISHED_HINT = (): string =>
  m['dashboard.automationEditor.editorPublishedHint']()

export const DASHBOARD_EDITOR_PUBLISH_HINT = (): string =>
  m['dashboard.automationEditor.editorPublishHint']()

export const DASHBOARD_EDITOR_TEST = (): string => m['dashboard.automationEditor.editorTest']()

export const DASHBOARD_EDITOR_PAUSE = (): string => m['dashboard.automationEditor.editorPause']()

export const DASHBOARD_EDITOR_KEEP_PAUSED = (): string =>
  m['dashboard.automationEditor.editorKeepPaused']()

export const DASHBOARD_EDITOR_RESUME = (): string => m['dashboard.automationEditor.editorResume']()

export const DASHBOARD_EDITOR_MORE_ENROLL = (): string =>
  m['dashboard.automationEditor.editorMoreEnroll']()

export const DASHBOARD_EDITOR_MORE_DUPLICATE = (): string =>
  m['dashboard.automationEditor.editorMoreDuplicate']()

export const DASHBOARD_EDITOR_MORE_DELETE = (): string =>
  m['dashboard.automationEditor.editorMoreDelete']()

export const DASHBOARD_EDITOR_ENROLL_OFF = (): string =>
  m['dashboard.automationEditor.editorEnrollOff']()

export const DASHBOARD_EDITOR_PAUSE_CHOICES: DashboardEditorPauseChoice[] = [
  {
    value: DASHBOARD_PAUSE_MODES.HOLD,
    label: () => m['dashboard.automationEditor.editorPauseChoices.hold.label'](),
    description: () => m['dashboard.automationEditor.editorPauseChoices.hold.description'](),
  },
  {
    value: DASHBOARD_PAUSE_MODES.FINISH,
    label: () => m['dashboard.automationEditor.editorPauseChoices.finish.label'](),
    description: () => m['dashboard.automationEditor.editorPauseChoices.finish.description'](),
  },
  {
    value: DASHBOARD_PAUSE_MODES.CANCEL,
    label: () => m['dashboard.automationEditor.editorPauseChoices.cancel.label'](),
    description: () => m['dashboard.automationEditor.editorPauseChoices.cancel.description'](),
  },
]

export const DASHBOARD_EDITOR_PAUSE_TITLE = (): string =>
  m['dashboard.automationEditor.editorPauseTitle']()

export const DASHBOARD_EDITOR_PAUSE_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorPauseDescription']()

export const DASHBOARD_EDITOR_PAUSE_LABEL = (): string =>
  m['dashboard.automationEditor.editorPauseLabel']()

export const DASHBOARD_EDITOR_TEST_TITLE = (): string =>
  m['dashboard.automationEditor.editorTestTitle']()

export const DASHBOARD_EDITOR_TEST_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorTestDescription']()

export const DASHBOARD_EDITOR_TEST_EMAIL_LABEL = (): string =>
  m['dashboard.automationEditor.editorTestEmailLabel']()

export const DASHBOARD_EDITOR_TEST_DATA_LABEL = (): string =>
  m['dashboard.automationEditor.editorTestDataLabel']()

export const DASHBOARD_EDITOR_TEST_DATA_PLACEHOLDER: string =
  '{ "first_name": "Ada", "plan": "pro" }'

export const DASHBOARD_EDITOR_TEST_EMAIL_PLACEHOLDER = (): string =>
  m['dashboard.automationEditor.editorTestEmailPlaceholder']()

export const DASHBOARD_EDITOR_TEST_RUN = (): string =>
  m['dashboard.automationEditor.editorTestRun']()

export const DASHBOARD_EDITOR_TEST_AGAIN = (): string =>
  m['dashboard.automationEditor.editorTestAgain']()

export const DASHBOARD_EDITOR_TEST_RESULT = (): string =>
  m['dashboard.automationEditor.editorTestResult']()

export const DASHBOARD_EDITOR_DATA_INVALID_TITLE = (): string =>
  m['dashboard.automationEditor.editorDataInvalidTitle']()

export const DASHBOARD_EDITOR_DATA_INVALID = (): string =>
  m['dashboard.automationEditor.editorDataInvalid']()

export const DASHBOARD_EDITOR_ENROLL_FIELDS = (): DashboardCreateField[] => [
  {
    id: 'email',
    label: m['dashboard.automationEditor.editorEnrollFields.email.label'](),
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: m['dashboard.automationEditor.editorEnrollFields.email.placeholder'](),
    required: true,
  },
  {
    id: 'data',
    label: m['dashboard.automationEditor.editorEnrollFields.data.label'](),
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: '{ "first_name": "Ada", "plan": "pro" }',
  },
]

export const DASHBOARD_EDITOR_ENROLL_TITLE = (): string =>
  m['dashboard.automationEditor.editorEnrollTitle']()

export const DASHBOARD_EDITOR_ENROLL_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorEnrollDescription']()

export const DASHBOARD_EDITOR_ENROLL_SUBMIT = (): string =>
  m['dashboard.automationEditor.editorEnrollSubmit']()

export const DASHBOARD_EDITOR_STAT_ENTERED = (): string =>
  m['dashboard.automationEditor.editorStatEntered']()

export const DASHBOARD_EDITOR_STAT_ACTIVE = (): string =>
  m['dashboard.automationEditor.editorStatActive']()

export const DASHBOARD_EDITOR_STAT_COMPLETED = (): string =>
  m['dashboard.automationEditor.editorStatCompleted']()

export const DASHBOARD_EDITOR_STAT_SENT = (): string =>
  m['dashboard.automationEditor.editorStatSent']()

export const DASHBOARD_EDITOR_RUN_STATUS_FILTERS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_FILTER_ALL,
    label: m['dashboard.automationEditor.editorRunStatusFilters.0.label'](),
    description: '',
  },
  ...valuesOf(DASHBOARD_RUN_STATUSES).map((status) => ({
    value: status,
    label: DASHBOARD_RUN_LOOKS()[status].label,
    description: '',
  })),
]

export const DASHBOARD_EDITOR_RUN_COLUMNS = (): DataColumn<DashboardEditorRunRow>[] => [
  {
    id: 'person',
    header: m['dashboard.automationEditor.editorRunColumns.person.header'](),
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate">{row.email}</span>
        {row.test ? <Badge variant="neutral">{DASHBOARD_EDITOR_RUN_TEST_BADGE()}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'status',
    header: m['dashboard.automationEditor.editorRunColumns.status.header'](),
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_RUN_LOOKS()[row.status].badge}>
        {DASHBOARD_RUN_LOOKS()[row.status].label}
      </Badge>
    ),
  },
  {
    id: 'where',
    header: m['dashboard.automationEditor.editorRunColumns.where.header'](),
    cell: (row) => row.where,
  },
  {
    id: 'source',
    header: m['dashboard.automationEditor.editorRunColumns.source.header'](),
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.source,
  },
  {
    id: 'started',
    header: m['dashboard.automationEditor.editorRunColumns.started.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.started,
  },
  {
    id: 'wakes',
    header: m['dashboard.automationEditor.editorRunColumns.wakes.header'](),
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.wakes,
  },
]

export const DASHBOARD_EDITOR_RUN_END = (): string => m['dashboard.automationEditor.editorRunEnd']()

export const DASHBOARD_EDITOR_RUN_SEARCH = (): string =>
  m['dashboard.automationEditor.editorRunSearch']()

export const DASHBOARD_EDITOR_RUN_NOUN = (): string =>
  m['dashboard.automationEditor.editorRunNoun']()

export const DASHBOARD_EDITOR_RUN_EMPTY_TITLE = (): string =>
  m['dashboard.automationEditor.editorRunEmptyTitle']()

export const DASHBOARD_EDITOR_RUN_EMPTY_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorRunEmptyDescription']()

export const DASHBOARD_EDITOR_RUN_EMPTY = (): DataTableSlot => ({
  title: DASHBOARD_EDITOR_RUN_EMPTY_TITLE(),
  description: DASHBOARD_EDITOR_RUN_EMPTY_DESCRIPTION(),
})

export const DASHBOARD_EDITOR_RUN_SHEET_TITLE = (): string =>
  m['dashboard.automationEditor.editorRunSheetTitle']()

export const DASHBOARD_EDITOR_RUN_SHEET_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorRunSheetDescription']()

export const DASHBOARD_EDITOR_RUN_DATA_CAPTION = (): string =>
  m['dashboard.automationEditor.editorRunDataCaption']()

export const DASHBOARD_EDITOR_RUN_STEPS_TITLE = (): string =>
  m['dashboard.automationEditor.editorRunStepsTitle']()

export const DASHBOARD_EDITOR_RUN_NO_STEPS = (): string =>
  m['dashboard.automationEditor.editorRunNoSteps']()

export const DASHBOARD_EDITOR_RUN_CANCEL = (): string =>
  m['dashboard.automationEditor.editorRunCancel']()

export const DASHBOARD_EDITOR_RUN_RETRY = (): string =>
  m['dashboard.automationEditor.editorRunRetry']()

export const DASHBOARD_EDITOR_RUN_CANCEL_TITLE = (): string =>
  m['dashboard.automationEditor.editorRunCancelTitle']()

export const DASHBOARD_EDITOR_RUN_CANCEL_DESCRIPTION = (): string =>
  m['dashboard.automationEditor.editorRunCancelDescription']()

export const DASHBOARD_EDITOR_RUN_MISSING = (): string =>
  m['dashboard.automationEditor.editorRunMissing']()

export const DASHBOARD_EDITOR_REENTRY_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT,
    label: m['dashboard.automationEditor.editorReentryOptions.afterExit.label'](),
    description: m['dashboard.automationEditor.editorReentryOptions.afterExit.description'](),
  },
  {
    value: DASHBOARD_AUTOMATION_REENTRIES.ONCE,
    label: m['dashboard.automationEditor.editorReentryOptions.once.label'](),
    description: m['dashboard.automationEditor.editorReentryOptions.once.description'](),
  },
  {
    value: DASHBOARD_AUTOMATION_REENTRIES.ALWAYS,
    label: m['dashboard.automationEditor.editorReentryOptions.always.label'](),
    description: m['dashboard.automationEditor.editorReentryOptions.always.description'](),
  },
]

export const DASHBOARD_EDITOR_CAP_SCOPE_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_CAP_SCOPES.WORKSPACE,
    label: m['dashboard.automationEditor.editorCapScopeOptions.workspace.label'](),
    description: m['dashboard.automationEditor.editorCapScopeOptions.workspace.description'](),
  },
  {
    value: DASHBOARD_CAP_SCOPES.AUTOMATION,
    label: m['dashboard.automationEditor.editorCapScopeOptions.automation.label'](),
    description: m['dashboard.automationEditor.editorCapScopeOptions.automation.description'](),
  },
  {
    value: DASHBOARD_CAP_SCOPES.ALL,
    label: m['dashboard.automationEditor.editorCapScopeOptions.all.label'](),
    description: m['dashboard.automationEditor.editorCapScopeOptions.all.description'](),
  },
]

export const DASHBOARD_EDITOR_MODEL_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_AI_MODELS.STANDARD,
    label: m['dashboard.automationEditor.editorModelOptions.standard.label'](),
    description: m['dashboard.automationEditor.editorModelOptions.standard.description'](),
  },
  {
    value: DASHBOARD_AI_MODELS.FAST,
    label: m['dashboard.automationEditor.editorModelOptions.fast.label'](),
    description: m['dashboard.automationEditor.editorModelOptions.fast.description'](),
  },
]

export const DASHBOARD_EDITOR_CAP_ACTION_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_CAP_ACTIONS.SKIP,
    label: m['dashboard.automationEditor.editorCapActionOptions.skip.label'](),
    description: m['dashboard.automationEditor.editorCapActionOptions.skip.description'](),
  },
  {
    value: DASHBOARD_CAP_ACTIONS.WAIT,
    label: m['dashboard.automationEditor.editorCapActionOptions.wait.label'](),
    description: m['dashboard.automationEditor.editorCapActionOptions.wait.description'](),
  },
]

export const DASHBOARD_EDITOR_CAP_EMAILS: string = '1'

export const DASHBOARD_EDITOR_CAP_WITHIN: string = '1'

export const DASHBOARD_EDITOR_ZONE_PROPERTY: string = 'timezone'

export const DASHBOARD_EDITOR_EXIT_SEPARATOR: string = ','

export const DASHBOARD_EDITOR_EXIT_JOINER: string = ', '

export const DASHBOARD_EDITOR_STEP_KIND_HINTS: Record<DashboardAutomationStepKind, () => string> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: () =>
    m['dashboard.automationEditor.editorStepKindHints.sendEmail'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: () =>
    m['dashboard.automationEditor.editorStepKindHints.delay'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: () =>
    m['dashboard.automationEditor.editorStepKindHints.waitUntil'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: () =>
    m['dashboard.automationEditor.editorStepKindHints.waitForEvent'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: () =>
    m['dashboard.automationEditor.editorStepKindHints.condition'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: () =>
    m['dashboard.automationEditor.editorStepKindHints.branch'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: () =>
    m['dashboard.automationEditor.editorStepKindHints.split'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: () =>
    m['dashboard.automationEditor.editorStepKindHints.updateContact'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: () =>
    m['dashboard.automationEditor.editorStepKindHints.deleteContact'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: () =>
    m['dashboard.automationEditor.editorStepKindHints.addToAudience'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: () =>
    m['dashboard.automationEditor.editorStepKindHints.removeFromAudience'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: () =>
    m['dashboard.automationEditor.editorStepKindHints.webhook'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]: () =>
    m['dashboard.automationEditor.editorStepKindHints.sendEvent'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]: () =>
    m['dashboard.automationEditor.editorStepKindHints.askAi'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: () =>
    m['dashboard.automationEditor.editorStepKindHints.loop'](),
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: () =>
    m['dashboard.automationEditor.editorStepKindHints.exit'](),
}

export const DASHBOARD_EDITOR_TRIGGER_HINT = (): string =>
  m['dashboard.automationEditor.editorTriggerHint']()

export const DASHBOARD_EDITOR_OUTCOME_LABELS: Record<DashboardStepOutcome, () => string> = {
  [DASHBOARD_STEP_OUTCOMES.SENT]: () => m['dashboard.automationEditor.editorOutcomeLabels.sent'](),
  [DASHBOARD_STEP_OUTCOMES.DONE]: () => m['dashboard.automationEditor.editorOutcomeLabels.done'](),
  [DASHBOARD_STEP_OUTCOMES.WAITING]: () =>
    m['dashboard.automationEditor.editorOutcomeLabels.waiting'](),
  [DASHBOARD_STEP_OUTCOMES.WAITED]: () =>
    m['dashboard.automationEditor.editorOutcomeLabels.waited'](),
  [DASHBOARD_STEP_OUTCOMES.YES]: () => m['dashboard.automationEditor.editorOutcomeLabels.yes'](),
  [DASHBOARD_STEP_OUTCOMES.NO]: () => m['dashboard.automationEditor.editorOutcomeLabels.no'](),
  [DASHBOARD_STEP_OUTCOMES.SKIPPED]: () =>
    m['dashboard.automationEditor.editorOutcomeLabels.skipped'](),
  [DASHBOARD_STEP_OUTCOMES.FAILED]: () =>
    m['dashboard.automationEditor.editorOutcomeLabels.failed'](),
}

export const DASHBOARD_EDITOR_OUTCOME_TONES: Record<DashboardStepOutcome, TimelineTone> = {
  [DASHBOARD_STEP_OUTCOMES.SENT]: TIMELINE_TONES.SUCCESS,
  [DASHBOARD_STEP_OUTCOMES.DONE]: TIMELINE_TONES.SUCCESS,
  [DASHBOARD_STEP_OUTCOMES.WAITING]: TIMELINE_TONES.INFO,
  [DASHBOARD_STEP_OUTCOMES.WAITED]: TIMELINE_TONES.NEUTRAL,
  [DASHBOARD_STEP_OUTCOMES.YES]: TIMELINE_TONES.NEUTRAL,
  [DASHBOARD_STEP_OUTCOMES.NO]: TIMELINE_TONES.NEUTRAL,
  [DASHBOARD_STEP_OUTCOMES.SKIPPED]: TIMELINE_TONES.WARNING,
  [DASHBOARD_STEP_OUTCOMES.FAILED]: TIMELINE_TONES.DANGER,
}

export const DASHBOARD_EDITOR_NO_TEMPLATE = (): string =>
  m['dashboard.automationEditor.editorNoTemplate']()

export const DASHBOARD_EDITOR_MISSING_STEP = (): string =>
  m['dashboard.automationEditor.editorMissingStep']()

export const DASHBOARD_EDITOR_FIRST_NAME_WORD = (): string =>
  m['dashboard.automationEditor.editorFirstNameWord']()

export const DASHBOARD_EDITOR_LAST_NAME_WORD = (): string =>
  m['dashboard.automationEditor.editorLastNameWord']()

export const DASHBOARD_EDITOR_EMAIL_FACTS: readonly DashboardStepCounter[] = [
  'entered',
  'sent',
  'delivered',
  'opened',
  'clicked',
  'bounced',
]

export const DASHBOARD_EDITOR_BRANCH_FACTS: readonly DashboardStepCounter[] = [
  'entered',
  'here',
  'yes',
  'no',
]

export const DASHBOARD_EDITOR_STEP_FACTS: readonly DashboardStepCounter[] = [
  'entered',
  'here',
  'done',
]

export const DASHBOARD_EDITOR_CONDITION_CLASS: string =
  'bg-muted/40 grid min-w-0 gap-2 rounded-lg border p-2.5'

export const DASHBOARD_EDITOR_PAUSE_CHOICE_CLASS: string = CHOICE_ROW_CLASS

export const DASHBOARD_EDITOR_NO_STEPS: DashboardApiAutomationStep[] = []

export const DASHBOARD_EDITOR_SKELETON_CLASS: string = 'm-3 h-[calc(100%-1.5rem)] rounded-xl'

export const DASHBOARD_EDITOR_ISO_TIMES: RegExp = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z/g

export const DASHBOARD_EDITOR_VERSION_CANVAS_CLASS: string =
  'h-80 shrink-0 overflow-hidden rounded-lg border'
