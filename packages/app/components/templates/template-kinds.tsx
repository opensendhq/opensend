import { TEMPLATE_CHIP_CLASS, TEMPLATE_CHIPS_CLASS } from '@/constants/templates'
import { siteTemplateCategories, templateCategoryLabel, templateCategoryPath } from '@/lib/templates'
import type { TemplatesIndexPageProps } from '@/types/interfaces/templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { PageLink } from '@repo/ui/components/page-link'

export function TemplateKinds({ category }: TemplatesIndexPageProps) {
  return (
    <nav aria-label={m['templates.browse']()}>
      <ul className={TEMPLATE_CHIPS_CLASS}>
        <li>
          <PageLink
            to={APP_PATHS.TEMPLATES}
            aria-current={category ? undefined : 'page'}
            className={TEMPLATE_CHIP_CLASS}
          >
            {m['templates.all']()}
          </PageLink>
        </li>
        {siteTemplateCategories().map((entry) => (
          <li key={entry}>
            <PageLink
              to={templateCategoryPath(entry)}
              aria-current={entry === category ? 'page' : undefined}
              className={TEMPLATE_CHIP_CLASS}
            >
              {templateCategoryLabel(entry)}
            </PageLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
