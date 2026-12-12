import { DASHBOARD_EDITOR_RUN_TEST_BADGE } from '@/constants/dashboard-automation-editor-copy'
import { DASHBOARD_RUN_LOOKS } from '@/constants/dashboard-automation-text'
import { DASHBOARD_DESIGN_TABS } from '@/constants/dashboard-design-studio'
import { DASHBOARD_FIELD_KINDS, DASHBOARD_FILTER_ALL } from '@/constants/dashboard-lists'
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
  DashboardEditorTabs,
} from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardCreateField } from '@/types/interfaces/dashboard-lists'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type {
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
} from '@/types/types/dashboard-api'
import type {
  DashboardEditorContentMode,
  DashboardEditorTab,
} from '@/types/types/dashboard-automation-editor'
import type { DashboardDesignTab } from '@/types/types/dashboard-design'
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
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '@repo/api/constants/dashboard-broadcasts'
import { valuesOf } from '@repo/api/constants/sets'
import type {
  DashboardAutomationStepKind,
  DashboardAutomationTriggerKind,
  DashboardConditionKind,
  DashboardConditionOperator,
  DashboardStepCounter,
  DashboardStepOutcome,
  DashboardWeekday,
} from '@repo/api/types/types/dashboard-automations'
import { Badge } from '@repo/ui/components/badge'
import { FLOW_EDGE_TONES, FLOW_NODE_TONES } from '@repo/ui/constants/flow'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { CHOICE_ROW_CLASS, DATA_CELL_KINDS, DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { FlowControlLabels } from '@repo/ui/types/interfaces/flow'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'
import type { TimelineTone } from '@repo/ui/types/types/shell'
import type { DataColumn, DataTableSlot, PageTabItem, SegmentedTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_EDITOR_TABS: DashboardEditorTabs = {
  FLOW: 'flow',
  RUNS: 'runs',
  SETTINGS: 'settings',
}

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

export const DASHBOARD_EDITOR_TAB_PARAM: string = 'tab'

export const DASHBOARD_EDITOR_TAB_ITEMS: PageTabItem<DashboardEditorTab>[] = [
  { value: DASHBOARD_EDITOR_TABS.FLOW, label: 'Flow', icon: FlowArrow },
  { value: DASHBOARD_EDITOR_TABS.RUNS, label: 'Runs', icon: ListChecks },
  { value: DASHBOARD_EDITOR_TABS.SETTINGS, label: 'Settings', icon: GearSix },
]

export const DASHBOARD_EDITOR_EYEBROW: string = 'Automation'

export const DASHBOARD_EDITOR_BACK: string = 'Automations'

export const DASHBOARD_EDITOR_BACK_HINT: string = 'Back to automations'

export const DASHBOARD_EDITOR_RENAME: string = 'Rename this automation'

export const DASHBOARD_EDITOR_FIGURES_LABEL: string = 'Totals of this automation'

export const DASHBOARD_EDITOR_MISSING: string = 'This automation could not be loaded.'

export const DASHBOARD_EDITOR_CHANGED: string = 'Unpublished changes'

export const DASHBOARD_EDITOR_SAVE_MS: number = 700

export const DASHBOARD_EDITOR_UNDO_GAP_MS: number = 800

export const DASHBOARD_EDITOR_NO_REACH: DashboardEditorReach = { undo: false, redo: false }

export const DASHBOARD_EDITOR_UNDO_MAX: number = 100

export const DASHBOARD_EDITOR_UNDO_HOTKEY: string = 'mod+z'

export const DASHBOARD_EDITOR_REDO_HOTKEY: string = 'mod+shift+z, mod+y'

export const DASHBOARD_EDITOR_REMOVE_HOTKEY: string = 'backspace, delete'

export const DASHBOARD_EDITOR_DESELECT_HOTKEY: string = 'escape'

export const DASHBOARD_EDITOR_SAVE_HINT: string =
  'Every change to the flow is saved by itself. It runs once you publish.'

export const DASHBOARD_EDITOR_SAVE_FAILED_HINT: string =
  'The last change could not be saved. It is tried again with your next change.'

export const DASHBOARD_EDITOR_TRIGGER_ID: string = '@trigger'

export const DASHBOARD_EDITOR_MARKER_PREFIX: string = '@marker:'

export const DASHBOARD_EDITOR_EDGE_SEPARATOR: string = ':'

export const DASHBOARD_EDITOR_BRANCH_SLOT_PREFIX: string = 'branch:'

export const DASHBOARD_EDITOR_EDGE_TYPE: string = 'add'

export const DASHBOARD_EDITOR_DRAG_FORMAT: string = 'application/x-dashboard-automation-step'

export const DASHBOARD_EDITOR_JUMP_WIDTH: number = 232

export const DASHBOARD_EDITOR_ORPHAN_GAP: number = 96

export const DASHBOARD_EDITOR_ID_SEPARATOR: string = '_'

export const DASHBOARD_EDITOR_END_LABEL: string = 'End'

export const DASHBOARD_EDITOR_BACK_UNSET: string = 'Pick where it goes back'

export const DASHBOARD_EDITOR_LOOP_AGAIN: string = 'Again'

export const DASHBOARD_EDITOR_LOOP_DONE: string = 'Done'

export const DASHBOARD_EDITOR_TRIGGER_TITLE: string = 'Trigger'

export const DASHBOARD_EDITOR_ADD_LABEL: string = 'Add a step here'

export const DASHBOARD_EDITOR_PALETTE_TITLE: string = 'Steps'

export const DASHBOARD_EDITOR_PALETTE_HINT: string =
  'Drag a step onto a plus, or click one to add it after the step you picked.'

export const DASHBOARD_EDITOR_LAST_REASON: string = 'This step ends a path. Add it where a path ends.'

export const DASHBOARD_EDITOR_TABS_CLASS: string = 'flex h-full min-h-0 flex-col'

export const DASHBOARD_EDITOR_BAR_CLASS: string =
  'flex min-h-12 shrink-0 items-stretch justify-between gap-x-4 border-b px-4'

export const DASHBOARD_EDITOR_TABS_LIST_CLASS: string = 'w-auto min-w-0 items-end shadow-none'

export const DASHBOARD_EDITOR_NOTICE_CLASS: string = 'shrink-0 border-b px-3 py-2.5'

export const DASHBOARD_EDITOR_PANEL_CLASS: string = 'mt-0 min-h-0 flex-1'

export const DASHBOARD_EDITOR_SCROLL_PANEL_CLASS: string = 'mt-0 min-h-0 flex-1'

export const DASHBOARD_EDITOR_SCROLL_AREA_CLASS: string = 'bg-background h-full'

export const DASHBOARD_EDITOR_SCROLL_BODY_CLASS: string =
  'mx-auto w-full max-w-[1320px] px-5 py-6 md:px-8'

export const DASHBOARD_EDITOR_CANVAS_CLASS: string = 'bg-background relative min-h-0 min-w-0'

export const DASHBOARD_EDITOR_INSPECTOR_CLASS: string =
  'bg-card flex min-h-0 min-w-0 flex-col border-t @4xl:border-l @4xl:border-t-0'

export const DASHBOARD_EDITOR_CONTROL_LABELS: FlowControlLabels = {
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fit: 'Fit the flow to the canvas',
  showMinimap: 'Show the minimap',
  hideMinimap: 'Hide the minimap',
  expand: 'Fill the window',
  collapse: 'Back to the page',
}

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
    label: 'Messages',
    kinds: [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.TIMING,
    label: 'Timing',
    kinds: [
      DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
      DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL,
      DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
    ],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.LOGIC,
    label: 'Logic',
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
    label: 'Contacts',
    kinds: [
      DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
      DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE,
      DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE,
    ],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.DEVELOPER,
    label: 'Developer',
    kinds: [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK, DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT],
  },
  {
    id: DASHBOARD_EDITOR_PALETTE_GROUPS.END,
    label: 'End',
    kinds: [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT, DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT],
  },
]

export const DASHBOARD_EDITOR_EDGE_LOOKS: Partial<
  Record<DashboardAutomationStepKind, DashboardEditorEdgeLook>
> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: {
    yes: 'Yes',
    no: 'No',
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
    yes: 'Arrived',
    no: 'Timed out',
    yesTone: FLOW_EDGE_TONES.YES,
    noTone: FLOW_EDGE_TONES.NO,
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: {
    yes: 'Went back',
    no: 'Went on',
    yesTone: FLOW_EDGE_TONES.NEUTRAL,
    noTone: FLOW_EDGE_TONES.NEUTRAL,
  },
}

export const DASHBOARD_EDITOR_DEFAULT_TIME: string = '09:00'

export const DASHBOARD_EDITOR_HALF: number = 50

export const DASHBOARD_EDITOR_STEP_DEFAULTS: Partial<
  Record<DashboardAutomationStepKind, Partial<DashboardApiAutomationStep>>
> = {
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
        name: 'Path 1',
        conditions: [
          { kind: DASHBOARD_CONDITION_KINDS.DATA, operator: DASHBOARD_CONDITION_OPERATORS.EQUALS },
        ],
      },
      {
        name: 'Path 2',
        conditions: [
          { kind: DASHBOARD_CONDITION_KINDS.DATA, operator: DASHBOARD_CONDITION_OPERATORS.EQUALS },
        ],
      },
    ],
  },
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: { percent: DASHBOARD_EDITOR_HALF },
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: { times: 3 },
}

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
  'bg-card flex min-h-0 flex-col gap-3 overflow-y-auto border-b px-2 pb-4 pt-3 @max-4xl:max-h-44 @4xl:border-b-0 @4xl:border-r'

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

