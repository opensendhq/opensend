import { docsNote } from '@/constants/docs'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { siteImageBehind, siteServicesNext } from '@/constants/site-services'
import type { DocsNoteBlock } from '@/types/interfaces/docs'
import { PRODUCT_IMAGE_VERSION } from '@repo/api/constants/server-package'

export const docsServerSince = (version: string): string =>
  siteServerHas(version) ? `Since ${version}` : `From ${version}, which is not out yet`

export const docsServerFrom = (version: string): string => {
  const from = `From version ${version} of a server of your own`
  return siteServerHas(version) ? from : `${from}, which is not out yet`
}

export const docsServerSinceNote = (version: string): DocsNoteBlock => {
  if (!siteServerHas(version)) {
    return docsNote(
      `This way comes with version ${version} of the server, which is not out yet. <changelogServer>The changelog of the server</changelogServer> says when it is. Until then it cannot be chosen.`,
    )
  }
  const since = `This way is in the server since ${version}.`
  return docsNote(
    siteImageBehind(version)
      ? `${since} The image is at ${PRODUCT_IMAGE_VERSION} for now, so to use it today, <selfHostingInstall>install the server without Docker</selfHostingInstall>.`
      : since,
  )
}

export const docsServerNext = (version: string): string =>
  siteServerHas(version)
    ? ''
    : ` This way comes with version ${version} of the server, which is not out yet.`

export const docsServerHolds = (version: string): string =>
  siteServerHas(version)
    ? `This holds since version ${version} of the server.`
    : `This holds from version ${version} of the server, which is not out yet.`

export const docsServicesSoon = (): string => {
  const names = siteServicesNext()
  return names ? ` The next version of the server adds ${names}.` : ''
}
