import { DESIGN_SYSTEM_FILE_TILES_CLASS } from '@/constants/design-system-classes'
import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_MEDIA_ATTACHMENTS,
  DESIGN_SYSTEM_MEDIA_READ_ONLY,
} from '@/constants/design-system-media'
import { UploadSimple } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { FileDropZone } from '@repo/ui/components/file-drop-zone'
import { FileTile } from '@repo/ui/components/file-tile'
import { SwitchField } from '@repo/ui/components/switch-field'
import { useRef, useState } from 'react'

export function DesignSystemMediaFiles() {
  const [files, setFiles] = useState(DESIGN_SYSTEM_MEDIA_ATTACHMENTS)
  const [sending, setSending] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const serial = useRef(0)

  const attach = (picked: File[]) => {
    const added = picked.map((file) => {
      serial.current += 1
      return { id: `added-${serial.current}`, name: file.name, size: file.size, file }
    })
    setFiles((current) => [...current, ...added])
  }

  return (
    <DesignSystemExample
      title="Files"
      uses={['file-drop-zone', 'file-tile']}
      note="<FileDropZone onFiles paste disabled> · <FileTile name size file onRemove>"
      bodyClassName="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <div className="grid gap-3">
        <FileDropZone
          paste
          onFiles={attach}
          disabled={sending}
          title="Drop files to attach them"
          hint="Any type, as many as you like"
        >
          <div className="bg-background flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={sending}
              onClick={() => input.current?.click()}
            >
              <UploadSimple />
              Choose files
            </Button>
            <p className="text-muted-foreground text-support leading-5">
              Or drag files onto this box, or paste them while the button has focus.
            </p>
            <input
              ref={input}
              type="file"
              multiple
              hidden
              tabIndex={-1}
              onChange={(event) => {
                const picked = Array.from(event.target.files ?? [])
                event.target.value = ''
                if (picked.length > 0) attach(picked)
              }}
            />
          </div>
        </FileDropZone>
        {files.length > 0 ? (
          <ul aria-label="Attached files" className={DESIGN_SYSTEM_FILE_TILES_CLASS}>
            {files.map((entry) => (
              <FileTile
                key={entry.id}
                name={entry.name}
                size={entry.size}
                file={entry.file}
                disabled={sending}
                onRemove={() => setFiles(files.filter((candidate) => candidate.id !== entry.id))}
              />
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-support leading-5">Nothing attached.</p>
        )}
        <SwitchField
          label="Sending"
          hint="Locks the drop zone and the remove buttons, as a composer does while it sends."
          checked={sending}
          onCheckedChange={setSending}
        />
      </div>
      <div className="grid gap-3">
        <p className="text-muted-foreground text-support leading-5">
          Without onRemove a tile only names the file. A long name is cut and shown in full on
          hover.
        </p>
        <ul aria-label="Files on the message" className={DESIGN_SYSTEM_FILE_TILES_CLASS}>
          {DESIGN_SYSTEM_MEDIA_READ_ONLY.map((entry) => (
            <FileTile key={entry.id} name={entry.name} size={entry.size} />
          ))}
        </ul>
      </div>
    </DesignSystemExample>
  )
}
