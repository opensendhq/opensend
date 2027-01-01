import { EML_VIEWER_SAVE_TYPE, EML_VIEWER_SOURCE_MOST } from '@/constants/site-tool-eml-viewer'
import type { EmlViewerSourceProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EmailText } from '@/components/site/tools/email-text'
import { m } from '@repo/messages/paraglide/messages'
import { saveFile } from '@repo/ui/lib/save-file'
import { formatBytes } from '@repo/ui/lib/files'
import { guessedText } from '@/lib/text-bytes'
import { emlSaveName } from '@/lib/eml-viewer'
import { useMemo } from 'react'

export function EmlViewerSource({ message, name }: EmlViewerSourceProps) {
  const { bytes, subject } = message
  const text = useMemo(() => guessedText(bytes.subarray(0, EML_VIEWER_SOURCE_MOST)), [bytes])
  const isLong = bytes.length > EML_VIEWER_SOURCE_MOST

  return (
    <EmailText
      text={text}
      label={m['site.tools.emlViewer.viewSource']()}
      note={
        isLong
          ? m['site.tools.emlViewer.source.long']({ size: formatBytes(EML_VIEWER_SOURCE_MOST) })
          : undefined
      }
      copy={isLong ? undefined : m['site.tools.emlViewer.source.copy']()}
      save={m['site.tools.emlViewer.source.save']()}
      onSave={() =>
        saveFile(new Blob([bytes], { type: EML_VIEWER_SAVE_TYPE }), emlSaveName(name, subject))
      }
    />
  )
}
