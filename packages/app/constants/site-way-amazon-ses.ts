import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { AMAZON_SES_PLAN_PRICES, SENDING_PRICES_MONTH } from '@/constants/sending-prices'
import { SITE_SENDING_WAY_IDS } from '@/constants/site-sending'
import { SITE_AMAZON_SES_CHECKED, SITE_AMAZON_SES_SOURCE } from '@/constants/site-sending-sources'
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
import { sendingPrice } from '@/lib/sending-prices'
import type { SiteWayPage } from '@/types/interfaces/site-way'
import {
  ArrowsDownUp,
  ChartLineUp,
  Cloud,
  Flask,
  Key,
  Megaphone,
  Scroll,
  UsersThree,
} from '@phosphor-icons/react'
import { AMAZON_NAME, AMAZON_SES_NAME, AMAZON_SES_STEM } from '@repo/api/constants/amazon-ses-names'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_WAY_AMAZON_SES: SiteWayPage = {
  id: SITE_SENDING_WAY_IDS.AMAZON_SES,
  mark: HomepageMarkAmazonSes,
  tag: { brand: SITE_SENDING_WAY_IDS.AMAZON_SES, label: AMAZON_SES_NAME },
  hero: {
    lead: () => m['site.wayAmazonSes.heroLead']({ name: AMAZON_SES_NAME }),
    rest: () => m['site.wayAmazonSes.heroRest']({ product: PRODUCT_NAME }),
  },
  glance: siteWayGlance(SITE_SENDING_WAY_IDS.AMAZON_SES, {
    sends: () => m['site.wayAmazonSes.glanceSends'](),
    receives: () => m['site.wayAmazonSes.glanceReceives'](),
    records: () => m['site.wayAmazonSes.glanceRecords'](),
    tracking: () => m['site.wayAmazonSes.glanceTracking'](),
    needs: () => m['site.wayAmazonSes.glanceNeeds'](),
    bill: () => m['site.wayAmazonSes.glanceBill'](),
  }),
  facts: [
    {
      id: 'broadcasts',
      icon: Megaphone,
      title: () => m['site.wayAmazonSes.factBroadcastsTitle'](),
      line: () => m['site.wayAmazonSes.factBroadcastsLine'](),
    },
    {
      id: 'reach',
      icon: ArrowsDownUp,
      title: () => m['site.wayAmazonSes.factReachTitle'](),
      line: () => m['site.wayAmazonSes.factReachLine'](),
    },
    {
      id: 'tenant',
      icon: UsersThree,
      title: () => m['site.wayAmazonSes.factTenantTitle'](),
      line: () => m['site.wayAmazonSes.factTenantLine'](),
    },
    {
      id: 'policy',
      icon: Scroll,
      title: () => m['site.wayAmazonSes.factPolicyTitle'](),
      line: () => m['site.wayAmazonSes.factPolicyLine'](),
    },
  ],
  see: {
    lead: () => m['site.wayAmazonSes.seeLead'](),
    rest: () => m['site.wayAmazonSes.seeRest'](),
  },
  steps: [
    siteWayStep(SITE_WAY_STEP_IDS.SENT, () => m['site.wayAmazonSes.stepSentLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.BROADCAST, () => m['site.wayAmazonSes.stepBroadcastLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.RECEIVED, () => m['site.wayAmazonSes.stepReceivedLine']()),
    siteWayStep(SITE_WAY_STEP_IDS.STOPPED, () => m['site.wayAmazonSes.stepStoppedLine']()),
  ],
  tallest: [SITE_WAY_STEP_IDS.RECEIVED, SITE_WAY_STEP_IDS.BROADCAST],
  split: {
    lead: () => m['site.wayAmazonSes.splitLead'](),
    rest: () => m['site.wayAmazonSes.splitRest']({ stem: AMAZON_SES_STEM }),
  },
  parts: [
    siteWayPart(SITE_WAY_PART_IDS.DELIVERY, () => m['site.wayAmazonSes.partDeliveryLine']()),
    siteWayPart(SITE_WAY_PART_IDS.RECORDS, () => m['site.wayAmazonSes.partRecordsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.EVENTS, () => m['site.wayAmazonSes.partEventsLine']()),
    siteWayPart(SITE_WAY_PART_IDS.TRACKING, () => m['site.wayAmazonSes.partTrackingLine']()),
    siteWayPart(SITE_WAY_PART_IDS.SCHEDULED, () => m['site.wayAmazonSes.partScheduledLine']()),
    siteWayPart(SITE_WAY_PART_IDS.SUPPRESSIONS, () =>
      m['site.wayAmazonSes.partSuppressionsLine'](),
    ),
  ],
  fit: {
    lead: () => m['site.wayAmazonSes.fitLead'](),
    rest: () => m['site.wayAmazonSes.fitRest'](),
  },
  fits: [
    {
      id: 'volume',
      icon: ChartLineUp,
      title: () => m['site.wayAmazonSes.fitVolumeTitle'](),
      line: () =>
        m['site.wayAmazonSes.fitVolumeLine']({
          price: sendingPrice(AMAZON_SES_PLAN_PRICES.ESSENTIALS.tiers[0]?.perThousand ?? 0),
          month: SENDING_PRICES_MONTH,
        }),
    },
    {
      id: 'aws',
      icon: Cloud,
      title: () => m['site.wayAmazonSes.fitAwsTitle'](),
      line: () => m['site.wayAmazonSes.fitAwsLine'](),
    },
    {
      id: 'new',
      icon: Flask,
      title: () => m['site.wayAmazonSes.fitNewTitle'](),
      line: () => m['site.wayAmazonSes.fitNewLine'](),
    },
  ],
  start: {
    lead: () => m['site.wayAmazonSes.startLead'](),
    rest: () => m['site.wayAmazonSes.startRest'](),
  },
  path: siteWayPath(
    {
      id: 'key',
      icon: Key,
      title: () => m['site.wayAmazonSes.startKeyTitle'](),
      line: () => m['site.wayAmazonSes.startKeyLine'](),
    },
    siteWayDomain(
      () => m['site.wayAmazonSes.startDomainTitle'](),
      () => m['site.wayAmazonSes.startDomainLine'](),
    ),
  ),
  comes: {
    lead: () => m['site.wayAmazonSes.comesLead'](),
    rest: () => m['site.wayAmazonSes.comesRest'](),
  },
  features: [
    SITE_WAY_FEATURES.EMAIL_API,
    SITE_WAY_FEATURES.BROADCASTS,
    SITE_WAY_FEATURES.AUDIENCES,
    SITE_WAY_FEATURES.AUTOMATIONS,
    SITE_WAY_FEATURES.INBOXES,
    SITE_WAY_FEATURES.TEMPLATES,
  ],
  questions: () => [
    { q: m['site.wayAmazonSes.questionReach'](), a: m['site.wayAmazonSes.answerReach']() },
    { q: m['site.wayAmazonSes.questionTeams'](), a: m['site.wayAmazonSes.answerTeams']() },
    siteWayHosted(),
    siteWayMadeBy(AMAZON_NAME, AMAZON_SES_NAME),
  ],
  source: siteWaySource(AMAZON_NAME, SITE_AMAZON_SES_CHECKED, SITE_AMAZON_SES_SOURCE, () =>
    m['site.amazonSes.rulesDocs'](),
  ),
}
