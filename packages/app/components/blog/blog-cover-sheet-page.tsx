import { BlogCoverArt } from '@/components/blog/blog-cover-art'
import { DESIGN_SYSTEM_ICON_CONTEXT } from '@/constants/design-system-context'
import { BLOG_POSTS } from '@/constants/blog-posts'
import { IconContext } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'

export function BlogCoverSheetPage() {
  useDesignSystemScope()

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <main className="bg-background text-foreground grid min-h-dvh justify-items-start gap-10 p-10 text-sm">
        <div className="grid gap-1">
          <h1 className="text-foreground text-base font-medium">{m['blog.covers.sheetTitle']()}</h1>
          <p className="text-muted-foreground">{m['blog.covers.sheetLine']()}</p>
        </div>
        {BLOG_POSTS.map((post) => (
          <figure key={post.slug} className="grid max-w-full gap-3 overflow-x-auto">
            <BlogCoverArt post={post} />
            <figcaption className="text-muted-foreground text-[13px]">{post.title()}</figcaption>
          </figure>
        ))}
      </main>
    </IconContext.Provider>
  )
}
