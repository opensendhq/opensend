import { DashboardApiLead } from '@/components/dashboard/dashboard-api-lead'
import { DocsBlocks } from '@/components/docs/docs-blocks'
import {
  DASHBOARD_API_GUIDE_CLASS,
  DASHBOARD_API_GUIDE_HEADING_CLASS,
  DASHBOARD_API_GUIDE_SECTION_CLASS,
} from '@/constants/dashboard-api'
import { dashboardApiOpenOutside } from '@/lib/dashboard-api-links'
import type { DashboardApiGuideProps } from '@/types/interfaces/design-system-api'

export function DashboardApiGuide({ guide }: DashboardApiGuideProps) {
  return (
    <>
      <DashboardApiLead lead={guide} />
      <div className={DASHBOARD_API_GUIDE_CLASS} onClickCapture={dashboardApiOpenOutside}>
        {guide.sections.map((section) => (
          <section key={section.id} className={DASHBOARD_API_GUIDE_SECTION_CLASS}>
            <h4 className={DASHBOARD_API_GUIDE_HEADING_CLASS}>{section.title}</h4>
            <DocsBlocks blocks={section.blocks} />
          </section>
        ))}
      </div>
    </>
  )
}
