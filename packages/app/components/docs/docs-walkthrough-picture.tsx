import { DOCS_SCENE_PICTURES } from '@/constants/docs-scene-pictures'
import type { DocsWalkthroughPictureProps } from '@/types/interfaces/docs'

export function DocsWalkthroughPicture({ scene, mark, step }: DocsWalkthroughPictureProps) {
  const Picture = DOCS_SCENE_PICTURES[scene]

  return <Picture scene={scene} mark={mark} step={step} />
}