export const DASHBOARD_EDITOR_NO_SUBJECT: string = 'No subject yet'

export const DASHBOARD_EDITOR_NO_TIME: string = 'No time set'

export const DASHBOARD_EDITOR_NO_CONDITION: string = 'No condition yet'

export const DASHBOARD_EDITOR_NO_SPLIT: string = 'No share set'

export const DASHBOARD_EDITOR_NO_CHANGE: string = 'Nothing to change yet'

export const DASHBOARD_EDITOR_NO_AUDIENCE: string = 'No audience chosen'

export const DASHBOARD_EDITOR_NO_WEBHOOK: string = 'No webhook chosen'

export const DASHBOARD_EDITOR_DELETE_TEXT: string = 'Removes the contact for good'

export const DASHBOARD_EDITOR_EXIT_TEXT: string = 'Ends the run here'

export const DASHBOARD_EDITOR_UNSUBSCRIBE_TEXT: string = 'Unsubscribe'

export const DASHBOARD_EDITOR_SUBSCRIBE_TEXT: string = 'Subscribe'

export const DASHBOARD_EDITOR_OPERATOR_WORDS: Record<DashboardConditionOperator, string> = {
  [DASHBOARD_CONDITION_OPERATORS.EQUALS]: 'is',
  [DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS]: 'is not',
  [DASHBOARD_CONDITION_OPERATORS.GREATER_THAN]: 'is more than',
  [DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL]: 'is at least',
  [DASHBOARD_CONDITION_OPERATORS.LESS_THAN]: 'is less than',
  [DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL]: 'is at most',
  [DASHBOARD_CONDITION_OPERATORS.CONTAINS]: 'contains',
  [DASHBOARD_CONDITION_OPERATORS.NOT_CONTAINS]: 'does not contain',
  [DASHBOARD_CONDITION_OPERATORS.STARTS_WITH]: 'starts with',
  [DASHBOARD_CONDITION_OPERATORS.ENDS_WITH]: 'ends with',
  [DASHBOARD_CONDITION_OPERATORS.EXISTS]: 'has a value',
  [DASHBOARD_CONDITION_OPERATORS.IS_EMPTY]: 'is empty',
}

