import {
  ADMIN_LIST_JOIN,
  ADMIN_NAME_JOIN,
  ADMIN_PLAN_CURRENCY,
  ADMIN_OFFSET_MINUTES_PER_HOUR,
  ADMIN_OFFSET_PAD,
  ADMIN_OFFSET_ZERO,
} from '@/constants/admin-data'
import {
  ADMIN_ACTIVITY_KIND_LABELS,
  ADMIN_ACTIVITY_OUTCOME_LOOKS,
  ADMIN_ACTIVITY_WAY_LABELS,
  ADMIN_BILLED_LABELS,
  ADMIN_BROWSER_LABELS,
  ADMIN_DEVICE_LABELS,
  ADMIN_EMAIL_ORIGIN_LABELS,
  ADMIN_EMAIL_STATUS_LOOKS,
  ADMIN_INTERVAL_LABELS,
  ADMIN_LETTER_LABELS,
  ADMIN_METHOD_LABELS,
  ADMIN_MODE_LABELS,
  ADMIN_PLACE_SOURCE_LABELS,
  ADMIN_REGION_LABELS,
  ADMIN_SURFACE_LABELS,
  ADMIN_SYSTEM_LABELS,
  ADMIN_SYSTEM_MAIL_STATUS_LOOKS,
} from '@/constants/admin-labels'
import {
  adminAgo,
  adminCount,
  adminCountry,
  adminDay,
  adminLabel,
  adminList,
  adminLook,
  adminMoment,
  adminMoney,
} from '@/lib/admin-format'
import {
  adminActivityWhere,
  adminBotLabel,
  adminDeviceText,
  adminLetterItem,
  adminMailWorkspace,
  adminPlaceOf,
  adminPlanLabel,
  adminSourceOf,
  adminVisitorOf,
} from '@/lib/admin-rows'
import type {
  AdminActivityBody,
  AdminActivityTarget,
  AdminBillingCustomer,
  AdminBillingTotal,
  AdminDomainBody,
  AdminEmailBody,
  AdminMailboxBody,
  AdminSystemMailBody,
  AdminSystemMailLetterBody,
  AdminUserBody,
  AdminVisitBody,
  AdminWorkspaceBillingBody,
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
        {
          id: 'keys',
          label: m['admin.domain.keys'](),
          value: adminCount(domain.keys),
          counted: true,
        },
        { id: 'added', label: m['admin.domain.added'](), value: adminDay(domain.createdAt) },
        {
          id: 'received',
          label: m['admin.domain.received'](),
          value: adminCount(domain.received.messages),
          counted: true,
        },
        {
          id: 'mailboxes',
          label: m['admin.domain.mailboxes'](),
          value: adminCount(domain.received.mailboxes),
          counted: true,
        },
        {
          id: 'spam',
          label: m['admin.domain.spam'](),
          value: adminCount(domain.received.spam),
          counted: true,
        },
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
          counted: true,
        },
        {
          id: 'spam',
          label: m['admin.mailbox.spam'](),
          value: adminCount(mailbox.spam),
          counted: true,
        },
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
        {
          id: 'visits',
          label: m['admin.user.visitsKept'](),
          value: adminCount(user.visits),
          counted: true,
        },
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
          counted: true,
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

const numbered = (value: number | null, shown: (text: string) => string = (text) => text): string =>
  value === null ? m['admin.list.unknown']() : shown(adminCount(value))

const offsetOf = (minutes: number | null): string => {
  if (minutes === null) return m['admin.list.unknown']()
  const ahead = -minutes
  const hours = Math.floor(Math.abs(ahead) / ADMIN_OFFSET_MINUTES_PER_HOUR)
  const rest = Math.abs(ahead) % ADMIN_OFFSET_MINUTES_PER_HOUR
  return m['admin.visit.offsetValue']({
    sign: ahead < 0 ? m['admin.visit.offsetBehind']() : m['admin.visit.offsetAhead'](),
    hours: String(hours).padStart(ADMIN_OFFSET_PAD, ADMIN_OFFSET_ZERO),
    minutes: String(rest).padStart(ADMIN_OFFSET_PAD, ADMIN_OFFSET_ZERO),
  })
}

