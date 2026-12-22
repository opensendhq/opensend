import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { DOCS_PAGE_MAILCHIMP } from '@/constants/docs-pages-mailchimp'
import type { SiteMove } from '@/types/interfaces/site-move'
import { FileCode, Stack } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_MOVE_MAILCHIMP: SiteMove = {
  head: DOCS_MOVE_HEADS.MAILCHIMP,
  page: DOCS_PAGE_MAILCHIMP,
  before: 'mailchimp-before.mjs',
  after: 'after.mjs',
  scripts: ['mailchimp-rejects.mjs', 'mailchimp-audience.mjs', 'mailchimp-templates.mjs'],
  lead: () => m['site.moveMailchimp.heroLead'](),
  rest: () => m['site.moveMailchimp.heroRest'](),
  facts: [
    {
      id: 'both',
      icon: Stack,
      title: () => m['site.moveMailchimp.factBothTitle'](),
      line: () => m['site.moveMailchimp.factBothLine'](),
    },
    {
      id: 'scripts',
      icon: FileCode,
      title: () => m['site.moveMailchimp.factScriptsTitle'](),
      line: () => m['site.moveMailchimp.factScriptsLine'](),
    },
  ],
  questions: () => [
    { q: m['site.moveMailchimp.questionWhich'](), a: m['site.moveMailchimp.answerWhich']() },
    { q: m['site.moveMailchimp.questionTags'](), a: m['site.moveMailchimp.answerTags']() },
    { q: m['site.moveMailchimp.questionLeft'](), a: m['site.moveMailchimp.answerLeft']() },
    { q: m['site.moveMailchimp.questionClose'](), a: m['site.moveMailchimp.answerClose']() },
  ],
}