export const DASHBOARD_EDITOR_OPERATOR_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_CONDITION_OPERATORS.EQUALS, label: 'Is', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS, label: 'Is not', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.GREATER_THAN, label: 'Is more than', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL, label: 'Is at least', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.LESS_THAN, label: 'Is less than', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL, label: 'Is at most', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.CONTAINS, label: 'Contains', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.NOT_CONTAINS, label: 'Does not contain', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.STARTS_WITH, label: 'Starts with', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.ENDS_WITH, label: 'Ends with', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.EXISTS, label: 'Has a value', description: '' },
  { value: DASHBOARD_CONDITION_OPERATORS.IS_EMPTY, label: 'Is empty', description: '' },
]

export const DASHBOARD_EDITOR_CONDITION_LABELS: Record<DashboardConditionKind, string> = {
  [DASHBOARD_CONDITION_KINDS.DATA]: 'Data of the trigger',
  [DASHBOARD_CONDITION_KINDS.WAITED]: 'Data of an awaited event',
  [DASHBOARD_CONDITION_KINDS.CONTACT]: 'The contact',
  [DASHBOARD_CONDITION_KINDS.EMAIL]: 'An email of this run',
  [DASHBOARD_CONDITION_KINDS.EVENT]: 'An event was sent',
  [DASHBOARD_CONDITION_KINDS.AUDIENCE]: 'Is in an audience',
  [DASHBOARD_CONDITION_KINDS.SUBSCRIBED]: 'Is subscribed',
  [DASHBOARD_CONDITION_KINDS.GROUP]: 'A group of conditions',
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

export const DASHBOARD_EDITOR_EMAIL_STATUS_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_CONDITION_EMAIL_STATUSES.DELIVERED, label: 'Was delivered', description: '' },
  { value: DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED, label: 'Was opened', description: '' },
  { value: DASHBOARD_CONDITION_EMAIL_STATUSES.CLICKED, label: 'Had a link clicked', description: '' },
  { value: DASHBOARD_CONDITION_EMAIL_STATUSES.BOUNCED, label: 'Bounced', description: '' },
  { value: DASHBOARD_CONDITION_EMAIL_STATUSES.COMPLAINED, label: 'Was marked as spam', description: '' },
]

