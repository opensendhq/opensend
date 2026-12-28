import { dashboardAttachmentsOf } from '@/lib/dashboard-files'
import { newId } from '@/lib/page-ids'
import type {
  DashboardComingFile,
  DashboardPickedFile,
} from '@/types/interfaces/dashboard-composer'
import type { DashboardApiDraft } from '@/types/types/dashboard-api'
import type { DashboardLetterFile } from '@/types/types/dashboard-letter'

export const comingFrom = (files: readonly DashboardPickedFile[]): DashboardComingFile[] =>
  files.map(({ file, contentId }) => ({ file, contentId, key: newId() }))

export const lettersFileOf = async ({
  file,
  contentId,
}: DashboardPickedFile): Promise<DashboardLetterFile | null> => {
  const [content] = (await dashboardAttachmentsOf([file]).catch(() => undefined)) ?? []
  return content ? { ...content, contentId: contentId ?? undefined } : null
}

export const landedIn = (
  { attachments }: DashboardApiDraft,
  files: readonly DashboardPickedFile[],
): boolean => {
  const last = attachments.slice(-files.length)
  return files.every(({ file, contentId }, index) => {
    const held = last[index]
    return held?.filename === file.name && held.size === file.size && held.contentId === contentId
  })
}
