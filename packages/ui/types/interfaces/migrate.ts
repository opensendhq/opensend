import type { Language } from '#ui/types/types/docs'
import type { Ref } from 'react'

export interface CodeEditorProps {
  value: string
  onValueChange: (value: string) => void
  language: Language
  label: string
  placeholder?: string
  disabled?: boolean
  readOnly?: boolean
  textareaRef?: Ref<HTMLTextAreaElement>
  onFocus?: () => void
  onBlur?: () => void
  className?: string
}
