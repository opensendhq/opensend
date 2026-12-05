import { ApiSections } from '#ui/components/api-sections'
import { ScrollFade } from '#ui/components/scroll-fade'
import { SegmentedTabs, TabsContent } from '#ui/components/segmented-tabs'
import { API_REFERENCE_BODY_CLASS, API_REFERENCE_PANEL_CLASS } from '#ui/constants/api-reference'
import { SEGMENTED_TABS_SIZES } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'
import type { ApiReferenceProps } from '#ui/types/interfaces/api-reference'

export function ApiReference<T extends string>({
  languages,
  language,
  onLanguageChange,
  languageLabel,
  sections,
  copyLabel,
  lead,
  className,
}: ApiReferenceProps<T>) {
  return (
    <SegmentedTabs
      items={languages}
      size={SEGMENTED_TABS_SIZES.COMPACT}
      value={language}
      onValueChange={onLanguageChange}
      aria-label={languageLabel}
      className={cn('flex min-h-0 flex-1 flex-col', className)}
      listClassName="no-scrollbar mx-4 my-3 max-w-[calc(100%-2rem)] shrink-0 overflow-x-auto"
    >
      <TabsContent value={language} className={API_REFERENCE_PANEL_CLASS}>
        <ScrollFade key={language} className={API_REFERENCE_BODY_CLASS}>
          {lead}
          <ApiSections sections={sections} copyLabel={copyLabel} />
        </ScrollFade>
      </TabsContent>
    </SegmentedTabs>
  )
}
