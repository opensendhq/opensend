import { SITE_REFERENCE_PATHS } from '@/constants/site-render'
import { homepageSitePage } from '@/lib/homepage-site'
import { sitePageLoading } from '@/lib/site-page-loading'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import { matchPath } from 'react-router'

const loadDocsPage = async (slug: string): Promise<void> => {
  const { docsPageLoads, docsPageLoading } = await import('@/lib/docs-page-loading')
  if (docsPageLoads(slug)) await docsPageLoading(slug)
}

const loadDocsMethods = async (resource: string): Promise<void> => {
  const { docsMethodsLoad, docsMethodsLoading } = await import('@/lib/docs-methods')
  if (docsMethodsLoad(resource)) await docsMethodsLoading(resource)
}

const loadBlogPost = async (slug: string): Promise<void> => {
  const { blogPostLoads, blogPostLoading } = await import('@/lib/blog-post-loading')
  if (blogPostLoads(slug)) await blogPostLoading(slug)
}

const loadTemplateNotes = async (id: string): Promise<void> => {
  const { warmTemplateNotes } = await import('@/lib/template-notes-loading')
  await warmTemplateNotes(id)
}

export const loadSitePage = async (pathname: string): Promise<void> => {
  const page = canonicalPath(pathname)
  const topic = matchPath(APP_PATHS.DOCS_TOPIC, page)?.params.topic
  if (topic) return loadDocsPage(topic)
  const resource = SITE_REFERENCE_PATHS.map(
    (path) => matchPath({ path, end: false }, page)?.params.resource,
  ).find(Boolean)
  if (resource) return loadDocsMethods(resource)
  const post = matchPath(APP_PATHS.BLOG_POST, page)?.params.post
  if (post) return loadBlogPost(post)
  const template = matchPath(APP_PATHS.TEMPLATE, page)?.params.template
  if (template) return loadTemplateNotes(template)
  if (!homepageSitePage(page)) return
  const { SITE_PAGE_LOADERS } = await import('@/constants/site-pages')
  const load = SITE_PAGE_LOADERS[page]
  if (load) await sitePageLoading(load)
}

export const warmSitePage = (page: string): void => {
  void loadSitePage(page).catch(() => undefined)
}