export const DASHBOARD_EDITOR_MATCH_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_CONDITION_MATCHES.ALL, label: 'All of them hold', description: '' },
  { value: DASHBOARD_CONDITION_MATCHES.ANY, label: 'One of them holds', description: '' },
]

export const DASHBOARD_EDITOR_CONDITION_ADD: string = 'Add a condition'

export const DASHBOARD_EDITOR_CONDITION_REMOVE: string = 'Remove this condition'

export const DASHBOARD_EDITOR_CONDITION_NOT: string = 'Turn it around'

export const DASHBOARD_EDITOR_CONDITION_NONE: string = 'No conditions yet'

export const DASHBOARD_EDITOR_CONDITION_NONE_HINT: string = 'Add one to choose who goes this way.'

export const DASHBOARD_EDITOR_CONDITION_KIND_LABEL: string = 'What to test'

export const DASHBOARD_EDITOR_CONDITION_FIELD_LABEL: string = 'Name of the value'

export const DASHBOARD_EDITOR_CONDITION_OPERATOR_LABEL: string = 'How to compare'

export const DASHBOARD_EDITOR_CONDITION_VALUE_LABEL: string = 'Value to compare with'

export const DASHBOARD_EDITOR_CONDITION_EVENT_LABEL: string = 'Name of the event'

export const DASHBOARD_EDITOR_CONDITION_STEP_LABEL: string = 'Email step'

export const DASHBOARD_EDITOR_CONDITION_STATUS_LABEL: string = 'What happened to it'

export const DASHBOARD_EDITOR_CONDITION_DAYS_LABEL: string = 'Days back to look'

