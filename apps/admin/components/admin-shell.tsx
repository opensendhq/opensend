import { AdminSidebar } from '@/components/admin-sidebar'
import type { AdminShellProps } from '@/types/interfaces/admin'
import { IconContext } from '@phosphor-icons/react'
import {
  DESIGN_SYSTEM_ICON_CONTEXT,
  DESIGN_SYSTEM_SHELL_CLASS,
} from '@repo/app/constants/design-system'
import { m } from '@repo/messages/paraglide/messages'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { AppShell } from '@repo/ui/components/shell/app-shell'
import { ShellMain } from '@repo/ui/components/shell/shell-main'
import { ShellMobileBar } from '@repo/ui/components/shell/shell-mobile-bar'
import { DESIGN_SYSTEM_SURFACES } from '@repo/ui/constants/design-system'
import { useDesignSystemScope } from '@repo/ui/hooks/use-design-system-scope'

export function AdminShell({ admin, children }: AdminShellProps) {
  useDesignSystemScope(DESIGN_SYSTEM_SURFACES.APP)

  return (
    <IconContext.Provider value={DESIGN_SYSTEM_ICON_CONTEXT}>
      <div className={DESIGN_SYSTEM_SHELL_CLASS}>
        <AppShell
          framed
          skipLabel={m['admin.shell.skip']()}
          mobileLabel={m['admin.shell.mobile']()}
          sidebar={<AdminSidebar admin={admin} />}
        >
          <ShellMobileBar menuLabel={m['admin.shell.openNav']()}>
            <ProductLogo className="h-5" />
          </ShellMobileBar>
          <ShellMain>{children}</ShellMain>
        </AppShell>
      </div>
    </IconContext.Provider>
  )
}
