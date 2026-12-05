import { type VariantProps } from 'class-variance-authority'
import * as React from 'react'
import { toggleVariants } from '#ui/components/toggle'

export const ToggleGroupContext = React.createContext<VariantProps<typeof toggleVariants>>({
  size: 'default',
  variant: 'default',
})
