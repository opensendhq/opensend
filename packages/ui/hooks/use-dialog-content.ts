import { useContext, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { UseDialogContentOptions } from '#ui/types/interfaces/ui'
import {
  focusDialogField,
  holdDialogFocus,
  pressDialogDefaultAction,
  tabbedInside,
} from '#ui/lib/dialog-default-action'
import { useStepUpActive } from '#ui/hooks/use-step-up-active'
import { DialogDepthContext } from '#ui/components/dialog/dialog-depth-context'
import { layerFor, splitFramedClassName } from '#ui/lib/dialog'

export function useDialogContent({
  className,
  depthOverride,
  staysDuringStepUp,
  onFormSubmit,
  onKeyDown,
  onOpenAutoFocus,
}: UseDialogContentOptions) {
  const inheritedDepth = useContext(DialogDepthContext)
  const depth = depthOverride ?? inheritedDepth
  const layer = layerFor(depth)
  const [actionSlot, setActionSlot] = useState<HTMLDivElement | null>(null)
  const steppingUp = useStepUpActive()
  const stoodDown = steppingUp && !staysDuringStepUp
  const { box, panel } = splitFramedClassName(className)
  const userTabbed = useRef(false)

  const keepFocusInside = (event: Event) => {
    onOpenAutoFocus?.(event)
    if (onFormSubmit) focusDialogField(event)
    holdDialogFocus(event)
  }

  const pressDefaultAction = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (tabbedInside(event)) userTabbed.current = true
    pressDialogDefaultAction(event, !userTabbed.current)
  }
  const submitForm = onFormSubmit
    ? (event: FormEvent<HTMLElement>) => {
        event.preventDefault()
        if (event.target !== event.currentTarget) return
        onFormSubmit()
      }
    : undefined

  return {
    depth,
    layer,
    actionSlot,
    setActionSlot,
    stoodDown,
    box,
    panel,
    keepFocusInside,
    pressDefaultAction,
    submitForm,
  }
}
