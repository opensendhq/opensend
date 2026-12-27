import { docsNote } from '@/constants/docs'
import { siteNpmRelease } from '@/constants/site-changelog-npm'
import { SITE_CHANGELOG_TRACKS } from '@/constants/site-changelog-sets'
import type { DocsBlock } from '@/types/types/docs'

export const docsCliNotOut = (): DocsBlock[] =>
  siteNpmRelease(SITE_CHANGELOG_TRACKS.CLI)
    ? []
    : [
        docsNote(
          'The command line is not on npm yet. <changelogCli>Its changelog</changelogCli> says when it is out.',
        ),
      ]
