import { TEMPLATE_CODE_FACE_SPECS } from '@/constants/templates-code'
import type { TemplateCodeActionsProps } from '@/types/interfaces/templates'
import { DownloadSimple } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { CopyButton } from '@repo/ui/components/copy-button'
import { saveFile } from '@repo/ui/lib/save-file'

export function TemplateCodeActions({ code, face, file }: TemplateCodeActionsProps) {
  const { suffix, type } = TEMPLATE_CODE_FACE_SPECS[face]

  return (
    <>
      <CopyButton value={code} face="quiet" className="max-sm:px-2">
        <span className="max-sm:sr-only">{m['common.actions.copy']()}</span>
      </CopyButton>
      <Button
        type="button"
        size="sm"
        variant="quiet"
        className="max-sm:px-2"
        onClick={() => saveFile(new Blob([`${code}\n`], { type }), `${file}${suffix}`)}
      >
        <DownloadSimple />
        <span className="max-sm:sr-only">{m['templates.code.download']()}</span>
      </Button>
    </>
  )
}
