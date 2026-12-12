import { ADMIN_SIGN_OUT_ACTION } from '@/constants/admin'
import { ADMIN_NAV } from '@/constants/admin-shell'
import { useAdminSignOut } from '@/hooks/use-admin-sign-out'
import { adminIsUnder } from '@/lib/admin-routes'
import type { AdminSidebarProps } from '@/types/interfaces/admin'
import { SignOut } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { ProductMark } from '@repo/ui/components/product-mark'
import { ShellBrand } from '@repo/ui/components/shell/shell-brand'
import { ShellNav } from '@repo/ui/components/shell/shell-nav'
import { ShellSidebar } from '@repo/ui/components/shell/shell-sidebar'
import { ShellUserMenu } from '@repo/ui/components/shell/shell-user-menu'
import { ThemeSwitch } from '@repo/ui/components/theme-switch'
import { useLocation } from 'react-router'

export function AdminSidebar({ admin }: AdminSidebarProps) {
  const signOut = useAdminSignOut()
  const { pathname } = useLocation()
  const groups = ADMIN_NAV()
  const active = groups
    .flatMap((group) => group.items)
    .find((item) => item.href !== undefined && adminIsUnder(item.href, pathname))

  return (
    <ShellSidebar
      header={
        <ShellBrand
          href={ADMIN_APP_PATHS.HOME}
          label={m['admin.shell.brandHome']()}
          logo={<ProductLogo className="h-[22px]" />}
          mark={<ProductMark className="h-5" />}
          actions={<ThemeSwitch />}
        />
      }
      footer={
        <ShellUserMenu
          user={{ id: admin.email, name: admin.name, email: admin.email }}
          actions={[
            {
              id: ADMIN_SIGN_OUT_ACTION,
              label: m['admin.shell.signOut'](),
              icon: SignOut,
              destructive: true,
              onSelect: signOut,
            },
          ]}
          aria-label={m['admin.shell.userMenu']()}
        />
      }
    >
      <ShellNav aria-label={m['admin.shell.navLabel']()} groups={groups} activeId={active?.id ?? null} />
    </ShellSidebar>
  )
}
