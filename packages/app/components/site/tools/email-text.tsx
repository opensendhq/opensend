import type { SiteToolEmailTextProps } from '@/types/interfaces/site-tool-email'
import { SITE_TOOL_EMAIL_TEXT_CLASS } from '@/constants/site-tool-email'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DownloadSimple } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'

export function EmailText({ text, label, note, copy, save, onSave }: SiteToolEmailTextProps) {
  return (
    <div className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {copy ? (
          <CopyButton value={text} face="default">
            {copy}
          </CopyButton>
        ) : null}
        <Button type="button" variant="outline" size="sm" onClick={onSave}>
          <DownloadSimple className="size-4" />
          {save}
        </Button>
      </div>
      <pre tabIndex={0} role="region" aria-label={label} className={SITE_TOOL_EMAIL_TEXT_CLASS}>
        {text}
      </pre>
      {note ? <p className="text-muted-foreground text-[13px] leading-5">{note}</p> : null}
    </div>
  )
}
