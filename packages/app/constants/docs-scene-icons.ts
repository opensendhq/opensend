import { DOCS_SCENE_MARKS } from '@/constants/docs-scenes'
import type { DocsSceneMark } from '@/types/types/docs'
import { Copy, Globe, PencilSimpleLine, SealCheck } from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'

export const DOCS_SCENE_MARK_ICONS: Record<DocsSceneMark, Icon> = {
  [DOCS_SCENE_MARKS.ADD_DOMAIN]: Globe,
  [DOCS_SCENE_MARKS.CREATE_SUBMIT]: PencilSimpleLine,
  [DOCS_SCENE_MARKS.DNS_RECORDS]: Copy,
  [DOCS_SCENE_MARKS.CHECK_DOMAIN]: SealCheck,
}
