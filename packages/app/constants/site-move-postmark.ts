import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { DOCS_PAGE_POSTMARK } from '@/constants/docs-pages-postmark'
import type { SiteMove } from '@/types/interfaces/site-move'
import { Code, FileCode } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_MOVE_POSTMARK: SiteMove = {
  head: DOCS_MOVE_HEADS.POSTMARK,
  page: DOCS_PAGE_POSTMARK,
  before: 'postmark-before.mjs',
  after: 'after.mjs',
  scripts: ['postmark-suppressions.mjs', 'postmark-templates.mjs'],
  lead: () => m['site.movePostmark.heroLead'](),
  rest: () => m['site.movePostmark.heroRest'](),
  facts: [
    {
      id: 'call',
      icon: Code,
      title: () => m['site.movePostmark.factCallTitle'](),
      line: () => m['site.movePostmark.factCallLine'](),
    },
    {
      id: 'scripts',
      icon: FileCode,
      title: () => m['site.movePostmark.factScriptsTitle'](),
      line: () => m['site.movePostmark.factScriptsLine'](),
    },
  ],
  questions: () => [
    { q: m['site.movePostmark.questionStreams'](), a: m['site.movePostmark.answerStreams']() },
    { q: m['site.movePostmark.questionLayouts'](), a: m['site.movePostmark.answerLayouts']() },
    { q: m['site.movePostmark.questionApart'](), a: m['site.movePostmark.answerApart']() },
  ],
}
