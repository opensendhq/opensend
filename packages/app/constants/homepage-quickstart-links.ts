import { DOCS_GUIDE_HEADS, DOCS_GUIDE_PAGES } from '@/constants/docs-guide-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import type { DocsGuideHead } from '@/types/interfaces/docs'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import { SquaresFour } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

const guidePath = (slug: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic: slug })

export const HOMEPAGE_LINK_QUICKSTARTS: HomepageSiteLink = {
  id: DOCS_HEADS.QUICKSTARTS.slug,
  name: () => m['homepage.menu.quickstartsAll']({ count: DOCS_GUIDE_PAGES.length }),
  title: () => DOCS_HEADS.QUICKSTARTS.title,
  lede: () => m['homepage.pages.quickstartsLede'](),
  icon: SquaresFour,
  to: guidePath(DOCS_HEADS.QUICKSTARTS.slug),
}

export const HOMEPAGE_QUICKSTART_SHORT_NAMES: Record<string, string> = {
  [DOCS_GUIDE_HEADS.CLOUDFLARE_WORKERS.slug]: 'Cloudflare',
}

export const HOMEPAGE_QUICKSTART_HEADS: DocsGuideHead[] = [
  DOCS_GUIDE_HEADS.NODEJS,
  DOCS_GUIDE_HEADS.PYTHON,
  DOCS_GUIDE_HEADS.GO,
  DOCS_GUIDE_HEADS.RUBY,
  DOCS_GUIDE_HEADS.PHP,
  DOCS_GUIDE_HEADS.JAVA,
  DOCS_GUIDE_HEADS.DOTNET,
  DOCS_GUIDE_HEADS.RUST,
  DOCS_GUIDE_HEADS.ELIXIR,
  DOCS_GUIDE_HEADS.BUN,
  DOCS_GUIDE_HEADS.NEXTJS,
  DOCS_GUIDE_HEADS.REACT_ROUTER,
  DOCS_GUIDE_HEADS.NUXT,
  DOCS_GUIDE_HEADS.LARAVEL,
  DOCS_GUIDE_HEADS.RAILS,
  DOCS_GUIDE_HEADS.DJANGO,
  DOCS_GUIDE_HEADS.CLOUDFLARE_WORKERS,
  DOCS_GUIDE_HEADS.AWS_LAMBDA,
  DOCS_GUIDE_HEADS.SUPABASE,
]

export const HOMEPAGE_QUICKSTART_LINKS: HomepageSiteLink[] = [
  ...HOMEPAGE_QUICKSTART_HEADS.map((head) => ({
    id: `quickstart-${head.slug}`,
    name: () => HOMEPAGE_QUICKSTART_SHORT_NAMES[head.slug] ?? head.label,
    title: () => head.title,
    lede: () => m['homepage.pages.quickstartLede']({ name: head.label }),
    mark: head.mark,
    to: guidePath(head.slug),
    parent: HOMEPAGE_LINK_QUICKSTARTS,
  })),
  HOMEPAGE_LINK_QUICKSTARTS,
]