const listed = (values: string[] | null): string =>
  values?.length ? values.join(ADMIN_LIST_JOIN) : m['admin.list.unknown']()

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
  { id: 'languages', label: m['admin.visit.languages'](), value: listed(visit.languages) },
  { id: 'acceptLanguage', label: m['admin.visit.acceptLanguage'](), value: known(visit.acceptLanguage) },
  { id: 'browserTimezone', label: m['admin.visit.browserTimezone'](), value: known(visit.browserTimezone) },
  { id: 'timezoneOffset', label: m['admin.visit.timezoneOffset'](), value: offsetOf(visit.timezoneOffset) },
  { id: 'colorDepth', label: m['admin.visit.colorDepth'](), value: numbered(visit.colorDepth, (bits) => m['admin.visit.bitsValue']({ bits })) },
  { id: 'orientation', label: m['admin.visit.orientation'](), value: known(visit.orientation) },
  { id: 'touchPoints', label: m['admin.visit.touchPoints'](), value: numbered(visit.touchPoints) },
  { id: 'cores', label: m['admin.visit.cores'](), value: numbered(visit.cores) },
  { id: 'memory', label: m['admin.visit.memory'](), value: numbered(visit.memory, (size) => m['admin.visit.memoryValue']({ size })) },
  {
    id: 'colorScheme',
    label: m['admin.visit.colorScheme'](),
    value:
      visit.prefersDark === null
        ? m['admin.list.unknown']()
        : visit.prefersDark
          ? m['admin.visit.schemeDark']()
          : m['admin.visit.schemeLight'](),
  },
  { id: 'reducedMotion', label: m['admin.visit.reducedMotion'](), value: maybe(visit.reducedMotion) },
  { id: 'standalone', label: m['admin.visit.standalone'](), value: maybe(visit.standalone) },
  { id: 'cookies', label: m['admin.visit.cookies'](), value: maybe(visit.cookies) },
  { id: 'doNotTrack', label: m['admin.visit.doNotTrack'](), value: maybe(visit.doNotTrack) },
  { id: 'privacyControl', label: m['admin.visit.privacyControl'](), value: maybe(visit.privacyControl) },
  { id: 'online', label: m['admin.visit.online'](), value: maybe(visit.online) },
  { id: 'connection', label: m['admin.visit.connection'](), value: known(visit.connection) },
  { id: 'downlink', label: m['admin.visit.downlink'](), value: numbered(visit.downlink, (speed) => m['admin.visit.speedValue']({ speed })) },
  { id: 'roundTrip', label: m['admin.visit.roundTrip'](), value: numbered(visit.roundTrip, (ms) => m['admin.visit.msValue']({ ms })) },
  { id: 'saveData', label: m['admin.visit.saveData'](), value: maybe(visit.saveData) },
  { id: 'brands', label: m['admin.visit.brands'](), value: listed(visit.hintBrands) },
  { id: 'hintMobile', label: m['admin.visit.hintMobile'](), value: maybe(visit.hintMobile) },
  { id: 'platform', label: m['admin.visit.platform'](), value: named(visit.hintPlatform, visit.hintPlatformVersion) },
  { id: 'hintModel', label: m['admin.visit.hintModel'](), value: known(visit.hintModel) },
  { id: 'architecture', label: m['admin.visit.architecture'](), value: named(visit.hintArchitecture, visit.hintBitness) },
  { id: 'colo', label: m['admin.visit.colo'](), value: known(visit.colo) },
  { id: 'httpProtocol', label: m['admin.visit.httpProtocol'](), value: known(visit.httpProtocol) },
  { id: 'tlsVersion', label: m['admin.visit.tlsVersion'](), value: known(visit.tlsVersion) },
  { id: 'tcpRoundTrip', label: m['admin.visit.tcpRoundTrip'](), value: numbered(visit.tcpRoundTrip, (ms) => m['admin.visit.msValue']({ ms })) },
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
  { id: 'query', label: m['admin.visit.query'](), value: given(visit.query), mono: Boolean(visit.query) },
  { id: 'title', label: m['admin.visit.title'](), value: given(visit.title) },
  { id: 'host', label: m['admin.visit.host'](), value: given(visit.host), mono: Boolean(visit.host) },
  { id: 'navigation', label: m['admin.visit.navigation'](), value: known(visit.navigation) },
  { id: 'protocol', label: m['admin.visit.protocol'](), value: known(visit.protocol) },
  { id: 'firstByte', label: m['admin.visit.firstByte'](), value: numbered(visit.firstByteMs, (ms) => m['admin.visit.msValue']({ ms })) },
  { id: 'ready', label: m['admin.visit.ready'](), value: numbered(visit.readyMs, (ms) => m['admin.visit.msValue']({ ms })) },
  { id: 'load', label: m['admin.visit.load'](), value: numbered(visit.loadMs, (ms) => m['admin.visit.msValue']({ ms })) },
  { id: 'historyLength', label: m['admin.visit.historyLength'](), value: numbered(visit.historyLength) },
  { id: 'viewId', label: m['admin.visit.viewId'](), value: given(visit.viewId), mono: Boolean(visit.viewId) },
  { id: 'tabId', label: m['admin.visit.tabId'](), value: given(visit.tabId), mono: Boolean(visit.tabId) },
]

