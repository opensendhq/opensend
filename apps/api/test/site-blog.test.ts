import { describe, expect, test } from 'bun:test'
import { join, resolve } from 'node:path'

const REPO = resolve(import.meta.dir, '../../..')
const APP = join(REPO, 'packages/app')
const SITE = 'https://site.example'
const TITLE = 'Email & code: 100% yours? #1'
const SHARE_SCRIPT = `
import { BLOG_POSTS } from ${JSON.stringify(join(APP, 'constants/blog-posts.ts'))}
import { blogShareLinks, blogShareUrl } from ${JSON.stringify(join(APP, 'lib/blog-share.ts'))}
const [first] = BLOG_POSTS
const post = { ...first, title: () => ${JSON.stringify(TITLE)} }
const url = blogShareUrl(post)
console.log(JSON.stringify({
  slug: post.slug,
  url,
  links: url ? blogShareLinks(post, url).map(({ id, href }) => ({ id, href })) : [],
}))`

type Shared = { slug: string; url: string | null; links: { id: string; href: string }[] }

const shared = (address: string): Shared => {
  const run = Bun.spawnSync(['bun', '-e', SHARE_SCRIPT], {
    cwd: APP,
    env: { PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', VITE_PUBLIC_SITE_URL: address },
  })
  if (run.exitCode !== 0) throw new Error(run.stderr.toString())
  return JSON.parse(run.stdout.toString())
}

describe('the share links of a post', () => {
  test('hand every network the address of the post, and its title where one is taken', () => {
    const { slug, url: found, links } = shared(SITE)
    const url = `${SITE}/blog/${slug}`
    expect(found).toBe(url)
    expect(links.map((link) => link.id)).toEqual([
      'x',
      'linkedin',
      'facebook',
      'reddit',
      'whatsapp',
      'hacker-news',
    ])

    const read = Object.fromEntries(
      links.map(({ id, href }) => {
        const address = new URL(href)
        expect(address.protocol).toBe('https:')
        expect(address.hash).toBe('')
        return [id, Object.fromEntries(address.searchParams)]
      }),
    )
    expect(read).toEqual({
      x: { text: TITLE, url },
      linkedin: { url },
      facebook: { u: url },
      reddit: { url, title: TITLE },
      whatsapp: { text: `${TITLE} ${url}` },
      'hacker-news': { u: url, t: TITLE },
    })
  })

  test('are left out by a build that does not know its own address', () => {
    expect(shared('')).toMatchObject({ url: null, links: [] })
  })
})
