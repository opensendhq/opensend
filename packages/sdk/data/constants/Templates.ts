export interface TemplateEngines {
  BLOCKS: 'blocks'
  HTML: 'html'
}

export const TEMPLATE_ENGINES: TemplateEngines = {
    BLOCKS: 'blocks',
    HTML: 'html'
}

export interface TemplateStatuses {
  DRAFT: 'draft'
  ACTIVE: 'active'
  ARCHIVED: 'archived'
}

export const TEMPLATE_STATUSES: TemplateStatuses = {
    DRAFT: 'draft',
    ACTIVE: 'active',
    ARCHIVED: 'archived'
}

export interface TemplateCategories {
  ACCOUNT: 'account'
  COMMERCE: 'commerce'
  NOTIFY: 'notify'
  MARKETING: 'marketing'
  EVENTS: 'events'
  HOSPITALITY: 'hospitality'
  HEALTH: 'health'
  EDUCATION: 'education'
  REAL_ESTATE: 'real-estate'
  NONPROFIT: 'nonprofit'
  TRAVEL: 'travel'
  RECRUITING: 'recruiting'
  COMMUNITY: 'community'
}

export const TEMPLATE_CATEGORIES: TemplateCategories = {
    ACCOUNT: 'account',
    COMMERCE: 'commerce',
    NOTIFY: 'notify',
    MARKETING: 'marketing',
    EVENTS: 'events',
    HOSPITALITY: 'hospitality',
    HEALTH: 'health',
    EDUCATION: 'education',
    REAL_ESTATE: 'real-estate',
    NONPROFIT: 'nonprofit',
    TRAVEL: 'travel',
    RECRUITING: 'recruiting',
    COMMUNITY: 'community'
}

export interface TemplateStyles {
    MINIMAL: 'minimal'
    MODERN: 'modern'
    BOLD: 'bold'
    CLASSIC: 'classic'
    DARK: 'dark'
    SOFT: 'soft'
}

export const TEMPLATE_STYLES: TemplateStyles = {
    MINIMAL: 'minimal',
    MODERN: 'modern',
    BOLD: 'bold',
    CLASSIC: 'classic',
    DARK: 'dark',
    SOFT: 'soft'
}

export interface TemplateSorts {
  UPDATED_NEWEST: 'updated-newest'
  UPDATED_OLDEST: 'updated-oldest'
  CREATED_NEWEST: 'created-newest'
  CREATED_OLDEST: 'created-oldest'
  NAME: 'name'
  NAME_REVERSED: 'name-reversed'
}

export const TEMPLATE_SORTS: TemplateSorts = {
    UPDATED_NEWEST: 'updated-newest',
    UPDATED_OLDEST: 'updated-oldest',
    CREATED_NEWEST: 'created-newest',
    CREATED_OLDEST: 'created-oldest',
    NAME: 'name',
    NAME_REVERSED: 'name-reversed'
}

export interface TemplateBlockKinds {
  SECTION: 'Section'
  ROW: 'Row'
  COLUMN: 'Column'
  CONTAINER: 'Container'
  TEXT: 'Text'
  HEADING: 'Heading'
  BUTTON: 'Button'
  LINK: 'Link'
  IMG: 'Img'
  HR: 'Hr'
  MARKDOWN: 'Markdown'
  CODE_BLOCK: 'CodeBlock'
  CODE_INLINE: 'CodeInline'
}

export const TEMPLATE_BLOCK_KINDS: TemplateBlockKinds = {
    SECTION: 'Section',
    ROW: 'Row',
    COLUMN: 'Column',
    CONTAINER: 'Container',
    TEXT: 'Text',
    HEADING: 'Heading',
    BUTTON: 'Button',
    LINK: 'Link',
    IMG: 'Img',
    HR: 'Hr',
    MARKDOWN: 'Markdown',
    CODE_BLOCK: 'CodeBlock',
    CODE_INLINE: 'CodeInline'
}

export interface TemplateFontFormats {
  WOFF2: 'woff2'
  WOFF: 'woff'
  TRUETYPE: 'truetype'
  OPENTYPE: 'opentype'
  EMBEDDED_OPENTYPE: 'embedded-opentype'
  SVG: 'svg'
}

export const TEMPLATE_FONT_FORMATS: TemplateFontFormats = {
    WOFF2: 'woff2',
    WOFF: 'woff',
    TRUETYPE: 'truetype',
    OPENTYPE: 'opentype',
    EMBEDDED_OPENTYPE: 'embedded-opentype',
    SVG: 'svg'
}

export interface TemplateFontStyles {
  NORMAL: 'normal'
  ITALIC: 'italic'
  OBLIQUE: 'oblique'
}

export const TEMPLATE_FONT_STYLES: TemplateFontStyles = {
    NORMAL: 'normal',
    ITALIC: 'italic',
    OBLIQUE: 'oblique'
}

export interface TemplateValueKinds {
  TEXT: 'text'
  URL: 'url'
  IMAGE: 'image'
}

export const TEMPLATE_VALUE_KINDS: TemplateValueKinds = {
    TEXT: 'text',
    URL: 'url',
    IMAGE: 'image'
}

export interface TemplateVersionStates {
  DRAFT: 'draft'
  PUBLISHED: 'published'
}

export const TEMPLATE_VERSION_STATES: TemplateVersionStates = {
    DRAFT: 'draft',
    PUBLISHED: 'published'
}

export interface TemplatePreviewWarningCodes {
  UNFILLED_PLACEHOLDER: 'unfilled_placeholder'
}

export const TEMPLATE_PREVIEW_WARNING_CODES: TemplatePreviewWarningCodes = {
    UNFILLED_PLACEHOLDER: 'unfilled_placeholder'
}

export interface TemplateImageTypes {
    PNG: 'image/png'
    JPEG: 'image/jpeg'
    WEBP: 'image/webp'
    GIF: 'image/gif'
    SVG: 'image/svg+xml'
}

export const TEMPLATE_IMAGE_TYPES: TemplateImageTypes = {
    PNG: 'image/png',
    JPEG: 'image/jpeg',
    WEBP: 'image/webp',
    GIF: 'image/gif',
    SVG: 'image/svg+xml'
}