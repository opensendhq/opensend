import type { BlogMetaProps } from '@/types/interfaces/blog'
import { Children } from 'react'

export function BlogMeta({ children }: BlogMetaProps) {
  return (
    <div className="overflow-x-clip">
      <p className="text-muted-foreground -ml-6 flex flex-wrap gap-y-1 text-[13px] leading-5">
        {Children.map(Children.toArray(children), (item) => (
          <span className="relative pl-6">
            <span aria-hidden className="absolute left-0 w-6 text-center">
              ·
            </span>
            {item}
          </span>
        ))}
      </p>
    </div>
  )
}
