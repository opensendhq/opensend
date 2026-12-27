import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import type { BlogTopic } from '@/types/interfaces/blog'
import type { BlogTopicId } from '@/types/types/blog'
import { ChartBar, Compass, GitBranch, Lightbulb, Scales } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'

export const BLOG_TOPICS: Record<BlogTopicId, BlogTopic> = {
  [BLOG_TOPIC_IDS.GUIDES]: {
    id: BLOG_TOPIC_IDS.GUIDES,
    icon: Compass,
    label: () => m['blog.topics.guides.label'](),
    title: () => m['blog.topics.guides.title'](),
    line: () => m['blog.topics.guides.line'](),
  },
  [BLOG_TOPIC_IDS.COMPARISONS]: {
    id: BLOG_TOPIC_IDS.COMPARISONS,
    icon: Scales,
    label: () => m['blog.topics.comparisons.label'](),
    title: () => m['blog.topics.comparisons.title'](),
    line: () => m['blog.topics.comparisons.line'](),
  },
  [BLOG_TOPIC_IDS.EXPLAINERS]: {
    id: BLOG_TOPIC_IDS.EXPLAINERS,
    icon: Lightbulb,
    label: () => m['blog.topics.explainers.label'](),
    title: () => m['blog.topics.explainers.title'](),
    line: () =>
      m['blog.topics.explainers.line']({ product: PRODUCT_NAME, platform: APP_NAME }),
  },
  [BLOG_TOPIC_IDS.RESEARCH]: {
    id: BLOG_TOPIC_IDS.RESEARCH,
    icon: ChartBar,
    label: () => m['blog.topics.research.label'](),
    title: () => m['blog.topics.research.title'](),
    line: () => m['blog.topics.research.line'](),
  },
  [BLOG_TOPIC_IDS.OPEN_SOURCE]: {
    id: BLOG_TOPIC_IDS.OPEN_SOURCE,
    icon: GitBranch,
    label: () => m['blog.topics.openSource.label'](),
    title: () => m['blog.topics.openSource.title'](),
    line: () => m['blog.topics.openSource.line']({ product: PRODUCT_NAME }),
  },
  [BLOG_TOPIC_IDS.RESEND]: {
    id: BLOG_TOPIC_IDS.RESEND,
    icon: COMPANY_ICONS.RESEND,
    label: () => m['blog.topics.resend.label'](),
    title: () => m['blog.topics.resend.title'](),
    line: () => m['blog.topics.resend.line']({ product: PRODUCT_NAME }),
  },
}