export const adminActivityFacts = (
  event: AdminActivityBody | undefined,
): PropertyListItem[] | null =>
  event
    ? [
        { id: 'id', label: m['admin.activity.id'](), value: event.id, copy: event.id, field: true },
        { id: 'at', label: m['admin.activity.at'](), value: adminMoment(event.at) },
        {
          id: 'person',
          label: m['admin.activity.person'](),
          value: event.userEmail ?? event.userName ?? m['admin.activity.personGone'](),
        },
        {
          id: 'kind',
          label: m['admin.activity.kind'](),
          value: adminLabel(ADMIN_ACTIVITY_KIND_LABELS, event.kind),
        },
        {
          id: 'where',
          label: m['admin.activity.where'](),
          value: adminActivityWhere(event),
          mono: Boolean(event.path),
        },
        {
          id: 'workspace',
          label: m['admin.activity.workspace'](),
          value:
            event.workspaceName ??
            (event.workspaceId ? m['admin.domains.workspaceGone']() : m['admin.list.none']()),
        },
        {
          id: 'place',
          label: m['admin.activity.place'](),
          value: adminPlaceOf(event.city, event.countryCode),
        },
        { id: 'device', label: m['admin.activity.device'](), value: adminDeviceText(event) },
      ]
    : null

const targetFacts = (target: AdminActivityTarget | null): PropertyListItem[] =>
  target
    ? [
        { id: 'label', label: m['admin.activity.targetLabel'](), value: given(target.label) },
        { id: 'tag', label: m['admin.activity.element'](), value: given(target.tag), mono: Boolean(target.tag) },
        { id: 'role', label: m['admin.activity.role'](), value: given(target.role) },
        { id: 'href', label: m['admin.activity.href'](), value: given(target.href), mono: Boolean(target.href) },
        { id: 'elementName', label: m['admin.activity.elementName'](), value: given(target.name) },
        {
          id: 'elementId',
          label: m['admin.activity.elementId'](),
          value: given(target.elementId),
          mono: Boolean(target.elementId),
        },
        { id: 'type', label: m['admin.activity.type'](), value: given(target.type) },
        ...(target.checked === null
          ? []
          : [{ id: 'checked', label: m['admin.activity.checked'](), value: flag(target.checked) }]),
        ...(target.fields.length
          ? [
              {
                id: 'fields',
                label: m['admin.activity.fields'](),
                value: target.fields.join(ADMIN_LIST_JOIN),
                mono: true,
              },
            ]
          : []),
      ]
    : []

export const adminActivityWhatFacts = (event: AdminActivityBody): PropertyListItem[] => [
  { id: 'name', label: m['admin.activity.name'](), value: known(event.name || null) },
  ...(event.via
    ? [
        {
          id: 'via',
          label: m['admin.activity.via'](),
          value: adminLabel(ADMIN_ACTIVITY_WAY_LABELS, event.via),
        },
      ]
    : []),
  ...(event.outcome
    ? [
        {
          id: 'outcome',
          label: m['admin.activity.outcome'](),
          value: adminLook(ADMIN_ACTIVITY_OUTCOME_LOOKS, event.outcome).label(),
        },
      ]
    : []),
  ...(event.subjectId
    ? [
        {
          id: 'subject',
          label: m['admin.activity.subject'](),
          value: event.subjectId,
          copy: event.subjectId,
          field: true,
        },
      ]
    : []),
  ...targetFacts(event.target),
]

