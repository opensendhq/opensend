import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { FlowLayout } from '@/types/interfaces/flow'
import type {
  DashboardApiAutomation,
  DashboardApiAutomationBranch,
  DashboardApiAutomationProblem,
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
  DashboardApiCondition,
  DashboardApiRunStep,
  DashboardApiStepStats,
} from '@/types/types/dashboard-api'
import type {
  DashboardEditorFieldKind,
  DashboardEditorLineValue,
  DashboardEditorOptions,
  DashboardEditorPaletteGroup,
  DashboardEditorSlot,
  DashboardEditorSource,
  DashboardEditorTab,
  DashboardEditorValues,
} from '@/types/types/dashboard-automation-editor'
import type { Icon } from '@phosphor-icons/react'
import type { DashboardDesign } from '@repo/api/types/interfaces/dashboard-design'
import type {
  DashboardAutomationReentry,
  DashboardAutomationStepKind,
  DashboardCapAction,
  DashboardCapScope,
  DashboardConditionKind,
  DashboardConditionMatch,
  DashboardDurationUnit,
  DashboardPauseMode,
  DashboardRunStatus,
  DashboardWeekday,
} from '@repo/api/types/types/dashboard-automations'
import type { FlowEdgeTone, FlowNodeMark, FlowNodeTone } from '@repo/ui/types/types/flow'
import type { SaveIndicatorState } from '@repo/ui/types/types/save-indicator'
import type { ReactNode } from 'react'

export interface DashboardEditorTabs {
  FLOW: 'flow'
  RUNS: 'runs'
  SETTINGS: 'settings'
}

export interface DashboardEditorFieldKinds {
  TEXT: 'text'
  KEY: 'key'
  NUMBER: 'number'
  SELECT: 'select'
  TIME: 'time'
  WEEKDAYS: 'weekdays'
  SWITCH: 'switch'
  PROPERTIES: 'properties'
  EVENT: 'event'
  CONDITIONS: 'conditions'
  BRANCHES: 'branches'
  SHARES: 'shares'
  CHOICES: 'choices'
  LONG: 'long'
  CONTENT: 'content'
  NOTE: 'note'
}

export interface DashboardEditorSources {
  AUDIENCES: 'audiences'
  TEMPLATES: 'templates'
  WEBHOOKS: 'webhooks'
  TOPICS: 'topics'
  EVENTS: 'events'
  OWN_EVENTS: 'own_events'
  EMAIL_STEPS: 'email_steps'
  LOOP_STEPS: 'loop_steps'
}

export interface DashboardEditorNodeKinds {
  CARD: 'card'
  MARKER: 'marker'
}

export interface DashboardEditorSlots {
  ENTRY: 'entry'
  NEXT: 'next'
  YES: 'yes'
  NO: 'no'
  BACK: 'back'
}

export interface DashboardEditorPaletteGroups {
  MESSAGES: 'messages'
  TIMING: 'timing'
  LOGIC: 'logic'
  CONTACTS: 'contacts'
  DEVELOPER: 'developer'
  END: 'end'
}

export interface DashboardEditorContentModes {
  WRITE: 'write'
  DESIGN: 'design'
  TEMPLATE: 'template'
}

export interface DashboardEditorTabState {
  tab: DashboardEditorTab
  setTab: (tab: DashboardEditorTab) => void
}

export interface DashboardEditorDraft {
  trigger: DashboardApiAutomationTrigger
  steps: DashboardApiAutomationStep[]
}

export interface DashboardEditorReach {
  undo: boolean
  redo: boolean
}

export interface DashboardEditorHistory {
  current: DashboardEditorDraft[]
}

export interface DashboardEditorDraftState {
  draft: DashboardEditorDraft | null
  save: SaveIndicatorState
  read: () => DashboardEditorDraft | null
  setTrigger: (trigger: DashboardApiAutomationTrigger) => void
  setSteps: (steps: DashboardApiAutomationStep[]) => void
  flush: () => Promise<boolean>
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
}

export interface DashboardEditorAnchor {
  from: string
  slot: DashboardEditorSlot
  to: string | null
}

export interface DashboardEditorGraph {
  layout: FlowLayout
  anchors: Map<string, DashboardEditorAnchor>
  markers: Map<string, string>
  loose: Set<string>
}

export interface DashboardEditorStepLook {
  icon: Icon
  tone: FlowNodeTone
  group: DashboardEditorPaletteGroup
}

