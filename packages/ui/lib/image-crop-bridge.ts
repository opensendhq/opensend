import type {
  ImageCropRequest,
  PendingImageCrop,
  PickedImage,
} from '#ui/types/interfaces/image-crop'
import type {
  ImageCropKind,
  ImageCropListener,
  ImageCropSettle,
} from '#ui/types/types/image-crop'

let pending: PendingImageCrop | null = null
const listeners = new Set<ImageCropListener>()

const announce = (request: ImageCropRequest | null) => {
  for (const listener of listeners) listener(request)
}

const focusedElement = (): HTMLElement | null => {
  const active = document.activeElement
  return active instanceof HTMLElement && active !== document.body ? active : null
}

export const requestImageCrop = (picked: PickedImage, kind: ImageCropKind): Promise<File | null> => {
  if (listeners.size === 0) return Promise.resolve(null)
  pending?.settle(null)

  let settle: ImageCropSettle = () => {}
  const promise = new Promise<File | null>((resolve) => {
    settle = resolve
  })

  pending = { request: { ...picked, kind, returnFocus: focusedElement() }, settle }
  announce(pending.request)
  return promise
}

export const settleImageCrop = (request: ImageCropRequest, file: File | null): void => {
  const current = pending
  if (current?.request !== request) return
  pending = null
  announce(null)
  current.settle(file)
}

export const subscribeToImageCrop = (listener: ImageCropListener): (() => void) => {
  listeners.add(listener)
  listener(pending?.request ?? null)
  return () => {
    listeners.delete(listener)
  }
}
