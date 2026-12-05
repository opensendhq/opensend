import { HOMEPAGE_QUESTION_GROUP_HEAD_CLASS } from '@/constants/homepage-questions'
import { STRIP_LABEL_CLASS, TONE_TILE_GROUP_CLASS } from '@repo/ui/constants/tones'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_SECTION_IDS } from '@/constants/homepage'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { homepageQuestionGroups } from '@/lib/homepage-questions'
import { ToneTile } from '@repo/ui/components/tone-tile'
import { SITE_MARKDOWN_SKIP } from '@/constants/scripts'
import { FaqList } from '@repo/ui/components/faq-list'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

export function HomepageQuestionGroups() {
  const groups = homepageQuestionGroups()

  return (
    <HomepageSection id={HOMEPAGE_SECTION_IDS.QUESTIONS} className="bg-border grid gap-px">
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.QUESTIONS}
        lead={m['homepage.questions.lead']()}
        rest={m['homepage.questions.rest']()}
        className="bg-background"
      />
      <div className="bg-border grid gap-px md:grid-cols-2">
        {groups.map((group) => (
          <div
            key={group.id}
            data-tone={group.tone}
            className={cn(
              HOMEPAGE_INSET_CLASS,
              TONE_TILE_GROUP_CLASS,
              'bg-background min-w-0 py-10 lg:py-12',
            )}
          >
            <h3 className={cn(STRIP_LABEL_CLASS, HOMEPAGE_QUESTION_GROUP_HEAD_CLASS)}>
              <ToneTile icon={group.icon} tone={group.tone} lively />
              {group.title()}
              <span
                {...SITE_MARKDOWN_SKIP}
                className="text-muted-foreground ml-auto font-normal normal-case tracking-normal"
              >
                {m['homepage.questions.groupCount']({
                  count: homepageCount(group.items.length),
                })}
              </span>
            </h3>
            <FaqList items={group.items} className="mt-5" />
          </div>
        ))}
      </div>
    </HomepageSection>
  )
}
