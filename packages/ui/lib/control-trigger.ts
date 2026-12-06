import {
  CONTROL_TRIGGER_CLASS,
  CONTROL_TRIGGER_SIZE_CLASSES,
  CONTROL_TRIGGER_SIZES,
  CONTROL_TRIGGER_WIDTH_CLASSES,
  CONTROL_TRIGGER_WIDTHS,
} from '#ui/constants/ui'
import { cva } from 'class-variance-authority'

export const controlTriggerVariants = cva(CONTROL_TRIGGER_CLASS, {
  variants: {
    size: CONTROL_TRIGGER_SIZE_CLASSES,
    width: CONTROL_TRIGGER_WIDTH_CLASSES,
  },
  defaultVariants: {
    size: CONTROL_TRIGGER_SIZES.MD,
    width: CONTROL_TRIGGER_WIDTHS.FILL,
  },
})
