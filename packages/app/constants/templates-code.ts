import { SITE_META_LICENSE_FILE } from '@/constants/site-meta'
import type {
  TemplateCodeFaces,
  TemplateCodeFaceSpec,
  TemplateCodePart,
} from '@/types/interfaces/templates'
import type { TemplateCodeFace } from '@/types/types/templates'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'
import { GITHUB_WEB_PATHS } from '@repo/api/constants/vendor-paths'
import { m } from '@repo/messages/paraglide/messages'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'

export const TEMPLATE_CODE_ID: string = 'code'

export const TEMPLATE_CODE_BUILD_FOLDER: string = 'public'

export const TEMPLATE_CODE_GATE_CLASS: string = 'min-h-[24rem]'

export const TEMPLATE_LOOK_PARAM: string = 'look'

export const TEMPLATE_FACE_PARAM: string = 'code'

export const TEMPLATE_CODE_LICENSE_URL: string = `${PRODUCT_REPOSITORY_URL}${fillPath(GITHUB_WEB_PATHS.FILE, { file: SITE_META_LICENSE_FILE })}`

export const TEMPLATE_CODE_SAMPLE: string = 'template'

export const TEMPLATE_CODE_FACES: TemplateCodeFaces = {
  HTML: 'html',
  REACT: 'react',
  TEXT: 'text',
}

export const TEMPLATE_CODE_FACE_ORDER: TemplateCodeFace[] = [
  TEMPLATE_CODE_FACES.HTML,
  TEMPLATE_CODE_FACES.REACT,
  TEMPLATE_CODE_FACES.TEXT,
]

export const TEMPLATE_CODE_FACE_SPECS: Record<TemplateCodeFace, TemplateCodeFaceSpec> = {
  [TEMPLATE_CODE_FACES.HTML]: {
    label: () => m['templates.code.html'](),
    mark: 'html',
    language: CODE_LANGUAGES.HTML,
    fence: 'html',
    suffix: '.html',
    type: 'text/html',
  },
  [TEMPLATE_CODE_FACES.REACT]: {
    label: () => m['templates.code.react'](),
    mark: 'react-email',
    language: CODE_LANGUAGES.TS,
    fence: 'tsx',
    suffix: '.tsx',
    type: 'text/plain',
  },
  [TEMPLATE_CODE_FACES.TEXT]: {
    label: () => m['templates.code.text'](),
    mark: 'text',
    language: CODE_LANGUAGES.TEXT,
    fence: 'text',
    suffix: '.txt',
    type: 'text/plain',
  },
}

export const TEMPLATE_CODE_PARTS: TemplateCodePart[] = [
  { name: (title) => m['templates.code.partHtml']({ title }), language: 'HTML' },
  { name: (title) => m['templates.code.partReact']({ title }), language: 'TypeScript' },
]
