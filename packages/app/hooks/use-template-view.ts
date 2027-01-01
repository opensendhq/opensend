import {
  TEMPLATE_CODE_FACE_ORDER,
  TEMPLATE_CODE_FACES,
  TEMPLATE_FACE_PARAM,
  TEMPLATE_LOOK_PARAM,
} from '@/constants/templates-code'
import { siteTemplateLooks } from '@/lib/templates'
import type { TemplateView } from '@/types/interfaces/templates'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import { useHydrated } from '@repo/ui/hooks/use-hydrated'
import { useSearchParams } from 'react-router'

export function useTemplateView(template: DashboardSiteTemplate): TemplateView {
  const [params, setParams] = useSearchParams()
  const hydrated = useHydrated()
  const asked = (name: string): string | null => (hydrated ? params.get(name) : null)

  const change = (name: string, value: string, usual: string) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value === usual) next.delete(name)
        else next.set(name, value)
        return next
      },
      { replace: true, preventScrollReset: true },
    )

  return {
    look:
      siteTemplateLooks().find((entry) => entry === asked(TEMPLATE_LOOK_PARAM)) ?? template.style,
    face:
      TEMPLATE_CODE_FACE_ORDER.find((entry) => entry === asked(TEMPLATE_FACE_PARAM)) ??
      TEMPLATE_CODE_FACES.HTML,
    changeLook: (look) => change(TEMPLATE_LOOK_PARAM, look, template.style),
    changeFace: (face) => change(TEMPLATE_FACE_PARAM, face, TEMPLATE_CODE_FACES.HTML),
  }
}