export const DASHBOARD_EDITOR_CONDITION_AUDIENCE_LABEL: string = 'Audience'

export const DASHBOARD_EDITOR_CONDITION_MATCH_LABEL: string = 'How many have to hold'

export const DASHBOARD_EDITOR_MISSING_OPTION: string = 'Not found any more'

export const DASHBOARD_EDITOR_LINE_BREAK: string = '\n'

export const DASHBOARD_EDITOR_LINE_ASSIGN: string = '='

export const DASHBOARD_EDITOR_LINE_NUMBER: RegExp = /^-?\d+(?:\.\d+)?$/

export const DASHBOARD_EDITOR_LINES_ROWS: number = 4

export const DASHBOARD_EDITOR_CODE_CLASS: string = 'bg-card rounded-surface h-[240px] border'

export const DASHBOARD_EDITOR_PREVIEW_CLASS: string = 'rounded-surface h-[240px] border'

export const DASHBOARD_EDITOR_PREVIEW_TITLE: string = 'Preview of the email'

export const DASHBOARD_EDITOR_CONTENT_ITEMS: SegmentedTabItem<DashboardEditorContentMode>[] = [
  { value: DASHBOARD_EDITOR_CONTENT_MODES.WRITE, label: 'HTML', icon: PencilSimple },
  { value: DASHBOARD_EDITOR_CONTENT_MODES.DESIGN, label: 'Blocks', icon: PaintBrush },
  { value: DASHBOARD_EDITOR_CONTENT_MODES.TEMPLATE, label: 'Template', icon: Layout },
]

export const DASHBOARD_EDITOR_DESIGN_TAB_ITEMS: PageTabItem<DashboardDesignTab>[] = [
  { value: DASHBOARD_DESIGN_TABS.DESIGN, label: 'Design', icon: PaintBrush },
  { value: DASHBOARD_DESIGN_TABS.PREVIEW, label: 'Preview', icon: Eye },
]

export const DASHBOARD_EDITOR_DESIGN_DIALOG_CLASS: string =
  'h-[calc(100dvh-2rem)] max-h-[calc(100dvh-2rem)] p-0 sm:max-w-[calc(100vw-2rem)]'

export const DASHBOARD_EDITOR_NO_TEMPLATES: string =
  'No published template yet. Publish one under Templates first.'

export const DASHBOARD_EDITOR_WEEK_DAYS: readonly DashboardWeekday[] = [
  DASHBOARD_WEEKDAYS.MON,
  DASHBOARD_WEEKDAYS.TUE,
  DASHBOARD_WEEKDAYS.WED,
  DASHBOARD_WEEKDAYS.THU,
  DASHBOARD_WEEKDAYS.FRI,
]

export const DASHBOARD_EDITOR_WINDOW_FROM: string = DASHBOARD_EDITOR_DEFAULT_TIME

export const DASHBOARD_EDITOR_WINDOW_TO: string = '17:00'

export const DASHBOARD_EDITOR_INSPECTOR_CLOSE: string = 'Close the settings of this step'

export const DASHBOARD_EDITOR_STEP_REMOVE: string = 'Remove this step'

export const DASHBOARD_EDITOR_STEP_ID_LABEL: string = 'Step ID'

export const DASHBOARD_EDITOR_REMOVE_ACTION: string = 'Remove steps'

export const DASHBOARD_EDITOR_REMOVE_DESCRIPTION: string =
  'They are only reached through this step. This cannot be undone.'

export const DASHBOARD_EDITOR_WAITING_LABEL: string = 'waiting here'

export const DASHBOARD_EDITOR_SENT_LABEL: string = 'sent'

export const DASHBOARD_EDITOR_PUBLISH: string = 'Publish'

export const DASHBOARD_EDITOR_PUBLISHED_HINT: string = 'What runs is what you see. Change the flow to publish again.'

export const DASHBOARD_EDITOR_PUBLISH_HINT: string = 'Make this copy the one that runs.'

export const DASHBOARD_EDITOR_TEST: string = 'Test'

