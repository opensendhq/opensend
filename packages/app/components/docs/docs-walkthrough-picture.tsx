import { DocsSceneDomain } from '@/components/docs/docs-scene-domain'
import { DocsSceneDomainAdd } from '@/components/docs/docs-scene-domain-add'
import { DocsSceneDomains } from '@/components/docs/docs-scene-domains'
import { DOCS_SCENES } from '@/constants/docs-scenes'
import type { DocsWalkthroughPictureProps } from '@/types/interfaces/docs'

export function DocsWalkthroughPicture({ scene, mark, step }: DocsWalkthroughPictureProps) {
  if (scene === DOCS_SCENES.DOMAIN_ADD) return <DocsSceneDomainAdd mark={mark} step={step} />
  if (scene === DOCS_SCENES.DOMAIN_PENDING) {
    return <DocsSceneDomain mark={mark} step={step} verified={false} />
  }
  if (scene === DOCS_SCENES.DOMAIN_VERIFIED) {
    return <DocsSceneDomain mark={mark} step={step} verified />
  }
  return <DocsSceneDomains mark={mark} step={step} />
}
