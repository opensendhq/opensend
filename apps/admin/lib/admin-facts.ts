import { ADMIN_LIST_JOIN, ADMIN_NAME_JOIN } from '@/constants/admin-data'
import {
  ADMIN_BILLED_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_REGION_LABELS,
  ADMIN_METHOD_LABELS,
  ADMIN_PLACE_SOURCE_LABELS,
  ADMIN_SURFACE_LABELS,
} from '@/constants/admin-labels'
import {
  adminAgo,
  adminCount,
  adminCountry,
  adminDay,
  adminLabel,
  adminList,
  adminMoment,
} from '@/lib/admin-format'
import {
  adminBotLabel,
  adminDeviceText,
  adminPlaceOf,
  adminPlanLabel,
  adminSourceOf,
  adminVisitorOf,
} from '@/lib/admin-rows'
import type {
  AdminDomainBody,
  AdminMailboxBody,
  AdminUserBody,
  AdminVisitBody,
  AdminWorkspaceBody,
} from '@repo/api/types/interfaces/admin-contract'
import { m } from '@repo/messages/paraglide/messages'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

const flag = (on: boolean): string => (on ? m['admin.list.yes']() : m['admin.list.no']())

const onOff = (on: boolean): string => (on ? m['admin.settings.on']() : m['admin.settings.off']())

export const adminDomainFacts = (domain: AdminDomainBody | undefined): PropertyListItem[] | null =>
  domain
    ? [
        { id: 'id', label: m['admin.domain.id'](), value: domain.id, copy: domain.id, field: true },
        {
          id: 'name',
          label: m['admin.domain.name'](),
          value: domain.name,
          copy: domain.name,
          field: Boolean(domain.name),
        },
        {
          id: 'workspace',
          label: m['admin.domain.workspace'](),
          value: domain.workspaceName ?? m['admin.domains.workspaceGone'](),
        },
        {
          id: 'owner',
          label: m['admin.domain.owner'](),
          value: domain.owner?.email || m['admin.workspaces.noOwner'](),
        },
        { id: 'plan', label: m['admin.domain.plan'](), value: adminPlanLabel(domain.plan) },
        {
          id: 'region',
          label: m['admin.domain.region'](),
          value: adminLabel(ADMIN_REGION_LABELS, domain.region),
        },
        {
          id: 'openTracking',
          label: m['admin.domain.openTracking'](),
          value: onOff(domain.openTracking),
        },
        {
          id: 'clickTracking',
          label: m['admin.domain.clickTracking'](),
          value: onOff(domain.clickTracking),
        },
        {
          id: 'route',
          label: m['admin.domain.receiving'](),
          value: domain.platformRouteId ?? m['admin.domain.noRoute'](),
          copy: domain.platformRouteId ?? undefined,
          field: domain.platformRouteId !== null,
        },
        {
          id: 'platformDomain',
          label: m['admin.domain.platformDomain'](),
          value: domain.platformDomainId ?? m['admin.list.none'](),
          copy: domain.platformDomainId ?? undefined,
          field: domain.platformDomainId !== null,
        },
        { id: 'keys', label: m['admin.domain.keys'](), value: adminCount(domain.keys) },
        { id: 'added', label: m['admin.domain.added'](), value: adminDay(domain.createdAt) },
        {
          id: 'received',
          label: m['admin.domain.received'](),
          value: adminCount(domain.received.messages),
        },
        {
          id: 'mailboxes',
          label: m['admin.domain.mailboxes'](),
          value: adminCount(domain.received.mailboxes),
        },
        { id: 'spam', label: m['admin.domain.spam'](), value: adminCount(domain.received.spam) },
        {
          id: 'lastReceived',
          label: m['admin.domain.lastReceived'](),
          value: adminAgo(domain.received.lastAt),
        },
      ]
    : null

export const adminMailboxFacts = (
  mailbox: AdminMailboxBody | undefined,
): PropertyListItem[] | null =>
  mailbox
    ? [
        {
          id: 'address',
          label: m['admin.mailbox.address'](),
          value: mailbox.address,
          copy: mailbox.address,
          field: true,
        },
        { id: 'domain', label: m['admin.mailbox.domain'](), value: mailbox.domainName },
        {
          id: 'workspace',
          label: m['admin.mailbox.workspace'](),
          value: mailbox.workspaceName ?? m['admin.domains.workspaceGone'](),
        },
        {
          id: 'received',
          label: m['admin.mailbox.received'](),
          value: adminCount(mailbox.received),
        },
        { id: 'spam', label: m['admin.mailbox.spam'](), value: adminCount(mailbox.spam) },
        { id: 'first', label: m['admin.mailbox.first'](), value: adminMoment(mailbox.firstAt) },
        { id: 'last', label: m['admin.mailbox.last'](), value: adminAgo(mailbox.lastAt) },
      ]
    : null

