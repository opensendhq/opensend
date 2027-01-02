import { BLOG_COVER_SEED_SPAN, BLOG_COVER_SEED_STEP } from '@/constants/blog-covers'
import { BLOG_AUTHORS } from '@/constants/blog-authors'
import { BLOG_TAGS } from '@/constants/blog-tags'
import { BLOG_TOPICS } from '@/constants/blog-topics'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import {
  DOCS_DOCUMENTATION_TAB,
  DOCS_NAV,
  DOCS_NAV_PAGES,
  DOCS_REFERENCE_TAB,
  docsPagePath,
  docsResourcePath,
} from '@/constants/docs-nav'
import { HOMEPAGE_LINK_QUICKSTARTS } from '@/constants/homepage-quickstart-links'
import {
  HOMEPAGE_BUILT_FOR_LINKS,
  HOMEPAGE_SITE_MENUS,
  HOMEPAGE_SITE_PAGES,
} from '@/constants/homepage-site'
import {
  SITE_CHANGELOG_TRACK_LINKS,
  SITE_CHANGELOG_UNPICTURED,
} from '@/constants/site-changelog-sets'
import { SITE_DESCRIPTION_SENTENCE_END } from '@/constants/site-description'
import { SITE_SENDING_WAYS, siteSendingWayOut } from '@/constants/site-sending'
import { SITE_TOOL_LINKS, SITE_TOOLS_HUB } from '@/constants/site-tools'
import type { BlogGroup } from '@/types/interfaces/blog'
import type { DocsPageHead } from '@/types/interfaces/docs'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import {
  SHARE_CARD_GUIDE_PATHS,
  SHARE_CARD_TOOL_PATHS,
  SHARE_CARD_RETIRED_LINKS,
  SHARE_CARD_LAST_PATHS,
  SHARE_CARD_LEDE_MAX,
  SHARE_CARD_TONES,
} from '@/constants/site-share'
import { docsPlain } from '@/lib/docs-plain'
import { shareCardId } from '@/lib/site-share-picture'
import { siteTemplateLooks, siteTemplates } from '@/lib/templates'
import type { ShareCard, ShareCardDraft } from '@/types/interfaces/site-share'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { FeatureTone } from '@repo/ui/types/types/tones'

const seedOf = (id: string): number =>
  [...id].reduce(
    (seed, letter) => (seed * BLOG_COVER_SEED_STEP + letter.charCodeAt(0)) % BLOG_COVER_SEED_SPAN,
    id.length,
  )

const ledeOnCard = (lede: string): string => {
  if (lede.length <= SHARE_CARD_LEDE_MAX) return lede
  const end = lede.slice(0, SHARE_CARD_LEDE_MAX + 1).lastIndexOf(SITE_DESCRIPTION_SENTENCE_END)
  return end > 0 ? lede.slice(0, end + 1) : lede
}

const wayTone = (path: string): FeatureTone | undefined => {
  const way = SITE_SENDING_WAYS.find((entry) => entry.to === path || entry.setup === path)
  return way && siteSendingWayOut(way) ? way.tone : undefined
}

const docsHeadAt = (path: string): DocsPageHead | undefined =>
  DOCS_NAV_PAGES.find((page) => docsPagePath(page.slug) === path)

const docsLede = (path: string): string =>
  docsPlain(
    docsHeadAt(path)?.lede ??
      DOCS_RESOURCES.find((resource) => docsResourcePath(resource.id) === path)?.summary ??
      '',
  )

const homeDraft = (): ShareCardDraft => ({
  path: APP_PATHS.HOME,
  label: PRODUCT_NAME,
  title: m['homepage.hero.title'](),
  lede: m['homepage.hero.lede'](),
})

const linkDrafts = (link: HomepageSiteLink, label: string): ShareCardDraft[] => {
  if (link.to) return [{ path: link.to, label, title: link.title(), lede: link.lede() }]
  const retired = SHARE_CARD_RETIRED_LINKS[link.id]
  return retired
    ? [{ path: retired, label, title: link.title(), lede: link.lede(), retired: true }]
    : []
}

const siteDrafts = (): ShareCardDraft[] => [
  ...HOMEPAGE_SITE_MENUS.flatMap((menu) =>
    [
      ...(menu.overview ? [menu.overview] : []),
      ...menu.groups.flatMap((group) => group.links),
      ...menu.cards,
      ...(menu.apart ? (menu.strip?.links ?? []) : []),
      ...(menu.under ?? []),
    ]
      .filter((link) => link.parent !== HOMEPAGE_LINK_QUICKSTARTS)
      .flatMap((link) => linkDrafts(link, menu.label())),
  ),
  ...HOMEPAGE_SITE_PAGES.flatMap((link) => linkDrafts(link, PRODUCT_NAME)),
]

