import type { ButtonProps } from '#ui/types/interfaces/ui'
import type { Ref } from 'react'

export interface ActionButtonProps extends ButtonProps {
  keys: string | string[]
  bind?: boolean
  ref?: Ref<HTMLButtonElement>
}
