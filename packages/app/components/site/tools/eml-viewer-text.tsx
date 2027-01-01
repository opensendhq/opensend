import type { EmlViewerReportProps } from '@/types/interfaces/site-tool-eml-viewer'
import { SITE_TOOL_EMAIL_TEXT_TYPE } from '@/constants/site-tool-email'
import { EmailText } from '@/components/site/tools/email-text'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { m } from '@repo/messages/paraglide/messages'
import { TextAlignLeft } from '@phosphor-icons/react'
import { htmlEmailText } from '@/lib/html-email-text'
import { saveFile } from '@repo/ui/lib/save-file'
import { useMemo } from 'react'

export function EmlViewerText({ report }: EmlViewerReportProps) {
  const { message, scan } = report
  const text = useMemo(() => message.text ?? (scan ? htmlEmailText(scan) : ''), [message, scan])

  if (!text) {
    return (
      <EmptySlot
        icon={TextAlignLeft}
        title={m['site.tools.emlViewer.text.emptyTitle']()}
        description={m['site.tools.emlViewer.text.emptyLine']()}
      />
    )
  }

  return (
    <EmailText
      text={text}
      label={m['site.tools.emlViewer.viewText']()}
      note={message.text === null ? m['site.tools.emlViewer.text.made']() : undefined}
      copy={m['site.tools.emlViewer.text.copy']()}
      save={m['site.tools.emlViewer.text.save']()}
      onSave={() =>
        saveFile(
          new Blob([text], { type: SITE_TOOL_EMAIL_TEXT_TYPE }),
          m['site.tools.emlViewer.text.file'](),
        )
      }
    />
  )
}
