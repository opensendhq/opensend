import { TEMPLATE_ALL_KINDS } from '@/constants/templates'
import { siteTemplateCategories, templateCategoryLabel, templateCategoryPath } from '@/lib/templates'
import type { TemplatesIndexPageProps } from '@/types/interfaces/templates'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { ChoiceLinks } from '@repo/ui/components/choice-links'

export function TemplateKinds({ category }: TemplatesIndexPageProps) {
  return (
    <ChoiceLinks
      aria-label={m['templates.browse']()}
      items={[
        { value: TEMPLATE_ALL_KINDS, label: m['templates.all'](), href: APP_PATHS.TEMPLATES },
        ...siteTemplateCategories().map((entry) => ({
          value: entry,
          label: templateCategoryLabel(entry),
          href: templateCategoryPath(entry),
        })),
      ]}
      value={category ?? TEMPLATE_ALL_KINDS}
      listClassName="gap-2"
    />
  )
}
