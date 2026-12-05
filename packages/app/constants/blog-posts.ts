import { BLOG_POST_AGENTS } from '@/constants/blog-post-agents'
import { BLOG_POST_ALTERNATIVES } from '@/constants/blog-post-alternatives'
import { BLOG_POST_MIGRATION } from '@/constants/blog-post-migration'
import { BLOG_POST_OPEN_SOURCE } from '@/constants/blog-post-open-source'
import { BLOG_POST_OPEN_SOURCE_ALTERNATIVE_TO_RESEND } from '@/constants/blog-post-open-source-alternative-to-resend'
import { BLOG_POST_PLATFORM } from '@/constants/blog-post-platform'
import { BLOG_POST_PRICING } from '@/constants/blog-post-pricing'
import { BLOG_POST_SELF_HOSTED } from '@/constants/blog-post-self-hosted'
import { BLOG_POST_TWO_KINDS } from '@/constants/blog-post-two-kinds'
import { BLOG_POST_WHAT_IT_IS } from '@/constants/blog-post-what-it-is'
import type { BlogPost } from '@/types/interfaces/blog'

export const BLOG_POSTS: BlogPost[] = [
  BLOG_POST_OPEN_SOURCE_ALTERNATIVE_TO_RESEND,
  BLOG_POST_WHAT_IT_IS,
  BLOG_POST_ALTERNATIVES,
  BLOG_POST_OPEN_SOURCE,
  BLOG_POST_MIGRATION,
  BLOG_POST_PRICING,
  BLOG_POST_PLATFORM,
  BLOG_POST_SELF_HOSTED,
  BLOG_POST_AGENTS,
  BLOG_POST_TWO_KINDS,
]
