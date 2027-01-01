import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { BLOG_TAG_IDS } from '@/constants/blog-tag-ids'
import type { BlogTag } from '@/types/interfaces/blog'
import type { BlogTagId } from '@/types/types/blog'
import {
  At,
  CurrencyDollar,
  Flask,
  GlobeSimple,
  HardDrives,
  PaperPlaneTilt,
  Robot,
  ShieldCheck,
  Tray,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'

export const BLOG_TAGS: Record<BlogTagId, BlogTag> = {
  [BLOG_TAG_IDS.AI_AGENTS]: {
    id: BLOG_TAG_IDS.AI_AGENTS,
    icon: Robot,
    label: () => m['blog.tags.aiAgents.label'](),
    title: () => m['blog.tags.aiAgents.title'](),
    line: () => m['blog.tags.aiAgents.line'](),
  },
  [BLOG_TAG_IDS.AMAZON_SES]: {
    id: BLOG_TAG_IDS.AMAZON_SES,
    icon: HomepageMarkAmazonSes,
    plain: true,
    label: () => m['blog.tags.amazonSes.label'](),
    title: () => m['blog.tags.amazonSes.title'](),
    line: () => m['blog.tags.amazonSes.line'](),
  },
  [BLOG_TAG_IDS.CLOUDFLARE]: {
    id: BLOG_TAG_IDS.CLOUDFLARE,
    icon: HomepageMarkCloudflare,
    plain: true,
    label: () => m['blog.tags.cloudflare.label'](),
    title: () => m['blog.tags.cloudflare.title'](),
    line: () => m['blog.tags.cloudflare.line'](),
  },
  [BLOG_TAG_IDS.DELIVERABILITY]: {
    id: BLOG_TAG_IDS.DELIVERABILITY,
    icon: Tray,
    label: () => m['blog.tags.deliverability.label'](),
    title: () => m['blog.tags.deliverability.title'](),
    line: () => m['blog.tags.deliverability.line'](),
  },
  [BLOG_TAG_IDS.DNS]: {
    id: BLOG_TAG_IDS.DNS,
    icon: GlobeSimple,
    label: () => m['blog.tags.dns.label'](),
    title: () => m['blog.tags.dns.title'](),
    line: () => m['blog.tags.dns.line'](),
  },
  [BLOG_TAG_IDS.EMAIL_ADDRESSES]: {
    id: BLOG_TAG_IDS.EMAIL_ADDRESSES,
    icon: At,
    label: () => m['blog.tags.emailAddresses.label'](),
    title: () => m['blog.tags.emailAddresses.title'](),
    line: () => m['blog.tags.emailAddresses.line'](),
  },
  [BLOG_TAG_IDS.EMAIL_API]: {
    id: BLOG_TAG_IDS.EMAIL_API,
    icon: PaperPlaneTilt,
    label: () => m['blog.tags.emailApi.label'](),
    title: () => m['blog.tags.emailApi.title'](),
    line: () => m['blog.tags.emailApi.line'](),
  },
  [BLOG_TAG_IDS.PRICING]: {
    id: BLOG_TAG_IDS.PRICING,
    icon: CurrencyDollar,
    label: () => m['blog.tags.pricing.label'](),
    title: () => m['blog.tags.pricing.title'](),
    line: () => m['blog.tags.pricing.line'](),
  },
  [BLOG_TAG_IDS.SECURITY]: {
    id: BLOG_TAG_IDS.SECURITY,
    icon: ShieldCheck,
    label: () => m['blog.tags.security.label'](),
    title: () => m['blog.tags.security.title'](),
    line: () => m['blog.tags.security.line'](),
  },
  [BLOG_TAG_IDS.SELF_HOSTING]: {
    id: BLOG_TAG_IDS.SELF_HOSTING,
    icon: HardDrives,
    label: () => m['blog.tags.selfHosting.label'](),
    title: () => m['blog.tags.selfHosting.title'](),
    line: () => m['blog.tags.selfHosting.line'](),
  },
  [BLOG_TAG_IDS.TESTING]: {
    id: BLOG_TAG_IDS.TESTING,
    icon: Flask,
    label: () => m['blog.tags.testing.label'](),
    title: () => m['blog.tags.testing.title'](),
    line: () => m['blog.tags.testing.line'](),
  },
}
