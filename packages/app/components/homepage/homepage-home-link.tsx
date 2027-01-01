import type { HomepageHomeLinkProps } from '@/types/interfaces/homepage'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { AppLogo } from '@repo/ui/components/app-logo'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { cn } from '@repo/ui/lib/utils'
import { PageLink } from '@repo/ui/components/page-link'

export function HomepageHomeLink({ className }: HomepageHomeLinkProps) {
  return (
    <PageLink
      to={APP_PATHS.HOME}
      aria-label={m['homepage.nav.home']({ product: PRODUCT_NAME, platform: APP_NAME })}
      className={cn(
        'text-foreground focus-visible:ring-ring flex shrink-0 flex-col items-end rounded-sm no-underline outline-none focus-visible:ring-2',
        className,
      )}
    >
      <ProductLogo className="h-6" />
      <span
        aria-hidden
        className="text-muted-foreground flex items-center gap-1 text-[10px] font-medium leading-3 tracking-[0.01em]"
      >
        {m['homepage.nav.by']()}
        <AppLogo label={APP_NAME} className="text-foreground h-[15px]" />
      </span>
    </PageLink>
  )
}
