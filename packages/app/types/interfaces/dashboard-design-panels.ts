import type { DashboardDesignFlat } from '@/types/interfaces/dashboard-design'
import type {
  DashboardDesignAction,
  DashboardDesignChange,
  DashboardDesignPath,
} from '@/types/types/dashboard-design'
import type {
  DashboardDesignBorderStyle,
  DashboardDesignDropPosition,
  DashboardDesignFieldControl,
  DashboardDesignFieldName,
  DashboardDesignFieldValue,
  DashboardDesignStylePatch,
} from '@/types/types/dashboard-design-panels'
import type { Icon } from '@phosphor-icons/react'
import type {
  DashboardDesignBlock,
  DashboardDesignFont,
} from '@repo/api/types/interfaces/dashboard-design'
import type {
  DashboardDesignAlign,
  DashboardDesignDevice,
  DashboardDesignKind,
  DashboardDesignStyle,
} from '@repo/api/types/types/dashboard-design'
import type { Language } from '@repo/ui/types/types/docs'
import type { DragEvent, ReactNode, Ref } from 'react'

export interface DashboardDesignKindDetail {
  label: () => string
  icon: Icon
}

export interface DashboardDesignRailTabs {
  BLOCKS: 'blocks'
  LAYERS: 'layers'
}

export interface DashboardDesignPiece {
  id: string
  label: string
  icon: Icon
  block: DashboardDesignBlock
}

export interface DashboardDesignPaletteGroup {
  id: string
  label: () => string
  kinds: DashboardDesignKind[]
  pieces: DashboardDesignPiece[]
}

