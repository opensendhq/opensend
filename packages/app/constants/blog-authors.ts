import { BLOG_AUTHOR_IDS } from '@/constants/blog-author-ids'
import type { BlogAuthor } from '@/types/interfaces/blog'
import type { BlogAuthorId } from '@/types/types/blog'
import { GithubLogo, Globe, LinkedinLogo, XLogo } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const BLOG_AUTHOR_BENJAMIN: string = 'Benjamin'

export const BLOG_AUTHORS: Record<BlogAuthorId, BlogAuthor> = {
  [BLOG_AUTHOR_IDS.BENJAMIN]: {
    id: BLOG_AUTHOR_IDS.BENJAMIN,
    name: BLOG_AUTHOR_BENJAMIN,
    role: null,
    bio: () => [
      m['blog.authors.benjamin.bioOne']({ product: PRODUCT_NAME, platform: APP_NAME }),
      m['blog.authors.benjamin.bioTwo'](),
    ],
    photo: true,
    profiles: [
      {
        id: 'website',
        label: () => m['blog.profiles.website']({ name: BLOG_AUTHOR_BENJAMIN }),
        href: 'https://bfzli.com',
        icon: Globe,
      },
      {
        id: 'linkedin',
        label: () => m['blog.profiles.linkedin']({ name: BLOG_AUTHOR_BENJAMIN }),
        href: 'https://www.linkedin.com/in/benjaminfzl',
        icon: LinkedinLogo,
      },
      {
        id: 'x',
        label: () => m['blog.profiles.x']({ name: BLOG_AUTHOR_BENJAMIN }),
        href: 'https://x.com/bfzli',
        icon: XLogo,
      },
      {
        id: 'github',
        label: () => m['blog.profiles.github']({ name: BLOG_AUTHOR_BENJAMIN }),
        href: 'https://github.com/bfzli',
        icon: GithubLogo,
      },
    ],
  },
}
