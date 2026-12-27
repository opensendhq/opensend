import {
  DASHBOARD_DOMAIN_ADD_DESCRIPTION,
  DASHBOARD_DOMAIN_ADD_TITLE,
} from '@/constants/dashboard-domain-copy'
import { DocsSceneDomainsPage } from '@/components/docs/docs-scene-domains-page'
import { DOCS_SCENE_FIELD_VALUES, DOCS_SCENES } from '@/constants/docs-scenes'
import { DASHBOARD_DOMAIN_FIELDS } from '@/constants/dashboard-domain-lists'
import { DocsSceneCreate } from '@/components/docs/docs-scene-create'
import type { DocsSceneDomainAddProps } from '@/types/types/docs'
import { useMemo } from 'react'

export function DocsSceneDomainAdd({ mark, step }: DocsSceneDomainAddProps) {
  const domainFields = useMemo(() => DASHBOARD_DOMAIN_FIELDS(), [])
  return (
    <DocsSceneCreate
      scene={DOCS_SCENES.DOMAIN_ADD}
      title={DASHBOARD_DOMAIN_ADD_TITLE()}
      description={DASHBOARD_DOMAIN_ADD_DESCRIPTION()}
      submitLabel={DASHBOARD_DOMAIN_ADD_TITLE()}
      fields={domainFields}
      values={DOCS_SCENE_FIELD_VALUES}
      page={<DocsSceneDomainsPage mark={mark} step={step} />}
      mark={mark}
      step={step}
    />
  )
}
