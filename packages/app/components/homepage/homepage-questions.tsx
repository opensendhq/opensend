import { HomepageIntro } from '@/components/homepage/homepage-intro'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { HOMEPAGE_SECTION_IDS } from '@/constants/homepage'
import { HOMEPAGE_QUESTIONS } from '@/constants/homepage-questions'
import type { HomepageQuestionsProps } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'
import { FaqList } from '@repo/ui/components/faq-list'

export function HomepageQuestions({ lead, rest, items }: HomepageQuestionsProps) {
  return (
    <HomepageSection
      id={HOMEPAGE_SECTION_IDS.QUESTIONS}
      className="bg-border grid gap-px lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <HomepageIntro
        section={HOMEPAGE_SECTION_IDS.QUESTIONS}
        lead={lead ?? m['homepage.questions.lead']()}
        rest={rest ?? m['homepage.questions.rest']()}
        className="bg-background"
      />
      <div className="bg-background px-6 py-8 sm:px-10 lg:py-14">
        <FaqList items={items ?? HOMEPAGE_QUESTIONS()} />
      </div>
    </HomepageSection>
  )
}
