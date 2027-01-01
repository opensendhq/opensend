import { docsNote } from '@/constants/docs'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { siteServicesNext } from '@/constants/site-services'
import type { DocsNoteBlock } from '@/types/interfaces/docs'

export const docsServerSince = (version: string): string =>
  siteServerHas(version) ? `Since ${version}` : `From ${version}, which is not out yet`

export const docsServerFrom = (version: string): string => {
  const from = `From version ${version} of a server of your own`
  return siteServerHas(version) ? from : `${from}, which is not out yet`
}

export const docsServerSinceNote = (version: string): DocsNoteBlock =>
  docsNote(
    siteServerHas(version)
      ? `This way is in the server since ${version}.`
      : `This way comes with version ${version} of the server, which is not out yet. <changelogServer>The changelog of the server</changelogServer> says when it is. Until then it cannot be chosen.`,
  )

export const docsServerNext = (version: string): string =>
  siteServerHas(version)
    ? ''
    : ` This way comes with version ${version} of the server, which is not out yet.`

export const docsServicesSoon = (): string => {
  const names = siteServicesNext()
  return names ? ` The next version of the server adds ${names}.` : ''
}
