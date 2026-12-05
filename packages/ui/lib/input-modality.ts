import { INPUT_MODALITIES, INPUT_MODALITY_ATTRIBUTE, KEYBOARD_MODALITY_KEYS } from '#ui/constants/ui'
import type { InputModality } from '#ui/types/types/ui'

const mark = (modality: InputModality) => {
  const root = document.documentElement
  if (root.getAttribute(INPUT_MODALITY_ATTRIBUTE) !== modality) {
    root.setAttribute(INPUT_MODALITY_ATTRIBUTE, modality)
  }
}

export const installInputModality = (): (() => void) => {
  if (typeof document === 'undefined') return () => {}

  const onPointerDown = () => mark(INPUT_MODALITIES.POINTER)
  const onKeyDown = (event: KeyboardEvent) => {
    if (KEYBOARD_MODALITY_KEYS.has(event.key)) mark(INPUT_MODALITIES.KEYBOARD)
  }

  document.addEventListener('pointerdown', onPointerDown, true)
  document.addEventListener('keydown', onKeyDown, true)

  return () => {
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('keydown', onKeyDown, true)
    document.documentElement.removeAttribute(INPUT_MODALITY_ATTRIBUTE)
  }
}
