import { HomepageDivider } from '@/components/homepage/homepage-divider'
import { HomepageFooterGroup } from '@/components/homepage/homepage-footer-group'
import { HomepageHomeLink } from '@/components/homepage/homepage-home-link'
import { HomepageSocialLinks } from '@/components/homepage/homepage-social-links'
import { HOMEPAGE_INSET_CLASS, HOMEPAGE_RAILS_CLASS } from '@/constants/homepage'
import { HOMEPAGE_FOOTER_CELLS } from '@/constants/homepage-site'
import { homepageFooterMenus } from '@/lib/homepage-site'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '@repo/ui/lib/utils'

const footerYear = new Date().getFullYear()

export function HomepageFooter() {
  return (
    <footer className={HOMEPAGE_RAILS_CLASS}>
      <nav
        aria-label={m['homepage.footer.label']()}
        className="bg-border grid gap-px sm:grid-cols-2 xl:grid-cols-4"
      >
        {HOMEPAGE_FOOTER_CELLS.map((cell) => (
          <div
            key={cell.join()}
            className="bg-background grid grid-cols-2 content-start gap-x-6 px-6 py-8 sm:px-8 sm:max-xl:odd:pl-10 sm:max-xl:even:pr-10 lg:py-10 lg:max-xl:odd:pl-16 lg:max-xl:even:pr-16 xl:grid-cols-[minmax(0,1fr)_auto] xl:pl-6 xl:first:pl-16 xl:last:pr-16"
          >
            {cell.map((column) => (
              <div
                key={column.join()}
                className={cn('grid min-w-0 content-start gap-y-8', cell.length === 1 && 'col-span-2')}
              >
                {homepageFooterMenus(column).map((menu) => (
                  <HomepageFooterGroup key={menu.id} menu={menu} wide={cell.length === 1} />
                ))}
              </div>
            ))}
          </div>
        ))}
      </nav>
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'flex min-h-14 flex-wrap items-center gap-x-6 gap-y-2 border-t py-3',
        )}
      >
        <HomepageHomeLink />
        <p
          suppressHydrationWarning
          className="text-muted-foreground text-[13px] leading-5 max-sm:order-last max-sm:basis-full"
        >
          {m['homepage.footer.rights']({
            year: footerYear,
            product: PRODUCT_NAME,
          })}
        </p>
        <HomepageSocialLinks className="-mr-2 ml-auto" />
      </div>
      <HomepageDivider />
    </footer>
  )
}
