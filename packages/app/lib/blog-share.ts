import { BLOG_SHARE_NETWORKS } from '@/constants/blog-share'
import { blogPostPath } from '@/lib/blog'
import type { BlogPostHead, BlogShareLink } from '@/types/interfaces/blog'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_URL } from '@repo/ui/constants/urls'

const queryOf = (fields: Record<string, string>): string =>
  Object.entries(fields)
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join('&')

export const blogShareUrl = (post: BlogPostHead): string | null =>
  SITE_URL ? `${SITE_URL}${blogPostPath(post)}` : null

export const blogShareLinks = (post: BlogPostHead, url: string): BlogShareLink[] =>
  BLOG_SHARE_NETWORKS.map((network) => ({
    id: network.id,
    label: m['blog.share.on']({ network: network.name }),
    icon: network.icon,
    href: `${network.address}?${queryOf(network.query({ title: post.title, url }))}`,
  }))
