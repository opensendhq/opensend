import type { EmlViewerFilesProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EML_GMAIL_FILES_URL, EML_OUTLOOK_FILES_URL } from '@/constants/eml-files'
import { EmlViewerFile } from '@/components/site/tools/eml-viewer-file'
import { EmptySlot } from '@repo/ui/components/empty-slot'
import { MoreLink } from '@repo/ui/components/more-link'
import { m } from '@repo/messages/paraglide/messages'
import { Paperclip } from '@phosphor-icons/react'
import { EML_RISKS } from '@/constants/eml'

export function EmlViewerFiles({ files, onOpen }: EmlViewerFilesProps) {
  if (files.length === 0) {
    return (
      <EmptySlot
        icon={Paperclip}
        title={m['site.tools.emlViewer.files.emptyTitle']()}
        description={m['site.tools.emlViewer.files.emptyLine']()}
      />
    )
  }

  const isBlocked = files.some(({ risks }) => risks.includes(EML_RISKS.BLOCKED))

  return (
    <div className="grid grid-cols-1 gap-4">
      <ul aria-label={m['site.tools.emlViewer.viewFiles']()} className="divide-y">
        {files.map((file) => (
          <EmlViewerFile key={file.id} file={file} onOpen={onOpen} />
        ))}
      </ul>
      <p className="text-muted-foreground text-[13px] leading-5">
        {m['site.tools.emlViewer.files.note']()}
      </p>
      {isBlocked ? (
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <MoreLink to={EML_GMAIL_FILES_URL} external>
            {m['site.tools.emlViewer.files.gmail']()}
          </MoreLink>
          <MoreLink to={EML_OUTLOOK_FILES_URL} external>
            {m['site.tools.emlViewer.files.outlook']()}
          </MoreLink>
        </div>
      ) : null}
    </div>
  )
}
