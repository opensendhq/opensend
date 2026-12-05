import { starterPreviewTitle } from '@/constants/dashboard-starters'
import type { DashboardTemplateThumbProps } from '@/types/interfaces/dashboard-lists'
import { EmailThumb } from '@repo/ui/components/email-thumb'
import { useInView } from '@repo/ui/hooks/use-in-view'

export function DashboardTemplateThumb({ template }: DashboardTemplateThumbProps) {
  const { ref, inView } = useInView()
  const drawn = inView && template.html.trim() !== ''

  return (
    <div ref={ref} className="flex w-full self-stretch">
      <EmailThumb
        layout={template.layout}
        html={drawn ? template.html : undefined}
        title={starterPreviewTitle(template.name)}
      />
    </div>
  )
}
