import { HomepageDivider } from '@/components/homepage/homepage-divider'
import { HomepageHomeLink } from '@/components/homepage/homepage-home-link'
import { HomepageSiteLink } from '@/components/homepage/homepage-site-link'
import { HomepageSocialLinks } from '@/components/homepage/homepage-social-links'
import { HomepageStatus } from '@/components/homepage/homepage-status'
import {
  HOMEPAGE_FOOTER_LINK_CLASS,
  HOMEPAGE_INSET_CLASS,
  HOMEPAGE_RAILS_CLASS,
} from '@/constants/homepage'
import {
  HOMEPAGE_FOOTER_CELLS,
  HOMEPAGE_LEGAL_LINKS,
  HOMEPAGE_LINK_PRICING,
  HOMEPAGE_SITE_MENUS,
} from '@/constants/homepage-site'
import { homepageFooterLinks } from '@/lib/homepage-site'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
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
            {cell
              .flatMap((id) => HOMEPAGE_SITE_MENUS.filter((menu) => menu.id === id))
              .map((menu) => (
                <div key={menu.id} className={cn('min-w-0', cell.length === 1 && 'col-span-2')}>
                  <p className={cn(STRIP_LABEL_CLASS, 'text-foreground')}>{menu.label()}</p>
                  <ul className={cn('mt-3', cell.length === 1 && 'columns-2 gap-x-6')}>
                    {homepageFooterLinks(menu).map((link) => (
                      <li key={link.id} className="break-inside-avoid py-[3px] max-md:py-[5px]">
                        <HomepageSiteLink link={link} className={HOMEPAGE_FOOTER_LINK_CLASS}>
                          {link.title()}
                        </HomepageSiteLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
          </div>
        ))}
      </nav>
      <div
        className={cn(
          HOMEPAGE_INSET_CLASS,
          'flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1.5 border-t py-3 md:gap-x-6',
        )}
      >
        <HomepageHomeLink />
        <div className="text-muted-foreground flex items-center gap-x-4 text-[13px] max-md:order-3 sm:gap-x-5">
          {[HOMEPAGE_LINK_PRICING, ...HOMEPAGE_LEGAL_LINKS].map((link) => (
            <HomepageSiteLink key={link.id} link={link} className={HOMEPAGE_FOOTER_LINK_CLASS}>
              {link.title()}
            </HomepageSiteLink>
          ))}
        </div>
        <div className="ml-auto flex max-md:order-1">
          <HomepageStatus plain />
        </div>
        <span aria-hidden className="basis-full max-md:order-2 md:hidden" />
        <HomepageSocialLinks className="max-md:order-4 max-md:ml-auto md:-mx-2" />
        <p className="text-muted-foreground text-[13px] max-md:order-5 max-md:basis-full">
          {m['homepage.footer.rights']({
            year: footerYear,
            product: PRODUCT_NAME,
          })}
        </p>
      </div>
      <HomepageDivider className="border-b-0 border-t" />
    </footer>
  )
}
