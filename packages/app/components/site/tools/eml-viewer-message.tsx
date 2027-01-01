import type { EmlViewerReportProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EmlViewerText } from '@/components/site/tools/eml-viewer-text'
import { EmailView } from '@/components/site/tools/email-view'
import { emlPictures } from '@/lib/eml-pictures'
import { useMemo } from 'react'

export function EmlViewerMessage({ report }: EmlViewerReportProps) {
  const { message, blocked } = report
  const pictures = useMemo(() => emlPictures(message.files), [message])

  return message.html === null ? (
    <EmlViewerText report={report} />
  ) : (
    <EmailView html={message.html} pictures={pictures} blocked={blocked} />
  )
}
