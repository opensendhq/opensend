import type {
  DesignSystemFieldsColor,
  DesignSystemFieldsScrub,
} from '@/types/interfaces/design-system-fields'
import { SPACING_MARGIN_KEYWORDS } from '@repo/ui/constants/ui'

export const DESIGN_SYSTEM_FIELDS_ACCENT_START: string = '#3B9EFF'

export const DESIGN_SYSTEM_FIELDS_SWATCHES: string[] = [
  '#111111',
  '#3B9EFF',
  '#30A46C',
  '#FFB224',
  '#E5484D',
  '#8E4EC6',
]

export const DESIGN_SYSTEM_FIELDS_LABEL_COLORS: DesignSystemFieldsColor[] = [
  { value: '#3B9EFF', label: 'Blue' },
  { value: '#30A46C', label: 'Green' },
  { value: '#FFB224', label: 'Amber' },
  { value: '#E5484D', label: 'Red' },
  { value: '#8E4EC6', label: 'Purple' },
  { value: '#8B8D98', label: 'Gray, taken by another label', disabled: true },
]

export const DESIGN_SYSTEM_FIELDS_LABEL_COLOR_START: string = '#30A46C'

export const DESIGN_SYSTEM_FIELDS_SCRUBS: DesignSystemFieldsScrub[] = [
  { id: 'padding', label: 'Padding', min: 0 },
  { id: 'gap', label: 'Gap', min: 0 },
  { id: 'width', label: 'Width', min: 0 },
  { id: 'margin', label: 'Margin', keywords: SPACING_MARGIN_KEYWORDS },
  { id: 'offset', label: 'Offset' },
]

export const DESIGN_SYSTEM_FIELDS_SCRUB_START: Record<string, string | undefined> = {
  padding: '16px',
  gap: '1.5rem',
  width: '50%',
  margin: 'auto',
}
