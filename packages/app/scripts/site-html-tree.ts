import { SITE_MARKDOWN_COMMENT_TAG, SITE_MARKDOWN_ROOT_TAG } from '@/constants/scripts'
import type { SiteMarkdownNode } from '@/types/interfaces/scripts'

export const siteHtmlTree = async (html: string): Promise<SiteMarkdownNode> => {
  const root: SiteMarkdownNode = { tag: SITE_MARKDOWN_ROOT_TAG, attrs: {}, children: [] }
  const open: SiteMarkdownNode[] = [root]
  const rewriter = new HTMLRewriter().on('*', {
    element(element) {
      const node: SiteMarkdownNode = {
        tag: element.tagName.toLowerCase(),
        attrs: Object.fromEntries(element.attributes),
        children: [],
      }
      open.at(-1)?.children.push(node)
      if (!element.canHaveContent) return
      open.push(node)
      element.onEndTag(() => {
        while (open.length > 1 && open.pop() !== node) continue
      })
    },
    text(chunk) {
      if (chunk.text) open.at(-1)?.children.push(chunk.text)
    },
    comments(comment) {
      open.at(-1)?.children.push({
        tag: SITE_MARKDOWN_COMMENT_TAG,
        attrs: { text: comment.text },
        children: [],
      })
    },
  })
  await rewriter.transform(new Response(html)).text()
  return root
}
