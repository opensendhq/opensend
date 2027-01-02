import { SITE_SENDING_WAY_IDS } from '@/constants/site-sending'
import { SITE_SERVER_ENGINE_VERSION } from '@/constants/site-server-versions'
import {
  SITE_WAY_FEATURES,
  SITE_WAY_PART_IDS,
  SITE_WAY_STEP_IDS,
  siteWayDomain,
  siteWayGlance,
  siteWayHosted,
  siteWayPart,
  siteWayPath,
  siteWayStep,
} from '@/constants/site-way'
import type { SiteWayPage } from '@/types/interfaces/site-way'
import {
  CalendarCheck,
  Cpu,
  DoorOpen,
  Hourglass,
  Scales,
  Seal,
  UserCircle,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_ENGINE_NAME, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { ProductMark } from '@repo/ui/components/product-mark'

export const SITE_WAY_ENGINE: SiteWayPage = {
  id: SITE_SENDING_WAY_IDS.ENGINE,
  tag: { icon: ProductMark, label: PRODUCT_ENGINE_NAME, plain: true },
  hero: {
    lead: () => m['site.wayEngine.heroLead'](),
    rest: () =>
      m['site.wayEngine.heroRest']({
        engine: PRODUCT_ENGINE_NAME,
        platform: APP_NAME,
        product: PRODUCT_NAME,
      }),
  },
  glance: siteWayGlance(SITE_SENDING_WAY_IDS.ENGINE, {
    sends: () => m['site.wayEngine.glanceSends'](),
    receives: () => m['site.wayEngine.glanceReceives'](),
    records: () => m['site.wayEngine.glanceRecords'](),
    tracking: () => m['site.wayEngine.glanceTracking'](),
    needs: () => m['site.wayEngine.glanceNeeds'](),
    bill: () => m['site.wayEngine.glanceBill'](),
  }),
  facts: [
    {
      id: 'account',
      icon: UserCircle,
      title: () => m['site.wayEngine.factAccountTitle'](),
      line: () => m['site.wayEngine.factAccountLine'](),
    },
    {
      id: 'process',
      icon: Cpu,
      title: () => m['site.wayEngine.factProcessTitle'](),
      line: () => m['site.wayEngine.factProcessLine'](),
    },
    {
      id: 'source',
      icon: Scales,
      title: () => m['site.wayEngine.factSourceTitle'](),
      line: () => m['site.wayEngine.factSourceLine'](),
    },
    {
      id: 'new',
      icon: Seal,
      title: () => m['site.wayEngine.factNewTitle'](),
      line: () => m['site.wayEngine.factNewLine'](),
    },
  ],
  see: {
    lead: () => m['site.wayEngine.seeLead'](),
    rest: () => m['site.wayEngine.seeRest'](),
  },
  steps: [
    siteWayStep(SITE_WAY_STEP_IDS.SENT, () => m['site.wayEngine.stepSentLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.REASON, () => m['site.wayEngine.stepReasonLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.RECEIVED, () => m['site.wayEngine.stepReceivedLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.BROADCAST, () => m['site.wayEngine.stepBroadcastLine']()),
  ],
  tallest: [SITE_WAY_STEP_IDS.RECEIVED, SITE_WAY_STEP_IDS.BROADCAST],
  split: {
    lead: () => m['site.wayEngine.splitLead'](),
    rest: () => m['site.wayEngine.splitRest'](),
  },
  parts: [
    siteWayPart(SITE_WAY_PART_IDS.DELIVERY, () => m['site.wayEngine.partDeliveryLine']()),
    siteWayPart(SITE_WAY_PART_IDS.RECORDS, () => m['site.wayEngine.partRecordsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.EVENTS, () => m['site.wayEngine.partEventsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.TRACKING, () => m['site.wayEngine.partTrackingLine']()),
    siteWayPart(SITE_WAY_PART_IDS.RECEIVING, () => m['site.wayEngine.partReceivingLine']()),
    siteWayPart(SITE_WAY_PART_IDS.ADDRESS, () => m['site.wayEngine.partAddressLine']()),
  ],
  fit: {
    lead: () => m['site.wayEngine.fitLead'](),
    rest: () => m['site.wayEngine.fitRest'](),
  },
  fits: [
    {
      id: 'steady',
      icon: CalendarCheck,
      title: () => m['site.wayEngine.fitSteadyTitle'](),
      line: () => m['site.wayEngine.fitSteadyLine'](),
    },
    {
      id: 'port',
      icon: DoorOpen,
      title: () => m['site.wayEngine.fitPortTitle'](),
      line: () => m['site.wayEngine.fitPortLine'](),
    },
    {
      id: 'rare',
      icon: Hourglass,
      title: () => m['site.wayEngine.fitRareTitle'](),
      line: () => m['site.wayEngine.fitRareLine'](),
    },
  ],
  start: {
    lead: () => m['site.wayEngine.startLead'](),
    rest: () => m['site.wayEngine.startRest'](),
  },
  path: siteWayPath(
    {
      id: 'port',
      icon: DoorOpen,
      title: () => m['site.wayEngine.startPortTitle'](),
      line: () => m['site.wayEngine.startPortLine'](),
    },
    siteWayDomain(
      () => m['site.wayEngine.startDomainTitle'](),
      () => m['site.wayEngine.startDomainLine'](),
    ),
  ),
  comes: {
    lead: () => m['site.wayEngine.comesLead'](),
    rest: () => m['site.wayEngine.comesRest'](),
  },
  features: [
    SITE_WAY_FEATURES.EMAIL_API,
    SITE_WAY_FEATURES.BROADCASTS,
    SITE_WAY_FEATURES.AUTOMATIONS,
    SITE_WAY_FEATURES.INBOXES,
    SITE_WAY_FEATURES.TEMPLATES,
    SITE_WAY_FEATURES.METRICS,
  ],
  questions: () => [
    {
      q: m['site.wayEngine.questionApart'](),
      a: m['site.wayEngine.answerApart']({ version: SITE_SERVER_ENGINE_VERSION }),
    },
    {
      q: m['site.wayEngine.questionWho'](),
      a: m['site.wayEngine.answerWho']({ platform: APP_NAME, product: PRODUCT_NAME }),
    },
    siteWayHosted(PRODUCT_ENGINE_NAME),
  ],
}
