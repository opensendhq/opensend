import type { ImagePickerProps } from '#ui/types/interfaces/image-crop'

export function ImagePicker({ inputRef, accept, onFile, onFiles, label }: ImagePickerProps) {
  return (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      multiple={onFiles !== undefined}
      aria-label={label}
      className="hidden"
      tabIndex={-1}
      onChange={(event) => {
        const files = Array.from(event.target.files ?? [])
        event.target.value = ''
        if (onFiles) void onFiles(files)
        else void onFile?.(files[0])
      }}
    />
  )
}
