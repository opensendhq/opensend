import type { DocsAnchor, DocsSection } from '@/types/interfaces/docs'
import type {
  BlogAuthorId,
  BlogCoverIcon,
  BlogCoverScene,
  BlogPostTopics,
  BlogTopicId,
} from '@/types/types/blog'
import type { HomepageIcon } from '@/types/types/homepage'
import type { FeatureTone, StickerTilt } from '@repo/ui/types/types/tones'
import type { ReactNode } from 'react'

export interface BlogAuthorIds {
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
  profiles: BlogAuthorProfile[]
}

export interface BlogTopicIds {
  GUIDES: 'guides'
  COMPARISONS: 'comparisons'
  EXPLAINERS: 'explainers'
  OPEN_SOURCE: 'open-source'
  RESEND: 'resend'
}

export interface BlogTopic {
  id: BlogTopicId
  icon: HomepageIcon
  label: () => string
  title: () => string
  line: () => string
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
  MIGRATION: string
  OPEN_SOURCE: string
  PLATFORM: string
  PRICING: string
  SELF_HOSTED: string
  TWO_KINDS: string
  WHAT_IT_IS: string
}

export interface BlogCoverScenes {
  BARS: 'bars'
  CODE: 'code'
  GRID: 'grid'
  HUB: 'hub'
  LANES: 'lanes'
  STACK: 'stack'
  SWAP: 'swap'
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

export interface BlogPost {
  slug: string
  title: () => string
  description: () => string
  published: string
  updated?: string
  author: BlogAuthorId
  topics: BlogPostTopics
  cover: BlogCoverSpec
  tldr: () => string[]
  links: Record<string, string>
  sections: () => DocsSection[]
  references: BlogReference[]
}

export interface BlogIndexPageProps {
  topic?: string
}

export interface BlogPostListProps {
  posts: BlogPost[]
  heading: string
  aside?: ReactNode
}

export interface BlogPostRowProps {
  post: BlogPost
}

export interface BlogMetaProps {
  children: ReactNode
}

export interface BlogBylineProps {
  post: BlogPost
  className?: string
}

export interface BlogPostAuthorProps {
  post: BlogPost
}

export interface BlogShareProps {
  post: BlogPost
  titled?: boolean
  className?: string
}

export interface BlogPostAsideProps {
  post: BlogPost
  anchors: DocsAnchor[]
}

export interface BlogTopicTagProps {
  topic: BlogTopic
}

export interface BlogTopicNavProps {
  topic: BlogTopic | null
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
  post: BlogPost
  lead?: boolean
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
