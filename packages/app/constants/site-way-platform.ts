import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import { SITE_SENDING_WAY_IDS } from '@/constants/site-sending'
import {
  SITE_WAY_FEATURES,
  SITE_WAY_PART_IDS,
  SITE_WAY_STEP_IDS,
  siteWayDomain,
  siteWayGlance,
  siteWayPart,
  siteWayPath,
  siteWayStep,
} from '@/constants/site-way'
import type { SiteWayPage } from '@/types/interfaces/site-way'
import {
  Cloud,
  Database,
  HardDrives,
  Key,
  LockKey,
  Medal,
  PaperPlaneTilt,
  UsersThree,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_ENGINE_NAME, PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { AppMark } from '@repo/ui/components/app-mark'

export const SITE_WAY_PLATFORM: SiteWayPage = {
  id: SITE_SENDING_WAY_IDS.PLATFORM,
  mark: HomepageMarkPlatform,
  tag: { icon: AppMark, label: APP_NAME, plain: true },
  hero: {
    lead: () => m['site.wayPlatform.heroLead']({ platform: APP_NAME }),
    rest: () => m['site.wayPlatform.heroRest']({ platform: APP_NAME, product: PRODUCT_NAME }),
  },
  glance: siteWayGlance(SITE_SENDING_WAY_IDS.PLATFORM, {
    sends: () => m['site.wayPlatform.glanceSends'](),
    receives: () => m['site.wayPlatform.glanceReceives']({ platform: APP_NAME }),
    records: () => m['site.wayPlatform.glanceRecords']({ platform: APP_NAME }),
    tracking: () => m['site.wayPlatform.glanceTracking']({ platform: APP_NAME }),
    needs: () => m['site.wayPlatform.glanceNeeds'](),
    bill: () => m['site.wayPlatform.glanceBill']({ platform: APP_NAME }),
  }),
  facts: [
    {
      id: 'same',
      icon: Cloud,
      title: () => m['site.wayPlatform.factSameTitle'](),
      line: () => m['site.wayPlatform.factSameLine'](),
    },
    {
      id: 'known',
      icon: Medal,
      title: () => m['site.wayPlatform.factKnownTitle'](),
      line: () => m['site.wayPlatform.factKnownLine'](),
    },
    {
      id: 'key',
      icon: LockKey,
      title: () => m['site.wayPlatform.factKeyTitle'](),
      line: () => m['site.wayPlatform.factKeyLine'](),
    },
    {
      id: 'profile',
      icon: UsersThree,
      title: () => m['site.wayPlatform.factProfileTitle'](),
      line: () => m['site.wayPlatform.factProfileLine'](),
    },
  ],
  see: {
    lead: () => m['site.wayPlatform.seeLead']({ platform: APP_NAME }),
    rest: () => m['site.wayPlatform.seeRest']({ platform: APP_NAME }),
  },
  steps: [
    siteWayStep(SITE_WAY_STEP_IDS.SENT, () => m['site.wayPlatform.stepSentLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.BROADCAST, () => m['site.wayPlatform.stepBroadcastLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.RECEIVED, () =>
      m['site.wayPlatform.stepReceivedLine']({ platform: APP_NAME }),
    ),
    siteWayStep(SITE_WAY_STEP_IDS.STOPPED, () =>
      m['site.wayPlatform.stepStoppedLine']({ platform: APP_NAME }),
    ),
  ],
  tallest: [SITE_WAY_STEP_IDS.RECEIVED, SITE_WAY_STEP_IDS.BROADCAST],
  split: {
    lead: () => m['site.wayPlatform.splitLead']({ platform: APP_NAME }),
    rest: () => m['site.wayPlatform.splitRest'](),
  },
  parts: [
    siteWayPart(SITE_WAY_PART_IDS.DELIVERY, () =>
      m['site.wayPlatform.partDeliveryLine']({ platform: APP_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.RECORDS, () =>
      m['site.wayPlatform.partRecordsLine']({ platform: APP_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.EVENTS, () =>
      m['site.wayPlatform.partEventsLine']({ platform: APP_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.TRACKING, () =>
      m['site.wayPlatform.partTrackingLine']({ platform: APP_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.SCHEDULED, () =>
      m['site.wayPlatform.partScheduledLine']({ platform: APP_NAME }),
    ),
    siteWayPart(SITE_WAY_PART_IDS.RECEIVING, () =>
      m['site.wayPlatform.partReceivingLine']({ platform: APP_NAME }),
    ),
  ],
  fit: {
    lead: () => m['site.wayPlatform.fitLead'](),
    rest: () => m['site.wayPlatform.fitRest']({ platform: APP_NAME }),
  },
  fits: [
    {
      id: 'data',
      icon: Database,
      title: () => m['site.wayPlatform.fitDataTitle'](),
      line: () => m['site.wayPlatform.fitDataLine'](),
    },
    {
      id: 'delivery',
      icon: PaperPlaneTilt,
      title: () => m['site.wayPlatform.fitDeliveryTitle'](),
      line: () => m['site.wayPlatform.fitDeliveryLine'](),
    },
    {
      id: 'free',
      icon: HardDrives,
      title: () => m['site.wayPlatform.fitFreeTitle'](),
      line: () => m['site.wayPlatform.fitFreeLine']({ engine: PRODUCT_ENGINE_NAME }),
    },
  ],
  start: {
    lead: () => m['site.wayPlatform.startLead'](),
    rest: () => m['site.wayPlatform.startRest'](),
  },
  path: siteWayPath(
    {
      id: 'key',
      icon: Key,
      title: () => m['site.wayPlatform.startKeyTitle'](),
      line: () => m['site.wayPlatform.startKeyLine']({ platform: APP_NAME }),
    },
    siteWayDomain(
      () => m['site.wayPlatform.startDomainTitle'](),
      () => m['site.wayPlatform.startDomainLine']({ platform: APP_NAME }),
    ),
  ),
  comes: {
    lead: () => m['site.wayPlatform.comesLead'](),
    rest: () => m['site.wayPlatform.comesRest'](),
  },
  features: [
    SITE_WAY_FEATURES.EMAIL_API,
    SITE_WAY_FEATURES.BROADCASTS,
    SITE_WAY_FEATURES.AUTOMATIONS,
    SITE_WAY_FEATURES.INBOXES,
    SITE_WAY_FEATURES.WEBHOOKS,
    SITE_WAY_FEATURES.DOMAINS,
  ],
  questions: () => [
    {
      q: m['site.wayPlatform.questionCloud'](),
      a: m['site.wayPlatform.answerCloud']({ product: PRODUCT_NAME, platform: APP_NAME }),
    },
    {
      q: m['site.wayPlatform.questionWho']({ platform: APP_NAME }),
      a: m['site.wayPlatform.answerWho']({ product: PRODUCT_NAME, platform: APP_NAME }),
    },
    { q: m['site.wayPlatform.questionLater'](), a: m['site.wayPlatform.answerLater']() },
  ],
}
