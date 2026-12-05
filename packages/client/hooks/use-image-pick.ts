import { IMAGE_PICK_FAILED_COPY } from '#client/constants/image-crop'
import { cropAcceptAttribute } from '@repo/ui/lib/image-preflight'
import { readyImageUpload } from '#client/lib/image-upload'
import { toast } from '@repo/ui/lib/toast'
import type { UseImagePickOptions } from '#client/types/interfaces/image-crop'
import { useRef, useState } from 'react'

export function useImagePick({ kind, upload, fileRef }: UseImagePickOptions) {
  const ownRef = useRef<HTMLInputElement>(null)
  const inputRef = fileRef ?? ownRef
  const uploadingRef = useRef(false)
  const [busy, setBusy] = useState(false)

  const choose = () => inputRef.current?.click()

  const take = async (file: File | undefined) => {
    if (!file || uploadingRef.current) return
    let started = false
    try {
      const ready = await readyImageUpload(file, kind)
      if (!ready || uploadingRef.current) return
      started = true
      uploadingRef.current = true
      setBusy(true)
      await upload(ready)
    } catch {
      const { message, description } = IMAGE_PICK_FAILED_COPY()
      toast.error(message, { description })
    } finally {
      if (started) {
        uploadingRef.current = false
        setBusy(false)
      }
    }
  }

  return { fileRef: inputRef, accept: cropAcceptAttribute(kind), busy, choose, take }
}
