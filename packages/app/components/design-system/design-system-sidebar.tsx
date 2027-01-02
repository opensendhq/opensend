import { DESIGN_SYSTEM_TITLE } from '@/constants/design-system'
import { DESIGN_SYSTEM_NAV_GROUPS } from '@/constants/design-system-pages'
import type { DesignSystemSidebarProps } from '@/types/interfaces/design-system'
import { DESIGN_SYSTEM_APP_PATHS } from '@/constants/design-system-app-paths'
import { ProductMark } from '@repo/ui/components/product-mark'
import { ShellBrand } from '@repo/ui/components/shell/shell-brand'
import { ShellNav } from '@repo/ui/components/shell/shell-nav'
import { ShellSearchButton } from '@repo/ui/components/shell/shell-search-button'
import { ShellSidebar } from '@repo/ui/components/shell/shell-sidebar'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'

export function DesignSystemSidebar({ activeId, onSearch }: DesignSystemSidebarProps) {
  return (
    <ShellSidebar
      header={
        <>
          <ShellBrand
            href={DESIGN_SYSTEM_APP_PATHS.HOME}
            label={DESIGN_SYSTEM_TITLE}
            mark={<ProductMark className="h-5" />}
            actions={<ThemeSwitch />}
            logo={
              <span className="flex min-w-0 items-center gap-2.5">
                <ProductMark className="h-5" />
                <span className="min-w-0 truncate text-sm font-semibold">
                  {DESIGN_SYSTEM_TITLE}
                </span>
              </span>
            }
          />
          <ShellSearchButton label="Search" onClick={onSearch} />
        </>
      }
    >
      <ShellNav aria-label={DESIGN_SYSTEM_TITLE} groups={DESIGN_SYSTEM_NAV_GROUPS} activeId={activeId} />
    </ShellSidebar>
  )
}
