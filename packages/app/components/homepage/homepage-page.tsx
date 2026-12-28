import { HomepageAgents } from '@/components/homepage/homepage-agents'
import { HomepageAi } from '@/components/homepage/homepage-ai'
import { HomepageClosing } from '@/components/homepage/homepage-closing'
import { HomepageDevelopers } from '@/components/homepage/homepage-developers'
import { HomepageDivider } from '@/components/homepage/homepage-divider'
import { HomepageFeatures } from '@/components/homepage/homepage-features'
import { HomepageFrame } from '@/components/homepage/homepage-frame'
import { HomepageHero } from '@/components/homepage/homepage-hero'
import { HomepageInboxes } from '@/components/homepage/homepage-inboxes'
import { HomepageOpenSource } from '@/components/homepage/homepage-open-source'
import { HomepagePrice } from '@/components/homepage/homepage-price'
import { HomepageQuestionGroups } from '@/components/homepage/homepage-question-groups'
import { HomepageSelfHost } from '@/components/homepage/homepage-self-host'
import { HomepageSend } from '@/components/homepage/homepage-send'
import { HomepageShowcase } from '@/components/homepage/homepage-showcase'
import { HomepageTemplates } from '@/components/homepage/homepage-templates'
import { HomepageWorksOn } from '@/components/homepage/homepage-works-on'

export function HomepagePage() {
  return (
    <HomepageFrame>
      <HomepageHero />
      <HomepageWorksOn />
      <HomepageDivider />
      <HomepageSend />
      <HomepageInboxes />
      <HomepageTemplates />
      <HomepageDivider />
      <HomepageAi />
      <HomepageAgents />
      <HomepageDevelopers />
      <HomepageShowcase />
      <HomepageFeatures />
      <HomepagePrice />
      <HomepageOpenSource />
      <HomepageDivider />
      <HomepageSelfHost />
      <HomepageDivider />
      <HomepageQuestionGroups />
      <HomepageClosing />
    </HomepageFrame>
  )
}
