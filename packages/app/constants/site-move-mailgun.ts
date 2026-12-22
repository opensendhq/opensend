import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { DOCS_PAGE_MAILGUN } from '@/constants/docs-pages-mailgun'
import type { SiteMove } from '@/types/interfaces/site-move'
import { Code, FileCode } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_MOVE_MAILGUN: SiteMove = {
  head: DOCS_MOVE_HEADS.MAILGUN,
  page: DOCS_PAGE_MAILGUN,
  before: 'mailgun-before.mjs',
  after: 'after.mjs',
  scripts: ['mailgun-suppressions.mjs', 'mailgun-templates.mjs', 'mailgun-lists.mjs'],
  lead: () => m['site.moveMailgun.heroLead'](),
  rest: () => m['site.moveMailgun.heroRest'](),
  facts: [
    {
      id: 'call',
      icon: Code,
      title: () => m['site.moveMailgun.factCallTitle'](),
      line: () => m['site.moveMailgun.factCallLine'](),
    },
    {
      id: 'scripts',
      icon: FileCode,
      title: () => m['site.moveMailgun.factScriptsTitle'](),
      line: () => m['site.moveMailgun.factScriptsLine'](),
    },
  ],
  questions: () => [
    { q: m['site.moveMailgun.questionDomains'](), a: m['site.moveMailgun.answerDomains']() },
    { q: m['site.moveMailgun.questionTags'](), a: m['site.moveMailgun.answerTags']() },
    { q: m['site.moveMailgun.questionRoutes'](), a: m['site.moveMailgun.answerRoutes']() },
  ],
}
