import type {
  DashboardDesignChange,
  DashboardDesignImageState,
  DashboardDesignPath,
  DashboardDesignTab,
} from '@/types/types/dashboard-design'
import type {
  DashboardBroadcastDraft,
  DashboardTemplateDraft,
} from '@/types/interfaces/dashboard-studio'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type {
  DashboardApiBroadcast,
  DashboardApiImage,
  DashboardApiTemplateDetail,
} from '@/types/types/dashboard-api'
import type {
  DashboardDesign,
  DashboardDesignBlock,
  DashboardDesignFont,
} from '@repo/api/types/interfaces/dashboard-design'
import type {
  DashboardDesignFontStyle,
  DashboardDesignStyle,
} from '@repo/api/types/types/dashboard-design'
import type { EmailFrameScheme } from '@repo/ui/types/types/mail'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import type { ReactNode, RefObject } from 'react'

export interface DashboardDesignTabs {
  DESIGN: 'design'
  PREVIEW: 'preview'
  SETTINGS: 'settings'
}

export interface DashboardDesignImageStates {
  NONE: 'none'
  VARIABLE: 'variable'
  HTTPS: 'https'
  OTHER: 'other'
}

export interface DashboardDesignImagePlace {
  state: DashboardDesignImageState
  host: string
  src: string
}

export interface DashboardDesignImageSourceProps {
  src: string | undefined
  others: readonly string[]
  onPick: (src: string) => void
}

export interface DashboardDesignFontDraft {
  family: string
  url: string
  fallback: string
  weight: string
  style: DashboardDesignFontStyle
}

export interface DashboardDesignFontFault {
  field: keyof DashboardDesignFontDraft
  message: string
}

export interface DashboardDesignFontsProps {
  fonts: readonly DashboardDesignFont[]
  onFonts: (next: DashboardDesignFont[]) => void
}

export interface DashboardDesignFontStateProps {
  url: string
}

export interface DashboardDesignFontUploadProps {
  onUploaded: (font: DashboardApiImage) => void
}

export interface DashboardFontUpload {
  fileRef: RefObject<HTMLInputElement | null>
  busy: boolean
  choose: () => void
  take: (file: File | undefined) => Promise<void>
}

export interface DashboardDesignActions {
  DUPLICATE: 'duplicate'
  REMOVE: 'remove'
  MOVE_UP: 'move-up'
  MOVE_DOWN: 'move-down'
  SELECT_PARENT: 'select-parent'
}

export interface DashboardDesignRender {
  html: string | null
  text: string | null
  body: DashboardDesignBlock[] | null
  stale: boolean
  failed: boolean
  reason: string | null
}

export interface DashboardDesignRenderShown {
  design: DashboardDesign
  values: string
  html: string
  text: string
}

export interface DashboardDesignFlat {
  block: DashboardDesignBlock
  path: DashboardDesignPath
  depth: number
}

export interface DashboardDesignLocation {
  siblings: DashboardDesignBlock[]
  index: number
}

export interface DashboardDesignDuplicated {
  body: DashboardDesignBlock[]
  id: string
}

export interface DashboardDesignPlan {
  body?: DashboardDesignBlock[]
  select?: string | null
}

export interface DashboardDesignCanvasProps {
  html: string | null
  body: DashboardDesignBlock[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  stale?: boolean
  revision?: number
  width?: number
  ground?: string
  scheme?: EmailFrameScheme
  drawn?: DashboardDesignBlock[]
  className?: string
}

export interface DashboardDesignRailProps {
  body: DashboardDesignBlock[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  className?: string
}

export interface DashboardDesignInspectorProps {
  body: DashboardDesignBlock[]
  selectedId: string | null
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  onPatch: (id: string, change: DashboardDesignChange) => void
  onSelect: (id: string | null) => void
  page: DashboardDesignStyle | undefined
  onPage: (next: DashboardDesignStyle | undefined) => void
  preview: string
  onPreview: (next: string) => void
  variables: readonly string[]
  fonts?: readonly DashboardDesignFont[]
  onFonts?: (next: DashboardDesignFont[]) => void
  dark?: DashboardDesignStyle
  onDark?: (next: DashboardDesignStyle | undefined) => void
  css?: string
  onCss?: (next: string) => void
  className?: string
}

export interface DashboardDesignEditorOptions {
  design: DashboardDesign | null
  read: () => DashboardDesign | null
  write: (next: DashboardDesign) => void
}

export interface DashboardDesignEditorState {
  selectedId: string | null
  select: (id: string | null) => void
  setBody: (next: DashboardDesignBlock[], focus?: string) => void
  patch: (id: string, change: DashboardDesignChange) => void
  setPage: (next: DashboardDesignStyle | undefined) => void
  setPreview: (next: string) => void
  setFonts: (next: DashboardDesignFont[]) => void
  setDark: (next: DashboardDesignStyle | undefined) => void
  setCss: (next: string) => void
  canUndo: boolean
  canRedo: boolean
  undo: () => void
  redo: () => void
  revision: number
}

export interface DashboardDesignEditorProps {
  tabs: PageTabItem<DashboardDesignTab>[]
  tabsLabel: string
  design: DashboardDesign
  editor: DashboardDesignEditorState
  subject: string
  subjectPlaceholder: string
  onSubject: (subject: string) => void
  variables: readonly string[]
  variablesHeading: string
  preview: ReactNode
  settings: ReactNode
  onSubmit: () => void
}

export interface DashboardDesignUndoProps {
  design: DashboardDesignEditorState
}

export interface DashboardDesignAttribute {
  name: string
  value: string
}

export interface DashboardDesignConvertCopy {
  toHtmlDescription: () => string
  toHtmlDoneTitle: () => string
  toBlocksDescription: () => string
  failedTitle: () => string
}

export interface DashboardDesignConvertItemProps {
  built: boolean
  onSelect: () => void
}

export interface DashboardDesignConvertDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  built: boolean
  copy: DashboardDesignConvertCopy
  busy: boolean
  onConfirm: () => void
}

export interface DashboardTemplateDesignProps {
  template: DashboardApiTemplateDetail
  draft: DashboardTemplateDraft
  design: DashboardDesign
  editor: DashboardDesignEditorState
  onChange: (change: Partial<DashboardTemplateDraft>) => void
  onSubmit: () => void
}

export interface DashboardBroadcastDesignProps {
  broadcast: DashboardApiBroadcast
  draft: DashboardBroadcastDraft
  design: DashboardDesign
  editor: DashboardDesignEditorState
  audiences: DesignSystemOption[]
  recipients: string
  onChange: (change: Partial<DashboardBroadcastDraft>) => void
  onSubmit: () => void
}