export const DASHBOARD_EDITOR_PAUSE: string = 'Pause'

export const DASHBOARD_EDITOR_RESUME: string = 'Resume'

export const DASHBOARD_EDITOR_MORE_ENROLL: string = 'Enrol someone'

export const DASHBOARD_EDITOR_MORE_DUPLICATE: string = 'Duplicate'

export const DASHBOARD_EDITOR_MORE_DELETE: string = 'Delete'

export const DASHBOARD_EDITOR_ENROLL_OFF: string = 'Publish and start the automation first.'

export const DASHBOARD_EDITOR_PAUSE_CHOICES: DashboardEditorPauseChoice[] = [
  {
    value: DASHBOARD_PAUSE_MODES.HOLD,
    label: 'Hold everyone',
    description: 'People in it wait where they are until you resume.',
  },
  {
    value: DASHBOARD_PAUSE_MODES.FINISH,
    label: 'Let them finish',
    description: 'Nobody new enters. People in it go on to the end.',
  },
  {
    value: DASHBOARD_PAUSE_MODES.CANCEL,
    label: 'Take everyone out',
    description: 'Every run in it ends at its next step.',
  },
]

export const DASHBOARD_EDITOR_PAUSE_TITLE: string = 'Pause this automation?'

export const DASHBOARD_EDITOR_PAUSE_DESCRIPTION: string =
  'Nobody new enters while it is paused. Choose what happens to the people already in it.'

export const DASHBOARD_EDITOR_PAUSE_LABEL: string = 'People already in it'

export const DASHBOARD_EDITOR_TEST_TITLE: string = 'Test this automation'

export const DASHBOARD_EDITOR_TEST_DESCRIPTION: string =
  'Walks the copy you edit once, now. Its emails are really sent, marked [Test]. Waits, contact changes and webhooks are skipped.'

export const DASHBOARD_EDITOR_TEST_EMAIL_LABEL: string = 'Send the emails to'

export const DASHBOARD_EDITOR_TEST_DATA_LABEL: string = 'Data, as JSON'

export const DASHBOARD_EDITOR_TEST_DATA_PLACEHOLDER: string = '{ "first_name": "Ada", "plan": "pro" }'

export const DASHBOARD_EDITOR_TEST_EMAIL_PLACEHOLDER: string = 'you@example.com'

export const DASHBOARD_EDITOR_TEST_RUN: string = 'Run the test'

export const DASHBOARD_EDITOR_TEST_AGAIN: string = 'Run it again'

export const DASHBOARD_EDITOR_TEST_RESULT: string = 'What each step did'

export const DASHBOARD_EDITOR_DATA_INVALID_TITLE: string = 'The data is not JSON'

export const DASHBOARD_EDITOR_DATA_INVALID: string =
  'Write an object such as { "plan": "pro" }, or leave the field empty.'

export const DASHBOARD_EDITOR_ENROLL_FIELDS: DashboardCreateField[] = [
  {
    id: 'email',
    label: 'Address of the person',
    kind: DASHBOARD_FIELD_KINDS.TEXT,
    placeholder: 'ada@example.com',
    required: true,
  },
  {
    id: 'data',
    label: 'Data, as JSON',
    kind: DASHBOARD_FIELD_KINDS.LONG,
    placeholder: '{ "first_name": "Ada", "plan": "pro" }',
  },
]

export const DASHBOARD_EDITOR_ENROLL_TITLE: string = 'Enrol someone'

export const DASHBOARD_EDITOR_ENROLL_DESCRIPTION: string =
  'Starts a run for one person now, whatever the trigger is.'

export const DASHBOARD_EDITOR_ENROLL_SUBMIT: string = 'Start the run'

export const DASHBOARD_EDITOR_STAT_ENTERED: string = 'Entered'

export const DASHBOARD_EDITOR_STAT_ACTIVE: string = 'In flow now'

export const DASHBOARD_EDITOR_STAT_COMPLETED: string = 'Completed'

