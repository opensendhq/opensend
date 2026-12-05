import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { DESIGN_SYSTEM_SITE_QUESTIONS } from '@/constants/design-system-site'
import { FaqList } from '@repo/ui/components/faq-list'

export function DesignSystemSiteQuestions() {
  return (
    <>
      <DesignSystemExample
        title="Question list" uses={['faq-list']}
        note="<FaqList items twoColumn>"
        bodyClassName="grid gap-10"
      >
        <FaqList items={DESIGN_SYSTEM_SITE_QUESTIONS} />
        <FaqList items={DESIGN_SYSTEM_SITE_QUESTIONS} twoColumn />
      </DesignSystemExample>
      
    </>
  )
}