export const adminActivityPageFacts = (event: AdminActivityBody): PropertyListItem[] => [
  { id: 'path', label: m['admin.activity.path'](), value: given(event.path), mono: Boolean(event.path) },
  { id: 'query', label: m['admin.activity.query'](), value: given(event.query), mono: Boolean(event.query) },
  { id: 'title', label: m['admin.activity.title'](), value: given(event.title) },
  {
    id: 'surface',
    label: m['admin.activity.surface'](),
    value: event.surface ? adminLabel(ADMIN_SURFACE_LABELS, event.surface) : m['admin.list.none'](),
  },
  { id: 'viewId', label: m['admin.visit.viewId'](), value: given(event.viewId), mono: Boolean(event.viewId) },
  { id: 'tabId', label: m['admin.visit.tabId'](), value: given(event.tabId), mono: Boolean(event.tabId) },
  { id: 'sequence', label: m['admin.activity.sequence'](), value: numbered(event.sequence) },
  {
    id: 'clientAt',
    label: m['admin.activity.clientAt'](),
    value: event.clientAt ? adminMoment(event.clientAt) : m['admin.list.none'](),
  },
]

export const adminActivityDeviceFacts = (event: AdminActivityBody): PropertyListItem[] => [
  {
    id: 'address',
    label: m['admin.visit.address'](),
    value: event.ip ?? m['admin.visit.noAddressTitle'](),
    copy: event.ip ?? undefined,
    field: event.ip !== null,
  },
  { id: 'country', label: m['admin.visit.country'](), value: adminCountry(event.countryCode) },
  { id: 'region', label: m['admin.visit.region'](), value: known(event.regionName) },
  { id: 'city', label: m['admin.visit.city'](), value: known(event.city) },
  { id: 'timezone', label: m['admin.visit.timezone'](), value: known(event.timezone) },
  { id: 'network', label: m['admin.visit.asn'](), value: known(event.asnName) },
  { id: 'browser', label: m['admin.visit.browser'](), value: adminLabel(ADMIN_BROWSER_LABELS, event.browser) },
  { id: 'system', label: m['admin.visit.system'](), value: adminLabel(ADMIN_SYSTEM_LABELS, event.system) },
  { id: 'kind', label: m['admin.visit.kind'](), value: adminLabel(ADMIN_DEVICE_LABELS, event.device) },
  {
    id: 'agent',
    label: m['admin.visit.agent'](),
    value: known(event.userAgent || null),
    copy: event.userAgent || undefined,
    field: Boolean(event.userAgent),
  },
]

const planStateOf = (workspace: AdminWorkspaceBody): string => {
  if (workspace.plan.held) return m['admin.billing.stateHeld']()
  if (workspace.plan.owes) {
    return workspace.plan.interval
      ? m['admin.billing.stateOwes']()
      : m['admin.billing.stateOwesAfter']()
  }
  if (workspace.plan.cancelsAt) {
    return m['admin.billing.stateEnding']({ day: adminDay(workspace.plan.cancelsAt) })
  }
  if (workspace.plan.next) {
    return m['admin.billing.stateMoving']({
      plan: workspace.plan.next.name,
      day: adminDay(workspace.plan.next.startsAt),
    })
  }
  return workspace.plan.interval ? m['admin.billing.statePaying']() : m['admin.billing.stateUnpaid']()
}

const extraCeilingOf = (billing: AdminWorkspaceBillingBody | undefined): string => {
  const limit = billing?.extra.limit ?? null
  if (limit === null) return m['admin.list.none']()
  return limit === 0
    ? m['admin.billing.extraCeilingOff']()
    : m['admin.billing.extraCeilingValue']({ count: adminCount(limit) })
}