export interface DashboardDesignPaletteProps {
  body: DashboardDesignBlock[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
}

export interface DashboardDesignDropPositions {
  BEFORE: 'before'
  AFTER: 'after'
  INSIDE: 'inside'
}

export interface DashboardDesignLayerNode {
  id: string
  block: DashboardDesignBlock
  depth: number
  index: number
  count: number
  hasChildren: boolean
  open: boolean
}

export interface DashboardDesignLayerDrop {
  overId: string | null
  position: DashboardDesignDropPosition
}

export interface DashboardDesignSpot {
  parent: DashboardDesignPath
  index: number
}

export interface DashboardDesignLayerContext {
  body: DashboardDesignBlock[]
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  onSelect: (id: string | null) => void
}

export interface DashboardDesignLayersOptions extends DashboardDesignLayerContext {
  selectedId: string | null
}

export interface DashboardDesignLayersProps extends DashboardDesignLayersOptions {
  collapsed: ReadonlySet<string>
  onToggle: (id: string, open: boolean) => void
  onAdd: () => void
}

export interface DashboardDesignLayerRowProps {
  ref?: Ref<HTMLDivElement>
  row: DashboardDesignLayerNode
  selected: boolean
  drop: DashboardDesignDropPosition | null
  onSelect: () => void
  onToggle: () => void
  onAction: (action: DashboardDesignAction) => void
  onAddColumn: () => void
  onDragStart: (event: DragEvent<HTMLButtonElement>) => void
  onDragOver: (event: DragEvent<HTMLDivElement>) => void
  onDrop: (event: DragEvent<HTMLDivElement>) => void
}

export interface DashboardDesignLayerRowActionsProps {
  row: DashboardDesignLayerNode
  onAction: (action: DashboardDesignAction) => void
  onAddColumn: () => void
}

export interface DashboardDesignLayerCaretProps {
  row: DashboardDesignLayerNode
  onToggle: () => void
}

export interface DashboardDesignFieldControls {
  TEXT: 'text'
  SELECT: 'select'
  SWITCH: 'switch'
}

export interface DashboardDesignOption {
  value: string
  label: string
}

export interface DashboardDesignInspectorField {
  label: string
  control: DashboardDesignFieldControl
  placeholder?: string
  hint?: string
  address?: boolean
  wide?: boolean
  options?: DashboardDesignOption[]
}

export interface DashboardDesignNamedField {
  name: DashboardDesignFieldName
  field: DashboardDesignInspectorField
}

export interface DashboardDesignInspectorSections {
  SPACING: 'spacing'
  SIZE: 'size'
  TYPOGRAPHY: 'typography'
  BACKGROUND: 'background'
  BORDER: 'border'
}

export interface DashboardDesignBoxProperties {
  PADDING: 'padding'
  MARGIN: 'margin'
}

export interface DashboardDesignBorderProperties {
  BORDER: 'border'
  BORDER_TOP: 'borderTop'
}

export interface DashboardDesignBorderStyles {
  SOLID: 'solid'
  DASHED: 'dashed'
  DOTTED: 'dotted'
  DOUBLE: 'double'
}

export interface DashboardDesignTextAligns {
  LEFT: 'left'
  CENTER: 'center'
  RIGHT: 'right'
  JUSTIFY: 'justify'
}

export interface DashboardDesignTextDecorations {
  UNDERLINE: 'underline'
  LINE_THROUGH: 'line-through'
}

export interface DashboardDesignTextTransforms {
  UPPERCASE: 'uppercase'
  LOWERCASE: 'lowercase'
  CAPITALIZE: 'capitalize'
}

export interface DashboardDesignBorder {
  width: string
  style: DashboardDesignBorderStyle
  colour: string
}

export interface DashboardDesignBackgroundDefaults {
  size: string
  repeat: string
  position: string
}

export interface DashboardDesignInspectorSectionProps {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}

export interface DashboardDesignInspectorRowProps {
  label: string
  children: ReactNode
}

export interface DashboardDesignInspectorHeaderProps {
  icon: Icon
  title: string
  children?: ReactNode
}

export interface DashboardDesignInspectorBreadcrumbProps {
  trail: readonly DashboardDesignBlock[]
  current: DashboardDesignBlock
  onSelect: (id: string | null) => void
}

export interface DashboardDesignInspectorFieldProps {
  name: DashboardDesignFieldName
  field: DashboardDesignInspectorField
  value: unknown
  variables: readonly string[]
  onChange: (next: DashboardDesignFieldValue) => void
}

export interface DashboardDesignInspectorFieldsProps {
  fields: readonly DashboardDesignNamedField[]
  block: DashboardDesignBlock
  variables: readonly string[]
  onField: (name: DashboardDesignFieldName, next: DashboardDesignFieldValue) => void
}

export interface DashboardDesignInspectorTextProps {
  value: string
  label: string
  hint?: string
  rows: number
  max: number
  variables: readonly string[]
  onText: (text: string) => void
}

export interface DashboardDesignInspectorActionsProps {
  kind: DashboardDesignKind
  kinds: readonly DashboardDesignKind[]
  index: number
  count: number
  hasParent: boolean
  onAction: (action: DashboardDesignAction) => void
  onConvert: (kind: DashboardDesignKind) => void
  onAddColumn: () => void
}

export interface DashboardDesignInspectorBlockProps {
  body: DashboardDesignBlock[]
  row: DashboardDesignFlat
  onChange: (next: DashboardDesignBlock[], focus?: string) => void
  onPatch: (id: string, change: DashboardDesignChange) => void
  onSelect: (id: string | null) => void
  colours: readonly string[]
  variables: readonly string[]
}

export interface DashboardDesignInspectorPageProps {
  page: DashboardDesignStyle | undefined
  onPage: (next: DashboardDesignStyle | undefined) => void
  preview: string
  onPreview: (next: string) => void
  colours: readonly string[]
  variables: readonly string[]
  fonts: readonly DashboardDesignFont[]
  onFonts?: (next: DashboardDesignFont[]) => void
  dark?: DashboardDesignStyle
  onDark?: (next: DashboardDesignStyle | undefined) => void
  css?: string
  onCss?: (next: string) => void
}

export interface DashboardDesignStyleSectionProps {
  style: DashboardDesignStyle | undefined
  onStyle: (patch: DashboardDesignStylePatch) => void
  colours: readonly string[]
}

export interface DashboardDesignStyleControlsProps extends DashboardDesignStyleSectionProps {
  kind: DashboardDesignKind
}

export interface DashboardDesignSpacingControlsProps extends DashboardDesignStyleSectionProps {
  withMargin: boolean
}

export interface DashboardDesignTypographyControlsProps extends DashboardDesignStyleSectionProps {
  full: boolean
}

export interface DashboardDesignBorderControlsProps extends DashboardDesignStyleSectionProps {
  line: boolean
}

export interface DashboardDesignStyleRowProps {
  style: DashboardDesignStyle | undefined
  onStyle: (patch: DashboardDesignStylePatch) => void
}

export interface DashboardDesignColourInputProps {
  value: string | undefined
  label: string
  placeholder?: string
  colours: readonly string[]
  takes: (colour: string) => boolean
  onChange: (next: string | undefined) => void
}

export interface DashboardDesignFontSelectProps {
  value: string | undefined
  onChange: (next: string | undefined) => void
}

export interface DashboardDesignVariableMenuProps {
  variables: readonly string[]
  label: string
  onPick: (name: string) => void
}

export interface DashboardDesignAlignRowProps {
  value: DashboardDesignAlign | undefined
  onChange: (next: DashboardDesignAlign | undefined) => void
}

export interface DesignSystemEditorOutlineProps {
  body: DashboardDesignBlock[]
  selectedId: string | null
  onSelect: (id: string | null) => void
}

export interface DashboardDesignCodeFrame {
  css: string
  html: string | null
}

export interface DashboardDesignCodeFieldProps {
  value: string
  label: string
  language: Language
  max: number
  hint: string
  dialogTitle: string
  dialogDescription: string
  variables?: readonly string[]
  problem?: (text: string) => string | null
  preview: (text: string) => string | null
  onText: (text: string) => void
}

export interface DashboardDesignCodeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  label: string
  language: Language
  value: string
  max: number
  variables?: readonly string[]
  problem?: (text: string) => string | null
  preview: (text: string) => string | null
  onApply: (text: string) => void
}

export interface DashboardDesignCodeNoteProps {
  text: string
  max: number
  fault: string | null
  hint?: string
  className?: string
}

export interface DashboardDesignVisibilities {
  ALL: 'all'
  DESKTOP: 'desktop'
  PHONE: 'phone'
}

export interface DashboardDesignDarkControlsProps {
  style: DashboardDesignStyle | undefined
  dark: DashboardDesignStyle | undefined
  onDark: (patch: DashboardDesignStylePatch) => void
  colours: readonly string[]
  border: boolean
}

export interface DashboardDesignPhoneControlsProps {
  block: DashboardDesignBlock
  onOnly: (next: DashboardDesignDevice | undefined) => void
  onStack: (next: boolean) => void
}

export interface DashboardDesignClassFieldProps {
  value: string | undefined
  onChange: (next: string | undefined) => void
}