export interface DashboardEditorPaletteSection {
  id: DashboardEditorPaletteGroup
  label: () => string
  kinds: DashboardAutomationStepKind[]
}

export interface DashboardEditorEdgeLook {
  yes: string
  no: string
  yesTone: FlowEdgeTone
  noTone: FlowEdgeTone
}

export interface DashboardEditorField {
  id: string
  key: string
  kind: DashboardEditorFieldKind
  label: string
  hint?: string
  placeholder?: string
  options?: DesignSystemOption[]
  source?: DashboardEditorSource
  none?: string
  min?: number
  max?: number
  limit?: number
  scope?: readonly DashboardConditionKind[]
  shown?: (values: DashboardEditorValues, lists: DashboardEditorLists) => boolean
  demo?: string
}

export interface DashboardEditorNames {
  audiences: Record<string, string>
  templates: Record<string, string>
  webhooks: Record<string, string>
  steps: Record<string, string>
}

export interface DashboardEditorTemplate {
  id: string
  alias: string
  name: string
  variables: string[]
}

export interface DashboardEditorLists {
  names: DashboardEditorNames
  options: DashboardEditorOptions
  templates: DashboardEditorTemplate[]
  aiSteps: number
}

export interface DashboardEditorMark {
  mark: FlowNodeMark
  label: string
}

export interface DashboardAutomationCardData extends Record<string, unknown> {
  icon: Icon
  title: string
  summary: string
  tone: FlowNodeTone
  selected: boolean
  muted: boolean
  target: boolean
  source: boolean
  mark: FlowNodeMark
  markLabel: string
  count: number
  countIcon: Icon
  countLabel: string
  onSelect: () => void
}

export interface DashboardAutomationMarkerData extends Record<string, unknown> {
  label: string
}

export interface DashboardEditorRemoval {
  id: string
  title: string
  count: number
}

export interface DashboardEditorRunRow {
  id: string
  email: string
  status: DashboardRunStatus
  where: string
  source: string
  started: string
  wakes: string
  test: boolean
}

export interface DashboardEditorSettingsDraft {
  name: string
  description: string
  timezone: string
  reentry: DashboardAutomationReentry
  reentryAfterDays: string
  windowOn: boolean
  windowDays: DashboardWeekday[]
  windowFrom: string
  windowTo: string
  exitOn: string
  respectUnsubscribes: boolean
  zoneOwn: boolean
  zoneProperty: string
  capOn: boolean
  capEmails: string
  capWithin: string
  capUnit: DashboardDurationUnit
  capScope: DashboardCapScope
  capAction: DashboardCapAction
}

export interface DashboardEditorPauseChoice {
  value: DashboardPauseMode
  label: () => string
  description: () => string
}

export interface DashboardAutomationScreenProps {
  id: string
}

export interface DashboardAutomationActionsProps {
  automation: DashboardApiAutomation
  editor: DashboardEditorDraftState
}

export interface DashboardAutomationPauseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  busy: boolean
  onPause: (mode: DashboardPauseMode) => void
}

export interface DashboardAutomationTestDialogProps {
  automationId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onBeforeRun: () => Promise<boolean>
}

export interface DashboardAutomationRunStepsProps {
  steps: DashboardApiRunStep[]
}

export interface DashboardAutomationFlowProps {
  automation: DashboardApiAutomation
  editor: DashboardEditorDraftState
}

export interface DashboardAutomationCanvasProps {
  name: string
  draft: DashboardEditorDraft
  problems: DashboardApiAutomationProblem[]
  stats: DashboardApiStepStats[]
  names: DashboardEditorNames
  selection: string | null
  focusToken: number
  dragKind: DashboardAutomationStepKind | null
  readOnly?: boolean
  marks?: Record<string, DashboardEditorMark>
  triggerText?: string
  onSelect: (id: string | null) => void
  onInsert: (kind: DashboardAutomationStepKind, anchor: DashboardEditorAnchor) => void
}

export interface DashboardAutomationPaletteProps {
  reasonOf: (kind: DashboardAutomationStepKind) => string | null
  onPick: (kind: DashboardAutomationStepKind) => void
  onDragChange: (kind: DashboardAutomationStepKind | null) => void
}

