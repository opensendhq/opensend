import { BLOG_SLUGS } from '@/constants/blog-slugs'
import type { BlogPostLoader } from '@/types/types/blog'

export const BLOG_POST_LOADERS: Record<string, BlogPostLoader> = {
  [BLOG_SLUGS.STARTUPS]: () =>
    import('@/constants/blog-post-startups').then((file) => file.BLOG_POST_STARTUPS),
  [BLOG_SLUGS.LOOKALIKES]: () =>
    import('@/constants/blog-post-lookalikes').then((file) => file.BLOG_POST_LOOKALIKES),
  [BLOG_SLUGS.VALIDATORS]: () =>
    import('@/constants/blog-post-validators').then((file) => file.BLOG_POST_VALIDATORS),
  [BLOG_SLUGS.NOT_FOUND]: () =>
    import('@/constants/blog-post-not-found').then((file) => file.BLOG_POST_NOT_FOUND),
  [BLOG_SLUGS.MAGIC_LINKS]: () =>
    import('@/constants/blog-post-magic-links').then((file) => file.BLOG_POST_MAGIC_LINKS),
  [BLOG_SLUGS.PROMPT_INJECTION]: () =>
    import('@/constants/blog-post-prompt-injection').then((file) => file.BLOG_POST_PROMPT_INJECTION),
  [BLOG_SLUGS.DUPLICATES]: () =>
    import('@/constants/blog-post-duplicates').then((file) => file.BLOG_POST_DUPLICATES),
  [BLOG_SLUGS.INTEGRATION_TEST]: () =>
    import('@/constants/blog-post-integration-test').then((file) => file.BLOG_POST_INTEGRATION_TEST),
  [BLOG_SLUGS.ANNOUNCEMENT]: () =>
    import('@/constants/blog-post-open-source-alternative-to-resend').then((file) => file.BLOG_POST_OPEN_SOURCE_ALTERNATIVE_TO_RESEND),
  [BLOG_SLUGS.WHAT_IT_IS]: () =>
    import('@/constants/blog-post-what-it-is').then((file) => file.BLOG_POST_WHAT_IT_IS),
  [BLOG_SLUGS.ALTERNATIVES]: () =>
    import('@/constants/blog-post-alternatives').then((file) => file.BLOG_POST_ALTERNATIVES),
  [BLOG_SLUGS.OPEN_SOURCE]: () =>
    import('@/constants/blog-post-open-source').then((file) => file.BLOG_POST_OPEN_SOURCE),
  [BLOG_SLUGS.MIGRATION]: () =>
    import('@/constants/blog-post-migration').then((file) => file.BLOG_POST_MIGRATION),
  [BLOG_SLUGS.PRICING]: () =>
    import('@/constants/blog-post-pricing').then((file) => file.BLOG_POST_PRICING),
  [BLOG_SLUGS.PLATFORM]: () =>
    import('@/constants/blog-post-platform').then((file) => file.BLOG_POST_PLATFORM),
  [BLOG_SLUGS.SELF_HOSTED]: () =>
    import('@/constants/blog-post-self-hosted').then((file) => file.BLOG_POST_SELF_HOSTED),
  [BLOG_SLUGS.AGENTS]: () =>
    import('@/constants/blog-post-agents').then((file) => file.BLOG_POST_AGENTS),
  [BLOG_SLUGS.TWO_KINDS]: () =>
    import('@/constants/blog-post-two-kinds').then((file) => file.BLOG_POST_TWO_KINDS),
}