export const adminUserFacts = (user: AdminUserBody | undefined): PropertyListItem[] | null =>
  user
    ? [
        { id: 'id', label: m['admin.user.id'](), value: user.id, copy: user.id, field: true },
        {
          id: 'email',
          label: m['admin.user.email'](),
          value: user.email,
          copy: user.email,
          field: true,
        },
        { id: 'joined', label: m['admin.user.joined'](), value: adminDay(user.createdAt) },
        { id: 'lastSeen', label: m['admin.user.lastSeen'](), value: adminAgo(user.lastSeenAt) },
        {
          id: 'signIn',
          label: m['admin.user.signIn'](),
          value: adminList(ADMIN_METHOD_LABELS, user.methods),
        },
        { id: 'verified', label: m['admin.user.verified'](), value: flag(user.verified) },
        {
          id: 'twoFactor',
          label: m['admin.user.twoFactor'](),
          value: user.twoFactor ? m['admin.list.on']() : m['admin.list.off'](),
        },
        { id: 'visits', label: m['admin.user.visitsKept'](), value: adminCount(user.visits) },
      ]
    : null

export const adminWorkspaceFacts = (
  workspace: AdminWorkspaceBody | undefined,
): PropertyListItem[] | null =>
  workspace
    ? [
        {
          id: 'id',
          label: m['admin.workspace.id'](),
          value: workspace.id,
          copy: workspace.id,
          field: true,
        },
        {
          id: 'billingEmail',
          label: m['admin.workspace.billingEmail'](),
          value: workspace.billingEmail,
          copy: workspace.billingEmail,
          field: Boolean(workspace.billingEmail),
        },
        { id: 'slug', label: m['admin.workspace.slug'](), value: workspace.slug, mono: true },
        {
          id: 'owner',
          label: m['admin.workspace.owner'](),
          value: workspace.owner?.email || m['admin.workspaces.noOwner'](),
        },
        {
          id: 'plan',
          label: m['admin.workspace.plan'](),
          value: adminPlanLabel(workspace.plan.id, workspace.plan.name),
        },
        {
          id: 'billed',
          label: m['admin.workspace.billed'](),
          value: workspace.plan.interval
            ? adminLabel(ADMIN_BILLED_LABELS, workspace.plan.interval)
            : m['admin.list.none'](),
        },
        workspace.plan.cancelsAt
          ? {
              id: 'cancels',
              label: m['admin.workspace.cancels'](),
              value: adminDay(workspace.plan.cancelsAt),
            }
          : {
              id: 'renews',
              label: m['admin.workspace.renews'](),
              value: adminDay(workspace.plan.renewsAt),
            },
        { id: 'created', label: m['admin.workspace.created'](), value: adminDay(workspace.createdAt) },
        {
          id: 'twoFactorRule',
          label: m['admin.workspace.twoFactorRule'](),
          value: flag(workspace.requireTwoFactor),
        },
        {
          id: 'sentEver',
          label: m['admin.workspace.sentEver'](),
          value: adminCount(workspace.sentEver),
        },
      ]
    : null

const known = (value: string | null): string => value || m['admin.list.unknown']()

const given = (value: string | null): string => value || m['admin.list.none']()

const named = (...parts: (string | null)[]): string =>
  known(parts.filter((part) => part !== null && part !== '').join(ADMIN_NAME_JOIN))

const coded = (name: string | null, code: string | null): string =>
  name && code ? `${name} (${code})` : known(name ?? code)

const sized = (width: number | null, height: number | null): string =>
  width !== null && height !== null
    ? m['admin.visit.size']({ width: adminCount(width), height: adminCount(height) })
    : m['admin.list.unknown']()

const maybe = (on: boolean | null): string => (on === null ? m['admin.list.unknown']() : flag(on))

export const adminVisitFacts = (visit: AdminVisitBody | undefined): PropertyListItem[] | null =>
  visit
    ? [
        { id: 'id', label: m['admin.visit.id'](), value: visit.id, copy: visit.id, field: true },
        {
          id: 'address',
          label: m['admin.visit.address'](),
          value: visit.ip ?? m['admin.visit.noAddressTitle'](),
          copy: visit.ip ?? undefined,
          field: visit.ip !== null,
        },
        { id: 'at', label: m['admin.visit.at'](), value: adminMoment(visit.at) },
        { id: 'page', label: m['admin.visit.page'](), value: known(visit.path), mono: true },
        {
          id: 'surface',
          label: m['admin.visit.surface'](),
          value: adminLabel(ADMIN_SURFACE_LABELS, visit.surface),
        },
        { id: 'visitor', label: m['admin.visit.visitor'](), value: adminVisitorOf(visit) },
        {
          id: 'place',
          label: m['admin.visit.place'](),
          value: adminPlaceOf(visit.city, visit.countryCode),
        },
        {
          id: 'device',
          label: m['admin.visit.device'](),
          value: adminDeviceText(visit),
        },
        ...(visit.bot || visit.botReason
          ? [
              {
                id: 'bot',
                label: m['admin.visit.bot'](),
                value: adminBotLabel(visit.bot, visit.botReason),
              },
            ]
          : []),
      ]
    : null

