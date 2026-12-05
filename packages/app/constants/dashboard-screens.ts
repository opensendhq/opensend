import { DASHBOARD_SCREENS } from '@/constants/dashboard'
import type { DashboardScreenEntry } from '@/types/interfaces/dashboard'

export const DASHBOARD_SCREEN_LIST: DashboardScreenEntry[] = [
  {
    id: DASHBOARD_SCREENS.EMAILS,
    title: 'Emails',
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.RECEIVED,
    title: 'Received',
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.SUPPRESSED,
    title: 'Suppressed',
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.RECEIVED_EMAIL,
    title: 'Received email',
    parent: DASHBOARD_SCREENS.RECEIVED,
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.EMAIL,
    title: 'Email',
    parent: DASHBOARD_SCREENS.EMAILS,
    nav: DASHBOARD_SCREENS.EMAILS,
  },
  {
    id: DASHBOARD_SCREENS.BROADCASTS,
    title: 'Broadcasts',
    nav: DASHBOARD_SCREENS.BROADCASTS,
  },
  {
    id: DASHBOARD_SCREENS.BROADCAST,
    title: 'Broadcast',
    parent: DASHBOARD_SCREENS.BROADCASTS,
    nav: DASHBOARD_SCREENS.BROADCASTS,
  },
  {
    id: DASHBOARD_SCREENS.AUDIENCES,
    title: 'Audiences',
    nav: DASHBOARD_SCREENS.AUDIENCES,
  },
  {
    id: DASHBOARD_SCREENS.TEMPLATE,
    title: 'Template',
    parent: DASHBOARD_SCREENS.TEMPLATES,
    nav: DASHBOARD_SCREENS.TEMPLATES,
  },
  {
    id: DASHBOARD_SCREENS.AUDIENCE,
    title: 'Audience',
    parent: DASHBOARD_SCREENS.AUDIENCES,
    nav: DASHBOARD_SCREENS.AUDIENCES,
  },
  {
    id: DASHBOARD_SCREENS.TEMPLATES,
    title: 'Templates',
    nav: DASHBOARD_SCREENS.TEMPLATES,
  },
  {
    id: DASHBOARD_SCREENS.AUTOMATIONS,
    title: 'Automations',
    nav: DASHBOARD_SCREENS.AUTOMATIONS,
  },
  {
    id: DASHBOARD_SCREENS.AUTOMATION,
    title: 'Automation',
    parent: DASHBOARD_SCREENS.AUTOMATIONS,
    nav: DASHBOARD_SCREENS.AUTOMATIONS,
  },
  {
    id: DASHBOARD_SCREENS.EVENTS,
    title: 'Events',
    nav: DASHBOARD_SCREENS.AUTOMATIONS,
  },
  {
    id: DASHBOARD_SCREENS.DOMAINS,
    title: 'Domains',
    nav: DASHBOARD_SCREENS.DOMAINS,
  },
  {
    id: DASHBOARD_SCREENS.DOMAIN,
    title: 'Domain',
    parent: DASHBOARD_SCREENS.DOMAINS,
    nav: DASHBOARD_SCREENS.DOMAINS,
  },
  {
    id: DASHBOARD_SCREENS.API_KEYS,
    title: 'API keys',
    nav: DASHBOARD_SCREENS.API_KEYS,
  },
  {
    id: DASHBOARD_SCREENS.WEBHOOKS,
    title: 'Webhooks',
    nav: DASHBOARD_SCREENS.WEBHOOKS,
  },
  {
    id: DASHBOARD_SCREENS.LOGS,
    title: 'Logs',
    nav: DASHBOARD_SCREENS.LOGS,
  },
  {
    id: DASHBOARD_SCREENS.LOG,
    title: 'Log',
    parent: DASHBOARD_SCREENS.LOGS,
    nav: DASHBOARD_SCREENS.LOGS,
  },
  {
    id: DASHBOARD_SCREENS.METRICS,
    title: 'Metrics',
    nav: DASHBOARD_SCREENS.METRICS,
  },
  {
    id: DASHBOARD_SCREENS.SETTINGS,
    title: 'Settings',
    nav: DASHBOARD_SCREENS.SETTINGS,
  },
  {
    id: DASHBOARD_SCREENS.PROFILE,
    title: 'Profile',
    nav: DASHBOARD_SCREENS.PROFILE,
  },
]
