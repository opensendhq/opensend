import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { SITE_SENDING_WAY_IDS } from '@/constants/site-sending'
import { SITE_SERVER_EVEN_WAYS_VERSION } from '@/constants/site-server-versions'
import { SITE_CLOUDFLARE_CHECKED, SITE_CLOUDFLARE_SOURCE } from '@/constants/site-sending-sources'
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
  siteWaySource,
  siteWayStep,
} from '@/constants/site-way'
import type { SiteWayPage } from '@/types/interfaces/site-way'
import {
  CreditCard,
  Globe,
  Key,
  Megaphone,
  Receipt,
  Rows,
  Scales,
} from '@phosphor-icons/react'
import { CLOUDFLARE_EMAIL_NAME, CLOUDFLARE_NAME } from '@repo/api/constants/cloudflare-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_WAY_CLOUDFLARE: SiteWayPage = {
  id: SITE_SENDING_WAY_IDS.CLOUDFLARE,
  mark: HomepageMarkCloudflare,
  tag: { brand: SITE_SENDING_WAY_IDS.CLOUDFLARE, label: CLOUDFLARE_EMAIL_NAME },
  hero: {
    lead: () => m['site.wayCloudflare.heroLead']({ name: CLOUDFLARE_EMAIL_NAME }),
    rest: () => m['site.wayCloudflare.heroRest']({ product: PRODUCT_NAME }),
  },
  glance: siteWayGlance(SITE_SENDING_WAY_IDS.CLOUDFLARE, {
    sends: () => m['site.wayCloudflare.glanceSends'](),
    receives: () => m['site.wayCloudflare.glanceReceives'](),
    records: () => m['site.wayCloudflare.glanceRecords'](),
    tracking: () => m['site.wayCloudflare.glanceTracking']({ version: SITE_SERVER_EVEN_WAYS_VERSION }),
    needs: () => m['site.wayCloudflare.glanceNeeds'](),
    bill: () => m['site.wayCloudflare.glanceBill'](),
  }),
  facts: [
    {
      id: 'seen',
      icon: Rows,
      title: () => m['site.wayCloudflare.factSeenTitle'](),
      line: () => m['site.wayCloudflare.factSeenLine'](),
    },
    {
      id: 'token',
      icon: Key,
      title: () => m['site.wayCloudflare.factTokenTitle'](),
      line: () => m['site.wayCloudflare.factTokenLine'](),
    },
    {
      id: 'open',
      icon: Scales,
      title: () => m['site.wayCloudflare.factOpenTitle'](),
      line: () => m['site.wayCloudflare.factOpenLine'](),
    },
    {
      id: 'free',
      icon: CreditCard,
      title: () => m['site.wayCloudflare.factFreeTitle'](),
      line: () => m['site.wayCloudflare.factFreeLine'](),
    },
  ],
  see: {
    lead: () => m['site.wayCloudflare.seeLead'](),
    rest: () => m['site.wayCloudflare.seeRest'](),
  },
  steps: [
    siteWayStep(SITE_WAY_STEP_IDS.SENT, () => m['site.wayCloudflare.stepSentLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.REASON, () => m['site.wayCloudflare.stepReasonLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.RECEIVED, () => m['site.wayCloudflare.stepReceivedLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.STOPPED, () => m['site.wayCloudflare.stepStoppedLine']()),
  ],
  tallest: [SITE_WAY_STEP_IDS.RECEIVED],
  split: {
    lead: () => m['site.wayCloudflare.splitLead'](),
    rest: () => m['site.wayCloudflare.splitRest'](),
  },
  parts: [
    siteWayPart(SITE_WAY_PART_IDS.DELIVERY, () => m['site.wayCloudflare.partDeliveryLine']()),
    siteWayPart(SITE_WAY_PART_IDS.RECORDS, () => m['site.wayCloudflare.partRecordsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.EVENTS, () => m['site.wayCloudflare.partEventsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.TRACKING, () => m['site.wayCloudflare.partTrackingLine']()),
    siteWayPart(SITE_WAY_PART_IDS.SCHEDULED, () => m['site.wayCloudflare.partScheduledLine']()),
    siteWayPart(SITE_WAY_PART_IDS.RECEIVING, () => m['site.wayCloudflare.partReceivingLine']()),
  ],
  fit: {
    lead: () => m['site.wayCloudflare.fitLead'](),
    rest: () => m['site.wayCloudflare.fitRest'](),
  },
  fits: [
    {
      id: 'dns',
      icon: Globe,
      title: () => m['site.wayCloudflare.fitDnsTitle'](),
      line: () => m['site.wayCloudflare.fitDnsLine'](),
    },
    {
      id: 'app',
      icon: Receipt,
      title: () => m['site.wayCloudflare.fitAppTitle'](),
      line: () => m['site.wayCloudflare.fitAppLine'](),
    },
    {
      id: 'not',
      icon: Megaphone,
      title: () => m['site.wayCloudflare.fitNotTitle'](),
      line: () => m['site.wayCloudflare.fitNotLine'](),
    },
  ],
  start: {
    lead: () => m['site.wayCloudflare.startLead'](),
    rest: () => m['site.wayCloudflare.startRest'](),
  },
  path: siteWayPath(
    {
      id: 'token',
      icon: Key,
      title: () => m['site.wayCloudflare.startTokenTitle'](),
      line: () => m['site.wayCloudflare.startTokenLine'](),
    },
    siteWayDomain(
      () => m['site.wayCloudflare.startDomainTitle'](),
      () => m['site.wayCloudflare.startDomainLine'](),
    ),
  ),
  comes: {
    lead: () => m['site.wayCloudflare.comesLead'](),
    rest: () => m['site.wayCloudflare.comesRest'](),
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
    { q: m['site.wayCloudflare.questionWorker'](), a: m['site.wayCloudflare.answerWorker']() },
    { q: m['site.wayCloudflare.questionFree'](), a: m['site.wayCloudflare.answerFree']() },
    siteWayHosted(),
    siteWayMadeBy(CLOUDFLARE_NAME, CLOUDFLARE_EMAIL_NAME),
  ],
  source: siteWaySource(CLOUDFLARE_NAME, SITE_CLOUDFLARE_CHECKED, SITE_CLOUDFLARE_SOURCE, () =>
    m['site.cloudflare.rulesDocs'](),
  ),
}