export const adminBillingPlanFacts = (
  workspace: AdminWorkspaceBody,
  billing: AdminWorkspaceBillingBody | undefined,
): PropertyListItem[] => [
  {
    id: 'plan',
    label: m['admin.workspace.plan'](),
    value: adminPlanLabel(workspace.plan.id, workspace.plan.name),
  },
  {
    id: 'price',
    label: m['admin.billing.price'](),
    value:
      billing?.priceCents === null || billing?.priceCents === undefined
        ? m['admin.list.none']()
        : m['admin.billing.priceValue']({
            amount: adminMoney(billing.priceCents, ADMIN_PLAN_CURRENCY),
            interval: adminLabel(ADMIN_INTERVAL_LABELS, workspace.plan.interval ?? ''),
          }),
    counted: true,
  },
  { id: 'state', label: m['admin.billing.state'](), value: planStateOf(workspace) },
  {
    id: 'billed',
    label: m['admin.workspace.billed'](),
    value: workspace.plan.interval
      ? adminLabel(ADMIN_BILLED_LABELS, workspace.plan.interval)
      : m['admin.list.none'](),
  },
  { id: 'paidUntil', label: m['admin.billing.paidUntil'](), value: adminDay(workspace.plan.paidUntil) },
  { id: 'month', label: m['admin.billing.month'](), value: adminDay(workspace.plan.renewsAt) },
  {
    id: 'extra',
    label: m['admin.billing.extra'](),
    value:
      billing?.extraEmailCents === null || billing?.extraEmailCents === undefined
        ? m['admin.billing.extraNone']()
        : m['admin.billing.extraValue']({
            amount: adminMoney(billing.extraEmailCents, ADMIN_PLAN_CURRENCY),
          }),
  },
  {
    id: 'extraMonth',
    label: m['admin.billing.extraMonth'](),
    value: billing?.extra.emails
      ? m['admin.billing.extraMonthValue']({
          count: adminCount(billing.extra.emails),
          amount: adminMoney(billing.extra.cents, ADMIN_PLAN_CURRENCY),
        })
      : m['admin.list.none'](),
    counted: true,
  },
  {
    id: 'extraCeiling',
    label: m['admin.billing.extraCeiling'](),
    value: extraCeilingOf(billing),
    counted: true,
  },
  {
    id: 'billingEmail',
    label: m['admin.workspace.billingEmail'](),
    value: workspace.billingEmail || m['admin.list.none'](),
    copy: workspace.billingEmail || undefined,
    field: Boolean(workspace.billingEmail),
  },
]

export const adminBillingCustomerFacts = (customer: AdminBillingCustomer): PropertyListItem[] => [
  { id: 'id', label: m['admin.billing.customerId'](), value: customer.id, copy: customer.id, field: true },
  { id: 'email', label: m['admin.billing.customerEmail'](), value: known(customer.email) },
  { id: 'name', label: m['admin.billing.customerName'](), value: known(customer.name) },
  { id: 'country', label: m['admin.billing.customerCountry'](), value: adminCountry(customer.country) },
  { id: 'since', label: m['admin.billing.customerSince'](), value: adminDay(customer.createdAt) },
]

export const adminBillingTotalFacts = (totals: AdminBillingTotal[]): PropertyListItem[] =>
  totals.map((total) => ({
    id: total.currency,
    label: m['admin.billing.paidIn']({ currency: total.currency.toUpperCase() }),
    value: m['admin.billing.totalValue']({
      paid: adminMoney(total.paidCents, total.currency),
      refunded: adminMoney(total.refundedCents, total.currency),
      count: adminCount(total.orders),
    }),
    counted: true,
  }))

const addressesOf = (list: string[]): string =>
  list.length ? list.join(ADMIN_LIST_JOIN) : m['admin.list.none']()

const sentByOf = (email: AdminEmailBody): string => {
  const origin = adminLabel(ADMIN_EMAIL_ORIGIN_LABELS, email.origin)
  if (email.automation) {
    return m['admin.send.byAutomation']({ origin, id: email.automation.automationId })
  }
  if (email.broadcastId) return m['admin.send.byBroadcast']({ origin, id: email.broadcastId })
  return origin
}