export interface DashboardAutomationInspectorProps {
  selection: string | null
  draft: DashboardEditorDraft
  problems: DashboardApiAutomationProblem[]
  stats: DashboardApiStepStats[]
  lists: DashboardEditorLists
  onTrigger: (trigger: DashboardApiAutomationTrigger) => void
  onStep: (step: DashboardApiAutomationStep) => void
  onRemove: (id: string) => void
  onClose: () => void
  wrapField?: (field: DashboardEditorField, node: ReactNode) => ReactNode
}

export interface DashboardAutomationFieldProps {
  field: DashboardEditorField
  values: DashboardEditorValues
  lists: DashboardEditorLists
  onPatch: (patch: DashboardEditorValues) => void
}

export interface DashboardAutomationFieldFrameProps {
  label: string
  hint?: string
  htmlFor?: string
  demo?: string
  children: ReactNode
}

export interface DashboardAutomationContentProps {
  values: DashboardEditorValues
  lists: DashboardEditorLists
  onPatch: (patch: DashboardEditorValues) => void
}

export interface DashboardAutomationDesignProps {
  design: DashboardDesign
  values: DashboardEditorValues
  onPatch: (patch: DashboardEditorValues) => void
}

export interface DashboardAutomationDesignDialogProps extends DashboardAutomationDesignProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DashboardAutomationConditionsProps {
  label: string
  hint?: string
  conditions: DashboardApiCondition[]
  match: DashboardConditionMatch | undefined
  scope: readonly DashboardConditionKind[]
  options: DashboardEditorOptions
  onChange: (conditions: DashboardApiCondition[], match: DashboardConditionMatch | undefined) => void
}

export interface DashboardAutomationSharesProps {
  label: string
  hint?: string
  values: DashboardEditorValues
  onPatch: (patch: DashboardEditorValues) => void
}

export interface DashboardAutomationChoicesProps {
  label: string
  hint?: string
  choices: string[]
  onChange: (choices: string[]) => void
}

export interface DashboardAutomationBranchesProps {
  label: string
  hint?: string
  branches: DashboardApiAutomationBranch[]
  scope: readonly DashboardConditionKind[]
  options: DashboardEditorOptions
  onChange: (branches: DashboardApiAutomationBranch[]) => void
}

export interface DashboardAutomationConditionListProps {
  conditions: DashboardApiCondition[]
  match: DashboardConditionMatch | undefined
  scope: readonly DashboardConditionKind[]
  options: DashboardEditorOptions
  nested?: boolean
  onChange: (conditions: DashboardApiCondition[], match: DashboardConditionMatch | undefined) => void
}

export interface DashboardAutomationConditionRowProps {
  condition: DashboardApiCondition
  scope: readonly DashboardConditionKind[]
  options: DashboardEditorOptions
  onChange: (condition: DashboardApiCondition) => void
  onRemove: () => void
  children?: ReactNode
}

export interface DashboardAutomationWeekdaysProps {
  label: string
  value: readonly DashboardWeekday[]
  onChange: (days: DashboardWeekday[]) => void
}

export interface DashboardAutomationLinesProps {
  id: string
  label: string
  value: Record<string, DashboardEditorLineValue>
  typed: boolean
  seeds: readonly string[]
  limit: number
  placeholder?: string
  onChange: (value: Record<string, DashboardEditorLineValue>) => void
}

export interface DashboardAutomationOptionSelectProps {
  id?: string
  label: string
  value: string
  options: DesignSystemOption[]
  none?: string
  placeholder?: string
  onChange: (value: string) => void
}

export interface DashboardAutomationEventInputProps {
  id?: string
  label: string
  value: string
  options: DesignSystemOption[]
  onChange: (value: string) => void
}

export interface DashboardAutomationVersionsProps {
  automationId: string
  name: string
  steps: DashboardApiAutomationStep[]
  trigger: DashboardApiAutomationTrigger
  open: boolean
  onOpenChange: (open: boolean) => void
  busy: boolean
  onRestore: (version: number) => void
}

export interface DashboardAutomationVersionStepsProps {
  steps: DashboardApiAutomationStep[]
  label?: string
}

export interface DashboardEditorChanges {
  added: DashboardApiAutomationStep[]
  changed: DashboardApiAutomationStep[]
  removed: DashboardApiAutomationStep[]
  trigger: boolean
}


export interface DashboardAutomationRunsProps {
  automationId: string
  steps: DashboardApiAutomationStep[]
}

export interface DashboardAutomationRunSheetProps {
  automationId: string
  runId: string | null
  onClose: () => void
}

export interface DashboardAutomationSettingsProps {
  automation: DashboardApiAutomation
}
