import { ADMIN_NAV_GROUPS, ADMIN_NAV_IDS } from '@/constants/admin'
import type { AdminCrumb } from '@/types/interfaces/admin'
import {
  Buildings,
  EnvelopeOpen,
  Footprints,
  Globe,
  HouseSimple,
  PaperPlaneTilt,
  Users,
} from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { m } from '@repo/messages/paraglide/messages'
import type { ShellNavGroupData } from '@repo/ui/types/interfaces/shell'

export const ADMIN_NAV = (): ShellNavGroupData[] => [
  {
    id: ADMIN_NAV_GROUPS.MAIN,
    items: [
      {
        id: ADMIN_NAV_IDS.OVERVIEW,
        label: m['admin.nav.overview'](),
        icon: HouseSimple,
        href: ADMIN_APP_PATHS.HOME,
      },
    ],
  },
  {
    id: ADMIN_NAV_GROUPS.ACCOUNTS,
    label: m['admin.nav.accounts'](),
    items: [
      {
        id: ADMIN_NAV_IDS.USERS,
        label: m['admin.nav.users'](),
        icon: Users,
        href: ADMIN_APP_PATHS.USERS,
      },
      {
        id: ADMIN_NAV_IDS.WORKSPACES,
        label: m['admin.nav.workspaces'](),
        icon: Buildings,
        href: ADMIN_APP_PATHS.WORKSPACES,
      },
      {
        id: ADMIN_NAV_IDS.DOMAINS,
        label: m['admin.nav.domains'](),
        icon: Globe,
        href: ADMIN_APP_PATHS.DOMAINS,
      },
    ],
  },
  {
    id: ADMIN_NAV_GROUPS.ACTIVITY,
    label: m['admin.nav.activity'](),
    items: [
      {
        id: ADMIN_NAV_IDS.SENDS,
        label: m['admin.nav.sends'](),
        icon: PaperPlaneTilt,
        href: ADMIN_APP_PATHS.SENDS,
      },
      {
        id: ADMIN_NAV_IDS.SYSTEM_MAILS,
        label: m['admin.nav.systemMails'](),
        icon: EnvelopeOpen,
        href: ADMIN_APP_PATHS.SYSTEM_MAILS,
      },
      {
        id: ADMIN_NAV_IDS.VISITS,
        label: m['admin.nav.visits'](),
        icon: Footprints,
        href: ADMIN_APP_PATHS.VISITS,
      },
    ],
  },
]

export const ADMIN_CRUMBS = (): AdminCrumb[] => [
  {
    pattern: ADMIN_APP_PATHS.USER,
    id: ADMIN_NAV_IDS.USERS,
    label: m['admin.nav.users'](),
    href: ADMIN_APP_PATHS.USERS,
  },
  {
    pattern: ADMIN_APP_PATHS.WORKSPACE,
    id: ADMIN_NAV_IDS.WORKSPACES,
    label: m['admin.nav.workspaces'](),
    href: ADMIN_APP_PATHS.WORKSPACES,
  },
  {
    pattern: ADMIN_APP_PATHS.DOMAIN,
    id: ADMIN_NAV_IDS.DOMAINS,
    label: m['admin.nav.domains'](),
    href: ADMIN_APP_PATHS.DOMAINS,
  },
  {
    pattern: ADMIN_APP_PATHS.MAILBOX,
    id: ADMIN_NAV_IDS.DOMAINS,
    label: m['admin.nav.domains'](),
    href: ADMIN_APP_PATHS.DOMAINS,
  },
  {
    pattern: ADMIN_APP_PATHS.SEND,
    id: ADMIN_NAV_IDS.SENDS,
    label: m['admin.nav.sends'](),
    href: ADMIN_APP_PATHS.SENDS,
  },
  {
    pattern: ADMIN_APP_PATHS.SYSTEM_MAIL,
    id: ADMIN_NAV_IDS.SYSTEM_MAILS,
    label: m['admin.nav.systemMails'](),
    href: ADMIN_APP_PATHS.SYSTEM_MAILS,
  },
  {
    pattern: ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER,
    id: ADMIN_NAV_IDS.SYSTEM_MAILS,
    label: m['admin.nav.systemMails'](),
    href: ADMIN_APP_PATHS.SYSTEM_MAILS,
  },
  {
    pattern: ADMIN_APP_PATHS.VISIT,
    id: ADMIN_NAV_IDS.VISITS,
    label: m['admin.nav.visits'](),
    href: ADMIN_APP_PATHS.VISITS,
  },
  {
    pattern: ADMIN_APP_PATHS.ACTIVITY,
    id: ADMIN_NAV_IDS.USERS,
    label: m['admin.nav.users'](),
    href: ADMIN_APP_PATHS.USERS,
  },
]

export const ADMIN_NOTICE_CLASS: string = 'mx-auto w-full max-w-[1320px] px-5 pt-6 md:px-8'
