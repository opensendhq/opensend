import {
  IMAGE_CROP_FAILED_COPY,
  IMAGE_CROP_SPECS,
  IMAGE_CROP_START_VIEW,
  IMAGE_UNREADABLE_COPY,
} from '#ui/constants/image-crop'
import { useCropSource } from '#ui/hooks/use-crop-source'
import { useRetained } from '#ui/hooks/use-retained'
import { settleImageCrop, subscribeToImageCrop } from '#ui/lib/image-crop-bridge'
import { renderCrop } from '#ui/lib/image-crop-render'
import { viewCrop } from '#ui/lib/image-crop-view'
import { cropAcceptAttribute, preflightImageFile } from '#ui/lib/image-preflight'
import { toast } from '#ui/lib/toast'
import type {
  ImageCrop,
  ImageCropProblem,
  ImageCropRequest,
  PickedImage,
} from '#ui/types/interfaces/image-crop'
import { useEffect, useRef, useState } from 'react'

export function useImageCropDialog() {
  const [request, setRequest] = useState<ImageCropRequest | null>(null)
  const [picked, setPicked] = useState<PickedImage | null>(null)
  const [problem, setProblem] = useState<ImageCropProblem | null>(null)
  const [crop, setCrop] = useState<ImageCrop | null>(null)
  const [saving, setSaving] = useState(false)
  const [held, setHeld] = useState<ImageCropRequest | null>(null)
  const exportRef = useRef<AbortController | null>(null)
  const requestRef = useRef<ImageCropRequest | null>(null)
  const chooserRef = useRef<HTMLInputElement>(null)
  const shown = useRetained(request)
  const loaded = useCropSource(picked)

  if (held !== request) {
    setHeld(request)
    setPicked(request)
    setProblem(null)
    setCrop(null)
    setSaving(false)
  }

  useEffect(() => subscribeToImageCrop(setRequest), [])

  useEffect(() => {
    requestRef.current = request
    return () => {
      exportRef.current?.abort()
      exportRef.current = null
    }
  }, [request])

  const spec = shown ? IMAGE_CROP_SPECS[shown.kind] : null
  const frame = spec?.frame ?? null
  const aspect = frame?.aspect ?? null
  const { source } = loaded
  const failure = problem ?? (loaded.failed ? IMAGE_UNREADABLE_COPY() : null)
  const chosen =
    crop ??
    (source && aspect
      ? viewCrop(IMAGE_CROP_START_VIEW, source.natural, { width: aspect, height: 1 })
      : null)
  const ready = request !== null && source !== null && chosen !== null && failure === null

  const save = async () => {
    if (!request || !source || !spec || !chosen || failure || exportRef.current) return
    const controller = new AbortController()
    exportRef.current = controller
    setSaving(true)
    try {
      const file = await renderCrop({ source, crop: chosen, spec, signal: controller.signal })
      settleImageCrop(request, file)
    } catch {
      if (!controller.signal.aborted) {
        const { message, description } = IMAGE_CROP_FAILED_COPY()
        toast.error(message, { description })
      }
    } finally {
      if (exportRef.current === controller) {
        exportRef.current = null
        setSaving(false)
      }
    }
  }

  const cancel = () => {
    exportRef.current?.abort()
    exportRef.current = null
    if (request) settleImageCrop(request, null)
  }

  const chooseAnother = () => chooserRef.current?.click()

  const takeAnother = async (file: File | undefined) => {
    const current = request
    if (!file || !current || exportRef.current) return
    const checked = await preflightImageFile(file, current.kind)
    if (requestRef.current !== current) return
    if (!checked.ok) {
      setProblem({ message: checked.message, description: checked.description })
      return
    }
    if (checked.vector) {
      setProblem(IMAGE_UNREADABLE_COPY())
      return
    }
    setProblem(null)
    setCrop(null)
    setPicked({ file: checked.file, header: checked.header })
  }

  const restoreFocus = (event: Event) => {
    const target = shown?.returnFocus
    if (!target?.isConnected) return
    event.preventDefault()
    target.focus({ preventScroll: true })
  }

  return {
    mounted: shown !== null,
    open: request !== null,
    spec,
    aspect,
    shape: frame?.shape ?? null,
    source,
    failure,
    saving,
    ready,
    chooserRef,
    accept: shown ? cropAcceptAttribute(shown.kind) : '',
    setCrop,
    save,
    cancel,
    chooseAnother,
    takeAnother,
    restoreFocus,
  }
}
