import { SAVE_FILE_REVOKE_DELAY_MS } from '#ui/constants/lib'

export const saveFile = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.setTimeout(() => URL.revokeObjectURL(url), SAVE_FILE_REVOKE_DELAY_MS)
}