export const DASHBOARD_EDITOR_STAT_SENT: string = 'Emails sent'

export const DASHBOARD_EDITOR_RUN_STATUS_FILTERS: DesignSystemOption[] = [
  { value: DASHBOARD_FILTER_ALL, label: 'All statuses', description: '' },
  ...valuesOf(DASHBOARD_RUN_STATUSES).map((status) => ({
    value: status,
    label: DASHBOARD_RUN_LOOKS[status].label,
    description: '',
  })),
]

export const DASHBOARD_EDITOR_RUN_COLUMNS: DataColumn<DashboardEditorRunRow>[] = [
  {
    id: 'person',
    header: 'Person',
    kind: DATA_CELL_KINDS.PRIMARY,
    cell: (row) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate">{row.email}</span>
        {row.test ? <Badge variant="neutral">{DASHBOARD_EDITOR_RUN_TEST_BADGE}</Badge> : null}
      </span>
    ),
  },
  {
    id: 'status',
    header: 'Status',
    kind: DATA_CELL_KINDS.BADGE,
    cell: (row) => (
      <Badge variant={DASHBOARD_RUN_LOOKS[row.status].badge}>
        {DASHBOARD_RUN_LOOKS[row.status].label}
      </Badge>
    ),
  },
  { id: 'where', header: 'Where it is', cell: (row) => row.where },
  {
    id: 'source',
    header: 'Started by',
    kind: DATA_CELL_KINDS.MONO,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.source,
  },
  {
    id: 'started',
    header: 'Started',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.MD,
    cell: (row) => row.started,
  },
  {
    id: 'wakes',
    header: 'Goes on',
    kind: DATA_CELL_KINDS.DATE,
    hideBelow: DATA_HIDE_BELOWS.LG,
    cell: (row) => row.wakes,
  },
]

export const DASHBOARD_EDITOR_RUN_END: string = 'Reached the end'

export const DASHBOARD_EDITOR_RUN_SEARCH: string = 'Search by address'

export const DASHBOARD_EDITOR_RUN_NOUN: string = 'runs'

export const DASHBOARD_EDITOR_RUN_EMPTY_TITLE: string = 'No runs yet'

export const DASHBOARD_EDITOR_RUN_EMPTY_DESCRIPTION: string = 'Runs start with the trigger.'

export const DASHBOARD_EDITOR_RUN_EMPTY: DataTableSlot = {
  title: DASHBOARD_EDITOR_RUN_EMPTY_TITLE,
  description: DASHBOARD_EDITOR_RUN_EMPTY_DESCRIPTION,
}

export const DASHBOARD_EDITOR_RUN_SHEET_TITLE: string = 'Run'

export const DASHBOARD_EDITOR_RUN_SHEET_DESCRIPTION: string =
  'What each step did for this person, with the data that started it.'

export const DASHBOARD_EDITOR_RUN_DATA_CAPTION: string = 'Data that started it'

export const DASHBOARD_EDITOR_RUN_STEPS_TITLE: string = 'Steps'

export const DASHBOARD_EDITOR_RUN_NO_STEPS: string = 'No step has run'

export const DASHBOARD_EDITOR_RUN_CANCEL: string = 'Cancel run'

export const DASHBOARD_EDITOR_RUN_RETRY: string = 'Try again'

export const DASHBOARD_EDITOR_RUN_CANCEL_TITLE: string = 'Take this person out?'

export const DASHBOARD_EDITOR_RUN_CANCEL_DESCRIPTION: string =
  'The run ends now. Emails it already sent are not recalled.'

export const DASHBOARD_EDITOR_RUN_MISSING: string = 'This run could not be loaded.'

export const DASHBOARD_EDITOR_REENTRY_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT,
    label: 'After they left it',
    description: 'One run at a time for each person.',
  },
  {
    value: DASHBOARD_AUTOMATION_REENTRIES.ONCE,
    label: 'Never again',
    description: 'Each person goes through it once.',
  },
  {
    value: DASHBOARD_AUTOMATION_REENTRIES.ALWAYS,
    label: 'Every time',
    description: 'Even while they are still in it.',
  },
]

