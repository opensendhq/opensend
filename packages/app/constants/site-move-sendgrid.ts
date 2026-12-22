import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { DOCS_PAGE_SENDGRID } from '@/constants/docs-pages-sendgrid'
import type { SiteMove } from '@/types/interfaces/site-move'
import { Code, FileCode } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_MOVE_SENDGRID: SiteMove = {
  head: DOCS_MOVE_HEADS.SENDGRID,
  page: DOCS_PAGE_SENDGRID,
  before: 'sendgrid-before.mjs',
  after: 'after.mjs',
  scripts: ['sendgrid-suppressions.mjs', 'sendgrid-groups.mjs', 'sendgrid-templates.mjs'],
  lead: () => m['site.moveSendgrid.heroLead'](),
  rest: () => m['site.moveSendgrid.heroRest'](),
  facts: [
    {
      id: 'call',
      icon: Code,
      title: () => m['site.moveSendgrid.factCallTitle'](),
      line: () => m['site.moveSendgrid.factCallLine'](),
    },
    {
      id: 'scripts',
      icon: FileCode,
      title: () => m['site.moveSendgrid.factScriptsTitle'](),
      line: () => m['site.moveSendgrid.factScriptsLine'](),
    },
  ],
  questions: () => [
    { q: m['site.moveSendgrid.questionTemplates'](), a: m['site.moveSendgrid.answerTemplates']() },
    { q: m['site.moveSendgrid.questionGroups'](), a: m['site.moveSendgrid.answerGroups']() },
    { q: m['site.moveSendgrid.questionSmtp'](), a: m['site.moveSendgrid.answerSmtp']() },
  ],
}
