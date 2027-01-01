import type { HtmlCheckerReportProps } from '@/types/interfaces/site-tool-html-email-checker'
import { SITE_TOOL_EMAIL_TEXT_TYPE } from '@/constants/site-tool-email'
import { EmailText } from '@/components/site/tools/email-text'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { m } from '@repo/messages/paraglide/messages'
import { TextAlignLeft } from '@phosphor-icons/react'
import { htmlEmailText } from '@/lib/html-email-text'
import { saveFile } from '@repo/ui/lib/save-file'
import { useMemo } from 'react'

export function HtmlEmailCheckerText({ report }: HtmlCheckerReportProps) {
  const text = useMemo(() => htmlEmailText(report.scan), [report])

  if (!text) {
    return (
      <EmptySlot
        icon={TextAlignLeft}
        title={m['site.tools.htmlEmailChecker.text.emptyTitle']()}
        description={m['site.tools.htmlEmailChecker.text.emptyLine']()}
      />
    )
  }

  return (
    <EmailText
      text={text}
      label={m['site.tools.htmlEmailChecker.text.label']()}
      note={m['site.tools.htmlEmailChecker.text.line']()}
      copy={m['site.tools.htmlEmailChecker.text.copy']()}
      save={m['site.tools.htmlEmailChecker.text.save']()}
      onSave={() =>
        saveFile(
          new Blob([text], { type: SITE_TOOL_EMAIL_TEXT_TYPE }),
          m['site.tools.htmlEmailChecker.text.file'](),
        )
      }
    />
  )
}