export const DASHBOARD_EDITOR_CAP_SCOPE_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_CAP_SCOPES.WORKSPACE,
    label: 'From every automation',
    description: 'All the automation emails the person got.',
  },
  {
    value: DASHBOARD_CAP_SCOPES.AUTOMATION,
    label: 'From this automation',
    description: 'Only the ones this automation sent.',
  },
  {
    value: DASHBOARD_CAP_SCOPES.ALL,
    label: 'Every email',
    description: 'Broadcasts and single emails count too.',
  },
]

export const DASHBOARD_EDITOR_MODEL_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_AI_MODELS.STANDARD,
    label: 'Standard',
    description: "The assistant's model. It answers best.",
  },
  {
    value: DASHBOARD_AI_MODELS.FAST,
    label: 'Fast',
    description: 'A smaller model. It answers sooner.',
  },
]

export const DASHBOARD_EDITOR_CAP_ACTION_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_CAP_ACTIONS.SKIP,
    label: 'Skip it',
    description: 'The run goes on without it.',
  },
  {
    value: DASHBOARD_CAP_ACTIONS.WAIT,
    label: 'Wait',
    description: 'The run waits until the person is under the cap again.',
  },
]

export const DASHBOARD_EDITOR_CAP_EMAILS: string = '1'

export const DASHBOARD_EDITOR_CAP_WITHIN: string = '1'

export const DASHBOARD_EDITOR_ZONE_PROPERTY: string = 'timezone'

export const DASHBOARD_EDITOR_EXIT_SEPARATOR: string = ','

export const DASHBOARD_EDITOR_EXIT_JOINER: string = ', '

export const DASHBOARD_EDITOR_STEP_KIND_HINTS: Record<DashboardAutomationStepKind, string> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: 'Sends one email to the person of the run.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: 'Waits a set time, then goes on.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: 'Waits for a time of day, or for a date.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]:
    'Waits for an event about this person, or gives up after a while.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: 'Sends the run down one of two paths.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: 'Sends the run down the first path that fits.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: 'Sends a share of the runs down each path, at random.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: 'Changes the contact of the run.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: 'Deletes the contact and ends the run.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: 'Adds the person to another audience.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: 'Takes the person out of an audience.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: 'Posts a signed event to one of your webhooks.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]:
    'Sends an event of your own about this person, which can start other automations.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]:
    'Asks a model to write something or to choose, and saves the answer for later steps.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]:
    'Sends the run back to an earlier step a set number of times, then on.',
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: 'Ends the run on this path.',
}

export const DASHBOARD_EDITOR_TRIGGER_HINT: string = 'What starts a run for a person.'

export const DASHBOARD_EDITOR_OUTCOME_LABELS: Record<DashboardStepOutcome, string> = {
  [DASHBOARD_STEP_OUTCOMES.SENT]: 'Sent',
  [DASHBOARD_STEP_OUTCOMES.DONE]: 'Done',
  [DASHBOARD_STEP_OUTCOMES.WAITING]: 'Waiting',
  [DASHBOARD_STEP_OUTCOMES.WAITED]: 'Waited',
  [DASHBOARD_STEP_OUTCOMES.YES]: 'Yes',
  [DASHBOARD_STEP_OUTCOMES.NO]: 'No',
  [DASHBOARD_STEP_OUTCOMES.SKIPPED]: 'Skipped',
  [DASHBOARD_STEP_OUTCOMES.FAILED]: 'Failed',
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

export const DASHBOARD_EDITOR_NO_TEMPLATE: string = 'No template chosen'

export const DASHBOARD_EDITOR_MISSING_STEP: string = 'Missing step'

export const DASHBOARD_EDITOR_FIRST_NAME_WORD: string = 'first name'

export const DASHBOARD_EDITOR_LAST_NAME_WORD: string = 'last name'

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
