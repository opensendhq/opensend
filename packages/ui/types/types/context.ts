import type { SIDEBAR_STATES } from '#ui/constants/context'

export type SidebarState = (typeof SIDEBAR_STATES)[keyof typeof SIDEBAR_STATES]

export type SidebarContextValue = {
  state: SidebarState
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}