export const adminSystemMailFacts = (
  email: AdminSystemMailBody | undefined,
): PropertyListItem[] | null =>
  email
    ? [
        { id: 'id', label: m['admin.send.id'](), value: email.id, copy: email.id, field: true },
        {
          id: 'letter',
          label: m['admin.systemMails.letterLabel'](),
          value: adminLabel(ADMIN_LETTER_LABELS, email.letter),
        },
        {
          id: 'workspace',
          label: m['admin.send.workspace'](),
          value: adminMailWorkspace(email.workspace),
        },
        { id: 'to', label: m['admin.send.to'](), value: email.to, copy: email.to, field: true },
        {
          id: 'replyTo',
          label: m['admin.send.replyTo'](),
          value: email.replyTo || m['admin.list.none'](),
        },
        {
          id: 'status',
          label: m['admin.send.status'](),
          value: ADMIN_SYSTEM_MAIL_STATUS_LOOKS[email.status].label(),
        },
        ...(email.failure
          ? [{ id: 'failure', label: m['admin.systemMail.failure'](), value: email.failure }]
          : []),
        {
          id: 'opens',
          label: m['admin.systemMails.columnOpens'](),
          value: adminCount(email.opens),
          counted: true,
        },
        {
          id: 'clicks',
          label: m['admin.systemMails.columnClicks'](),
          value: adminCount(email.clicks),
          counted: true,
        },
        {
          id: 'platform',
          label: m['admin.send.platform'](),
          value: email.providerId ?? m['admin.send.notHanded'](),
          copy: email.providerId ?? undefined,
          field: email.providerId !== null,
        },
        { id: 'created', label: m['admin.send.created'](), value: adminMoment(email.createdAt) },
        {
          id: 'lastEvent',
          label: m['admin.systemMail.lastEvent'](),
          value: email.lastEventAt ? adminMoment(email.lastEventAt) : m['admin.list.none'](),
        },
      ]
    : null

export const adminLetterFacts = (
  letter: AdminSystemMailLetterBody | undefined,
): PropertyListItem[] | null => {
  if (!letter) return null
  const { id, moment, last } = adminLetterItem(letter)
  return [
    { id: 'id', label: m['admin.letter.id'](), value: id, copy: id, field: true },
    { id: 'subject', label: m['admin.emails.columnSubject'](), value: letter.subject },
    { id: 'moment', label: m['admin.systemMails.columnMoment'](), value: moment },
    { id: 'last', label: m['admin.systemMails.columnLastSent'](), value: last },
  ]
}

export const adminEmailFacts = (email: AdminEmailBody | undefined): PropertyListItem[] | null =>
  email
    ? [
        { id: 'id', label: m['admin.send.id'](), value: email.id, copy: email.id, field: true },
        {
          id: 'workspace',
          label: m['admin.send.workspace'](),
          value: email.workspaceName || email.workspaceId,
        },
        {
          id: 'owner',
          label: m['admin.send.owner'](),
          value: email.owner?.email || m['admin.workspaces.noOwner'](),
        },
        { id: 'plan', label: m['admin.send.plan'](), value: adminPlanLabel(email.plan) },
        { id: 'from', label: m['admin.send.from'](), value: email.from || m['admin.list.unknown']() },
        { id: 'to', label: m['admin.send.to'](), value: addressesOf(email.to) },
        { id: 'cc', label: m['admin.send.cc'](), value: addressesOf(email.cc) },
        { id: 'bcc', label: m['admin.send.bcc'](), value: addressesOf(email.bcc) },
        {
          id: 'replyTo',
          label: m['admin.send.replyTo'](),
          value: email.replyTo || m['admin.list.none'](),
        },
        {
          id: 'status',
          label: m['admin.send.status'](),
          value: adminLook(ADMIN_EMAIL_STATUS_LOOKS, email.status).label(),
        },
        { id: 'mode', label: m['admin.send.mode'](), value: adminLabel(ADMIN_MODE_LABELS, email.mode) },
        { id: 'sentBy', label: m['admin.send.sentBy'](), value: sentByOf(email) },
        { id: 'domain', label: m['admin.send.domain'](), value: email.domain || m['admin.list.unknown']() },
        {
          id: 'platform',
          label: m['admin.send.platform'](),
          value: email.providerId ?? m['admin.send.notHanded'](),
          copy: email.providerId ?? undefined,
          field: email.providerId !== null,
        },
        {
          id: 'template',
          label: m['admin.send.template'](),
          value: email.templateId ?? m['admin.list.none'](),
        },
        { id: 'topic', label: m['admin.send.topic'](), value: email.topicId ?? m['admin.list.none']() },
        { id: 'created', label: m['admin.send.created'](), value: adminMoment(email.createdAt) },
        {
          id: 'scheduled',
          label: m['admin.send.scheduled'](),
          value: email.scheduledAt ? adminMoment(email.scheduledAt) : m['admin.send.notScheduled'](),
        },
        { id: 'updated', label: m['admin.send.updated'](), value: adminMoment(email.updatedAt) },
      ]
    : null
