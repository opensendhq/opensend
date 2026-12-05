import {
  SLIDER_RANGE_CLASS,
  SLIDER_ROOT_CLASS,
  SLIDER_THUMB_CLASS,
  SLIDER_TRACK_CLASS,
} from '#ui/constants/ui'
import type { SliderProps } from '#ui/types/interfaces/ui'
import { Slider as SliderPrimitive } from 'radix-ui'
import { cn } from '#ui/lib/utils'
import * as React from 'react'

const Slider = React.forwardRef<React.ElementRef<typeof SliderPrimitive.Root>, SliderProps>(
  ({ className, thumbLabel, thumbValueText, ...props }, ref) => (
    <SliderPrimitive.Root ref={ref} className={cn(SLIDER_ROOT_CLASS, className)} {...props}>
      <SliderPrimitive.Track className={SLIDER_TRACK_CLASS}>
        <SliderPrimitive.Range className={SLIDER_RANGE_CLASS} />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={SLIDER_THUMB_CLASS}
        aria-label={thumbLabel}
        aria-valuetext={thumbValueText}
      />
    </SliderPrimitive.Root>
  ),
)
Slider.displayName = SliderPrimitive.Root.displayName

export { Slider }