const docsDrafts = (): ShareCardDraft[] =>
  DOCS_NAV.flatMap((tab) => [
    { path: tab.to, label: m['site.share.docs'](), title: tab.label(), lede: docsLede(tab.to) },
    ...(tab.id === DOCS_DOCUMENTATION_TAB.id || tab.id === DOCS_REFERENCE_TAB.id
      ? tab.groups.flatMap((group) =>
          group.items
            .filter((item) => !item.outside)
            .flatMap((item) => [item, ...(item.items ?? []).filter((child) => child.aside)])
            .map((item) => ({
              path: item.to,
              label: tab.label(),
              title: (item.aside ? docsHeadAt(item.to)?.title : null) ?? item.label,
              lede: docsLede(item.to),
            })),
        )
      : []),
  ])

const otherDrafts = (): ShareCardDraft[] => [
  {
    path: APP_PATHS.TEMPLATES,
    label: PRODUCT_NAME,
    title: m['templates.metaTitle'](),
    lede: m['templates.metaLine']({
      count: siteTemplates().length,
      looks: siteTemplateLooks().length,
    }),
  },
  {
    path: APP_PATHS.BLOG,
    label: PRODUCT_NAME,
    title: m['blog.label'](),
    lede: m['blog.metaLine']({ product: PRODUCT_NAME }),
  },
]

const trackDrafts = (): ShareCardDraft[] =>
  SITE_CHANGELOG_TRACK_LINKS.flatMap((link) =>
    link.to && !SITE_CHANGELOG_UNPICTURED.includes(link.to)
      ? [
          {
            path: link.to,
            label: m['homepage.pages.changelogTitle'](),
            title: link.title(),
            lede: link.lede(),
          },
        ]
      : [],
  )

const toolDrafts = (): ShareCardDraft[] =>
  SITE_TOOL_LINKS.flatMap((link) => linkDrafts(link, SITE_TOOLS_HUB.title()))

const builtForDrafts = (): ShareCardDraft[] =>
  HOMEPAGE_BUILT_FOR_LINKS.map((link) => ({
    path: link.to,
    label: m['homepage.menu.builtFor'](),
    title: link.title(),
    lede: link.lede(),
  }))

const groupDraft = (group: BlogGroup, path: string): ShareCardDraft => ({
  path,
  label: m['blog.label'](),
  title: group.title(),
  lede: group.line(),
})

const blogDrafts = (): ShareCardDraft[] => [
  ...Object.values(BLOG_TOPICS).map((topic) =>
    groupDraft(topic, fillPath(APP_PATHS.BLOG_TOPIC, { topic: topic.id })),
  ),
  ...Object.values(BLOG_TAGS).map((tag) =>
    groupDraft(tag, fillPath(APP_PATHS.BLOG_TAG, { tag: tag.id })),
  ),
]

const authorDrafts = (): ShareCardDraft[] =>
  Object.values(BLOG_AUTHORS).map((author) => ({
    path: fillPath(APP_PATHS.BLOG_AUTHOR, { author: author.id }),
    label: m['blog.label'](),
    title: author.name,
    lede: author.bio().join(' '),
  }))

export const shareCards = (): ShareCard[] => {
  const seen = new Set<string>()
  const listed = [
    homeDraft(),
    ...siteDrafts(),
    ...docsDrafts(),
    ...otherDrafts(),
    ...trackDrafts(),
    ...toolDrafts(),
    ...builtForDrafts(),
    ...blogDrafts(),
    ...authorDrafts(),
  ]
  const drafts = [
    ...listed.filter((draft) => !SHARE_CARD_LAST_PATHS.includes(draft.path)),
    ...SHARE_CARD_LAST_PATHS.flatMap((path) =>
      listed.filter((draft) => draft.path === path).slice(0, 1),
    ),
  ].filter(
    (draft) => {
      if (seen.has(draft.path)) return false
      seen.add(draft.path)
      return true
    },
  )

  return drafts.flatMap((draft, index) => {
    if (draft.retired) return []
    const id = shareCardId(draft.path)
    const seed = seedOf(id)
    const own =
      SHARE_CARD_GUIDE_PATHS.includes(draft.path) || SHARE_CARD_TOOL_PATHS.includes(draft.path)
    const place = own ? seed : index

    return [
      {
        path: draft.path,
        label: draft.label,
        title: draft.title,
        lede: ledeOnCard(draft.lede),
        id,
        tone:
          draft.path === APP_PATHS.HOME
            ? FEATURE_TONES.BLUE
            : (wayTone(draft.path) ??
              SHARE_CARD_TONES[place % SHARE_CARD_TONES.length] ??
              FEATURE_TONES.BLUE),
        seed,
      },
    ]
  })
}