export const adminVisitPlaceFacts = (visit: AdminVisitBody): PropertyListItem[] => [
  {
    id: 'country',
    label: m['admin.visit.country'](),
    value: visit.countryCode ? coded(adminCountry(visit.countryCode), visit.countryCode) : known(null),
  },
  { id: 'region', label: m['admin.visit.region'](), value: coded(visit.regionName, visit.regionCode) },
  { id: 'city', label: m['admin.visit.city'](), value: known(visit.city) },
  { id: 'postalCode', label: m['admin.visit.postalCode'](), value: known(visit.postalCode) },
  {
    id: 'coordinates',
    label: m['admin.visit.coordinates'](),
    value:
      visit.latitude !== null && visit.longitude !== null
        ? [visit.latitude, visit.longitude].join(ADMIN_LIST_JOIN)
        : known(null),
    mono: visit.latitude !== null,
  },
  { id: 'timezone', label: m['admin.visit.timezone'](), value: known(visit.timezone) },
  { id: 'continent', label: m['admin.visit.continent'](), value: known(visit.continentCode) },
  { id: 'eu', label: m['admin.visit.eu'](), value: maybe(visit.isEu) },
  {
    id: 'asn',
    label: m['admin.visit.asn'](),
    value:
      visit.asnNumber !== null
        ? m['admin.visit.asnValue']({ number: String(visit.asnNumber), name: known(visit.asnName) })
        : known(visit.asnName),
  },
  {
    id: 'placeSource',
    label: m['admin.visit.placeSource'](),
    value: visit.placeSource
      ? adminLabel(ADMIN_PLACE_SOURCE_LABELS, visit.placeSource)
      : m['admin.visit.placeNone'](),
  },
]

export const adminVisitDeviceFacts = (visit: AdminVisitBody): PropertyListItem[] => [
  { id: 'browser', label: m['admin.visit.browser'](), value: named(visit.browserName, visit.browserVersion) },
  { id: 'engine', label: m['admin.visit.engine'](), value: named(visit.engineName, visit.engineVersion) },
  { id: 'system', label: m['admin.visit.system'](), value: named(visit.osName, visit.osVersion) },
  { id: 'kind', label: m['admin.visit.kind'](), value: adminLabel(ADMIN_DEVICE_LABELS, visit.device) },
  { id: 'vendor', label: m['admin.visit.vendor'](), value: known(visit.deviceVendor) },
  { id: 'model', label: m['admin.visit.model'](), value: known(visit.deviceModel) },
  { id: 'cpu', label: m['admin.visit.cpu'](), value: known(visit.cpuArch) },
  { id: 'screen', label: m['admin.visit.screen'](), value: sized(visit.screenWidth, visit.screenHeight) },
  {
    id: 'viewport',
    label: m['admin.visit.viewport'](),
    value: sized(visit.viewportWidth, visit.viewportHeight),
  },
  {
    id: 'pixelRatio',
    label: m['admin.visit.pixelRatio'](),
    value: visit.pixelRatio === null ? known(null) : String(visit.pixelRatio),
  },
  { id: 'language', label: m['admin.visit.language'](), value: known(visit.language) },
  { id: 'browserTimezone', label: m['admin.visit.browserTimezone'](), value: known(visit.browserTimezone) },
  {
    id: 'agent',
    label: m['admin.visit.agent'](),
    value: known(visit.userAgent),
    copy: visit.userAgent || undefined,
    field: Boolean(visit.userAgent),
  },
]

export const adminVisitSourceFacts = (visit: AdminVisitBody): PropertyListItem[] => [
  { id: 'entry', label: m['admin.visit.entry'](), value: flag(visit.entry) },
  { id: 'referrerHost', label: m['admin.visit.referrerHost'](), value: adminSourceOf(visit.referrerHost) },
  { id: 'referrer', label: m['admin.visit.referrer'](), value: given(visit.referrer), mono: Boolean(visit.referrer) },
  { id: 'previous', label: m['admin.visit.previous'](), value: given(visit.previousPath), mono: Boolean(visit.previousPath) },
  { id: 'utmSource', label: m['admin.visit.utmSource'](), value: given(visit.utmSource) },
  { id: 'utmMedium', label: m['admin.visit.utmMedium'](), value: given(visit.utmMedium) },
  { id: 'utmCampaign', label: m['admin.visit.utmCampaign'](), value: given(visit.utmCampaign) },
  { id: 'utmTerm', label: m['admin.visit.utmTerm'](), value: given(visit.utmTerm) },
  { id: 'utmContent', label: m['admin.visit.utmContent'](), value: given(visit.utmContent) },
]
