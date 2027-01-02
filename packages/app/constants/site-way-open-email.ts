import { HomepageMarkOpenEmail } from '@/components/homepage/homepage-mark-open-email'
import { SiteSuppressionsAccount } from '@/components/site/pages/site-suppressions-account'
import { SITE_SENDING_WAY_IDS } from '@/constants/site-sending'
import { SITE_SERVER_EVEN_WAYS_VERSION } from '@/constants/site-server-versions'
import {
  SITE_WAY_FEATURES,
  SITE_WAY_PART_IDS,
  SITE_WAY_STEP_IDS,
  siteWayDomain,
  siteWayGlance,
  siteWayHosted,
  siteWayMadeBy,
  siteWayPart,
  siteWayPath,
  siteWayStep,
} from '@/constants/site-way'
import type { SiteWayPage } from '@/types/interfaces/site-way'
import {
  CursorClick,
  Gauge,
  Key,
  Mailbox,
  Megaphone,
  Receipt,
  Stack,
} from '@phosphor-icons/react'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { OpenEmailMark } from '@repo/ui/components/open-email-mark'

export const SITE_WAY_OPEN_EMAIL: SiteWayPage = {
  id: SITE_SENDING_WAY_IDS.OPENEMAIL,
  mark: HomepageMarkOpenEmail,
  tag: { icon: OpenEmailMark, label: OPEN_EMAIL_NAME, plain: true },
  hero: {
    lead: () => m['site.wayOpenEmail.heroLead']({ name: OPEN_EMAIL_NAME }),
    rest: () => m['site.wayOpenEmail.heroRest']({ name: OPEN_EMAIL_NAME, product: PRODUCT_NAME }),
  },
  glance: siteWayGlance(SITE_SENDING_WAY_IDS.OPENEMAIL, {
    sends: () => m['site.wayOpenEmail.glanceSends'](),
    receives: () => m['site.wayOpenEmail.glanceReceives']({ version: SITE_SERVER_EVEN_WAYS_VERSION }),
    records: () => m['site.wayOpenEmail.glanceRecords'](),
    tracking: () => m['site.wayOpenEmail.glanceTracking']({ version: SITE_SERVER_EVEN_WAYS_VERSION }),
    needs: () => m['site.wayOpenEmail.glanceNeeds'](),
    bill: () => m['site.wayOpenEmail.glanceBill']({ name: OPEN_EMAIL_NAME }),
  }),
  facts: [
    {
      id: 'one',
      icon: Mailbox,
      title: () => m['site.wayOpenEmail.factOneTitle'](),
      line: () => m['site.wayOpenEmail.factOneLine'](),
    },
    {
      id: 'none',
      icon: Stack,
      title: () => m['site.wayOpenEmail.factNoneTitle'](),
      line: () => m['site.wayOpenEmail.factNoneLine'](),
    },
    {
      id: 'small',
      icon: Gauge,
      title: () => m['site.wayOpenEmail.factSmallTitle'](),
      line: () => m['site.wayOpenEmail.factSmallLine'](),
    },
    {
      id: 'count',
      icon: CursorClick,
      title: () => m['site.wayOpenEmail.factCountTitle'](),
      line: () => m['site.wayOpenEmail.factCountLine']({ name: OPEN_EMAIL_NAME }),
    },
  ],
  see: {
    lead: () => m['site.wayOpenEmail.seeLead'](),
    rest: () => m['site.wayOpenEmail.seeRest']({ name: OPEN_EMAIL_NAME }),
  },
  steps: [
    siteWayStep(SITE_WAY_STEP_IDS.SENT, () =>
      m['site.wayOpenEmail.stepSentLine']({ name: OPEN_EMAIL_NAME }),
    ),
    siteWayStep(SITE_WAY_STEP_IDS.REASON, () => m['site.wayOpenEmail.stepReasonLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.RECEIVED, () => m['site.wayOpenEmail.stepReceivedLine']()),
    siteWayStep(
      SITE_WAY_STEP_IDS.STOPPED,
      () => m['site.wayOpenEmail.stepStoppedLine'](),
      SiteSuppressionsAccount,
    ),
  ],
  tallest: [SITE_WAY_STEP_IDS.RECEIVED],
  split: {
    lead: () => m['site.wayOpenEmail.splitLead']({ name: OPEN_EMAIL_NAME }),
    rest: () => m['site.wayOpenEmail.splitRest']({ name: OPEN_EMAIL_NAME }),
  },
  parts: [
    siteWayPart(SITE_WAY_PART_IDS.DELIVERY, () =>
      m['site.wayOpenEmail.partDeliveryLine']({ name: OPEN_EMAIL_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.RECORDS, () => m['site.wayOpenEmail.partRecordsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.EVENTS, () =>
      m['site.wayOpenEmail.partEventsLine']({ name: OPEN_EMAIL_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.TRACKING, () => m['site.wayOpenEmail.partTrackingLine']()),
    siteWayPart(SITE_WAY_PART_IDS.SCHEDULED, () => m['site.wayOpenEmail.partScheduledLine']()),
    siteWayPart(SITE_WAY_PART_IDS.RECEIVING, () =>
      m['site.wayOpenEmail.partReceivingLine']({ name: OPEN_EMAIL_NAME }),
    ),
  ],
  fit: {
    lead: () => m['site.wayOpenEmail.fitLead'](),
    rest: () => m['site.wayOpenEmail.fitRest'](),
  },
  fits: [
    {
      id: 'host',
      icon: Mailbox,
      title: () => m['site.wayOpenEmail.fitHostTitle']({ name: OPEN_EMAIL_NAME }),
      line: () => m['site.wayOpenEmail.fitHostLine'](),
    },
    {
      id: 'little',
      icon: Receipt,
      title: () => m['site.wayOpenEmail.fitLittleTitle'](),
      line: () => m['site.wayOpenEmail.fitLittleLine'](),
    },
    {
      id: 'many',
      icon: Megaphone,
      title: () => m['site.wayOpenEmail.fitManyTitle'](),
      line: () => m['site.wayOpenEmail.fitManyLine']({ name: OPEN_EMAIL_NAME }),
    },
  ],
  start: {
    lead: () => m['site.wayOpenEmail.startLead'](),
    rest: () => m['site.wayOpenEmail.startRest'](),
  },
  path: siteWayPath(
    {
      id: 'key',
      icon: Key,
      title: () => m['site.wayOpenEmail.startKeyTitle'](),
      line: () => m['site.wayOpenEmail.startKeyLine']({ name: OPEN_EMAIL_NAME }),
    },
    siteWayDomain(
      () => m['site.wayOpenEmail.startDomainTitle'](),
      () => m['site.wayOpenEmail.startDomainLine'](),
    ),
  ),
  comes: {
    lead: () => m['site.wayOpenEmail.comesLead'](),
    rest: () => m['site.wayOpenEmail.comesRest']({ name: OPEN_EMAIL_NAME }),
  },
  features: [
    SITE_WAY_FEATURES.EMAIL_API,
    SITE_WAY_FEATURES.TEMPLATES,
    SITE_WAY_FEATURES.INBOXES,
    SITE_WAY_FEATURES.WEBHOOKS,
    SITE_WAY_FEATURES.LOGS,
    SITE_WAY_FEATURES.METRICS,
  ],
  questions: () => [
    { q: m['site.wayOpenEmail.questionMailbox'](), a: m['site.wayOpenEmail.answerMailbox']() },
    {
      q: m['site.wayOpenEmail.questionNew']({ name: OPEN_EMAIL_NAME }),
      a: m['site.wayOpenEmail.answerNew']({ name: OPEN_EMAIL_NAME }),
    },
    siteWayHosted(),
    siteWayMadeBy(OPEN_EMAIL_NAME, OPEN_EMAIL_NAME),
  ],
}
