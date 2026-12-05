import type { CheckboxMarkProps } from '@repo/ui/types/interfaces/ui'

export interface DesignSystemMarksCheckState {
  id: string
  label: string
  checked: NonNullable<CheckboxMarkProps['checked']>
}

export interface DesignSystemMarksStep {
  id: string
  label: string
  detail: string
  done: boolean
}

export interface DesignSystemMarksTerminalSize {
  id: string
  label: string
  className: string
}
