import type { DocsAnchor, DocsSection } from '@/types/interfaces/docs'
import type {
  BlogAuthorId,
  BlogCoverIcon,
  BlogCoverScene,
  BlogPostTags,
  BlogPostTopics,
  BlogTagId,
  BlogTopicId,
} from '@/types/types/blog'
import type { HomepageIcon } from '@/types/types/homepage'
import type { FeatureTone, StickerTilt } from '@repo/ui/types/types/tones'
import type { ReactNode, RefObject } from 'react'

export interface BlogAuthorIds {
  ARTA: 'arta'
  BENJAMIN: 'benjamin'
}

export interface BlogAuthorProfile {
  id: string
  label: () => string
  href: string
  icon: HomepageIcon
}

export interface BlogAuthor {
  id: BlogAuthorId
  name: string
  role: (() => string) | null
  bio: () => string[]
  photo: boolean
  team: boolean
  profiles: BlogAuthorProfile[]
}

export interface BlogTopicIds {
  GUIDES: 'guides'
  COMPARISONS: 'comparisons'
  EXPLAINERS: 'explainers'
  OPEN_SOURCE: 'open-source'
  RESEARCH: 'research'
  RESEND: 'resend'
}

export interface BlogTagIds {
  AI_AGENTS: 'ai-agents'
  AMAZON_SES: 'amazon-ses'
  CLOUDFLARE: 'cloudflare'
  DELIVERABILITY: 'deliverability'
  DNS: 'dns'
  EMAIL_ADDRESSES: 'email-addresses'
  EMAIL_API: 'email-api'
  PRICING: 'pricing'
  SECURITY: 'security'
  SELF_HOSTING: 'self-hosting'
  TESTING: 'testing'
}

export interface BlogGroup {
  id: string
  icon: HomepageIcon
  plain?: boolean
  label: () => string
  title: () => string
  line: () => string
}

export interface BlogTopic extends BlogGroup {
  id: BlogTopicId
}

export interface BlogTag extends BlogGroup {
  id: BlogTagId
}

export interface BlogSharePage {
  title: string
  url: string
}

export interface BlogShareNetwork {
  id: string
  name: string
  icon: HomepageIcon
  address: string
  query: (page: BlogSharePage) => Record<string, string>
}

export interface BlogShareLink {
  id: string
  label: string
  icon: HomepageIcon
  href: string
}

export interface BlogReference {
  title: string
  url: string
  publisher: string
}

export interface BlogSlugs {
  AGENTS: string
  ALTERNATIVES: string
  ANNOUNCEMENT: string
  CLOUDFLARE_EMAIL: string
  DUPLICATES: string
  INTEGRATION_TEST: string
  LOOKALIKES: string
  MAGIC_LINKS: string
  MIGRATION: string
  NOT_FOUND: string
  OPEN_SOURCE: string
  PLATFORM: string
  PRICING: string
  PROMPT_INJECTION: string
  SELF_HOSTED: string
  SES_BOUNCES: string
  SES_DASHBOARDS: string
  SES_PRICING: string
  SES_SANDBOX: string
  STARTUPS: string
  THREE_SERVICES: string
  TWO_KINDS: string
  VALIDATORS: string
  WHAT_IT_IS: string
}

export interface BlogCoverScenes {
  BARS: 'bars'
  CODE: 'code'
  GRID: 'grid'
  HUB: 'hub'
  LANES: 'lanes'
  LINE: 'line'
  STACK: 'stack'
  SWAP: 'swap'
  TALLY: 'tally'
  WINDOW: 'window'
}

export interface BlogCoverSticker {
  id: string
  icon: BlogCoverIcon
  label: () => string
  value: () => string
}

export interface BlogCoverSpec {
  tone: FeatureTone
  scene: BlogCoverScene
  icons: BlogCoverIcon[]
  words: Array<() => string>
  counts?: number[]
  total?: number
  stickers: BlogCoverSticker[]
}

export interface BlogCoverRow {
  id: string
  className: string
}

export interface BlogCoverWindowRow {
  id: string
  dot: string
  line: string
}

export interface BlogCoverCodeLine {
  id: string
  className: string
  tokens: BlogCoverRow[]
}

export interface BlogCoverLane {
  id: string
  className: string
  rows: BlogCoverRow[]
}

export interface BlogCoverStickerSlot {
  className: string
  tilt: StickerTilt
}

export interface BlogPostFacts {
  slug: string
  published: string
  updated?: string
  author: BlogAuthorId
  topics: BlogPostTopics
  tags: BlogPostTags
}

export interface BlogPostHead extends BlogPostFacts {
  title: string
  searchTitle?: string
  description: string
  words: number
  sources: string[]
}

export interface BlogPost extends BlogPostFacts {
  title: () => string
  searchTitle?: () => string
  description: () => string
  cover: BlogCoverSpec
  tldr: () => string[]
  links: Record<string, string>
  sections: () => DocsSection[]
  references: BlogReference[]
}

export interface BlogIndexPageProps {
  topic?: string
  tag?: string
}

export interface BlogTagNavProps {
  className?: string
}

export interface BlogPostArticleProps {
  head: BlogPostHead
  article: RefObject<HTMLElement | null>
}

export interface BlogPostListProps {
  posts: BlogPostHead[]
  heading: string
  aside?: ReactNode
  leads?: boolean
}

export interface BlogPostRowProps {
  post: BlogPostHead
  early?: boolean
}

export interface BlogMetaProps {
  children: ReactNode
}

export interface BlogBylineProps {
  post: BlogPostHead
  className?: string
}

export interface BlogPostAuthorProps {
  post: BlogPostHead
}

export interface BlogShareProps {
  post: BlogPostHead
  stacked?: boolean
  className?: string
}

export interface BlogPostAsideProps {
  post: BlogPostHead
  anchors: DocsAnchor[]
}

export interface BlogTagListProps {
  post: BlogPostHead
}

export interface BlogAuthorPhotoProps {
  author: BlogAuthor
  className?: string
}

export interface BlogAuthorCardProps {
  author: BlogAuthor
}

export interface BlogAuthorLinksProps {
  author: BlogAuthor
  className?: string
}

export interface BlogTldrProps {
  points: string[]
  links: Record<string, string>
}

export interface BlogReferencesProps {
  references: BlogReference[]
}

export interface BlogCoverProps {
  post: BlogPostHead
  lead?: boolean
  early?: boolean
  className?: string
}

export interface BlogCoverArtProps {
  post: BlogPost
  className?: string
}

export interface BlogCoverSceneProps {
  cover: BlogCoverSpec
}

export interface BlogCoverPlateProps {
  className?: string
  children: ReactNode
}

export interface BlogCoverTileProps {
  icon: BlogCoverIcon
  quiet?: boolean
  className?: string
}

export interface BlogCoverRowsProps {
  rows: BlogCoverRow[]
  className?: string
}

export interface BlogMetaInput {
  title: string
  searchTitle?: string
  description: string
  path: string
  kind: string
  image: string | null
  data: BlogStructuredData
}

export interface BlogStructuredData {
  '@context': string
  '@graph': Record<string, unknown>[]
}
