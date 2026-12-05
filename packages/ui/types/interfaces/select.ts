import type { SelectPart } from '#ui/types/types/select'
import type { Popover as PopoverPrimitive, Select as SelectPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

export interface SelectParts {
  CONTENT: 'content'
  GROUP: 'group'
  ITEM: 'item'
  LABEL: 'label'
  SEPARATOR: 'separator'
}

export interface SelectMarked {
  selectPart?: SelectPart
}

export interface SelectPartProps {
  children?: ReactNode
}

export interface SelectCustom {
  normalize?: (text: string) => string
}

export interface SelectOption {
  value: string
  label: ReactNode
  text: string
  description?: ReactNode
  about: string
  hint?: ReactNode
  keywords?: string
  disabled: boolean
}

export interface SelectSection {
  key: string
  heading?: string
  items: SelectOption[]
}

export interface SelectContextValue {
  value: string
  selected: SelectOption | undefined
  sections: SelectSection[]
  custom: SelectCustom | undefined
  open: boolean
  disabled: boolean
  setOpen: (open: boolean) => void
  choose: (value: string) => void
}

export interface SelectProps extends ComponentPropsWithoutRef<typeof SelectPrimitive.Root> {
  custom?: SelectCustom
}

export interface SelectSearchableProps extends SelectProps {
  sections: SelectSection[]
}

export interface SelectMenuProps
  extends Pick<
    ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>,
    'className' | 'align' | 'side' | 'sideOffset'
  > {}

export interface SelectOptionRowProps {
  option: SelectOption
  chosen: boolean
}
