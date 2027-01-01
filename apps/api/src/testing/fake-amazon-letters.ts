import {
  FAKE_AMAZON_ACCOUNT,
  FAKE_AMAZON_ANGLED,
  FAKE_AMAZON_ASCII,
  FAKE_AMAZON_BAD_FILES,
  FAKE_AMAZON_BASE64,
  FAKE_AMAZON_CODES,
  FAKE_AMAZON_EVENT_KINDS,
  FAKE_AMAZON_FILE_FIELDS,
  FAKE_AMAZON_FILE_NAME,
  FAKE_AMAZON_FILE_NAME_MAX,
  FAKE_AMAZON_FILE_WORD_MAX,
  FAKE_AMAZON_HEADER_MAX,
  FAKE_AMAZON_HEADER_NAME_MAX,
  FAKE_AMAZON_HEADERS_MAX,
  FAKE_AMAZON_LISTED,
  FAKE_AMAZON_MESSAGE_MAX,
  FAKE_AMAZON_NAMED,
  FAKE_AMAZON_OWN_HEADERS,
  FAKE_AMAZON_PAGE_MAX,
  FAKE_AMAZON_PRINTABLE,
  FAKE_AMAZON_PROVED,
  FAKE_AMAZON_RECIPIENTS_MAX,
  FAKE_AMAZON_SECOND_MS,
  FAKE_AMAZON_SEND_FIELDS,
  FAKE_AMAZON_SENDER_HEADER,
  FAKE_AMAZON_SIMPLE_FIELDS,
  FAKE_AMAZON_STATUSES,
  FAKE_AMAZON_TAG,
  FAKE_AMAZON_TENANT_SENDS,
  FAKE_AMAZON_TENANT_STOPPED,
  FAKE_AMAZON_ZONE,
} from '#api/constants/fake-amazon-ses'
import { fakeJson, fakeObject, fakeRefused, fakeText, fakeTexts } from '#api/testing/fake-amazon-door'
import type {
  FakeAmazonCall,
  FakeAmazonDestination,
  FakeAmazonIdentity,
  FakeAmazonSend,
  FakeAmazonSet,
  FakeAmazonState,
  FakeAmazonTenant,
  FakeAmazonWorld,
} from '#api/types/interfaces/fake-amazon-ses'
import type { FakeAmazonHandler } from '#api/types/types/fake-amazon-ses'

const { BAD, EXISTS, LIMIT, MISSING, REJECTED, THROTTLED } = FAKE_AMAZON_CODES

const { PENDING, SUCCESS } = FAKE_AMAZON_STATUSES

const bad = (call: FakeAmazonCall, message: string): Response =>
  fakeRefused(call, { status: 400, code: BAD, message })

const unknown = (call: FakeAmazonCall, message: string): Response =>
  fakeRefused(call, { status: 404, code: MISSING, message })

const there = (call: FakeAmazonCall, message: string): Response =>
  fakeRefused(call, { status: 400, code: EXISTS, message })

export const fakeAddressOf = (written: string): string =>
  (FAKE_AMAZON_ANGLED.exec(written)?.[1] ?? written).trim()

const domainOf = (address: string): string => (address.split('@').pop() ?? '').toLowerCase()

export const fakeIdentityFor = (
  { identities }: FakeAmazonState,
  address: string,
): FakeAmazonIdentity | null => {
  const labels = domainOf(address).split('.')
  const names = labels.map((_, index) => labels.slice(index).join('.'))
  return names.map((name) => identities[name]).find(Boolean) ?? null
}

const isVerified = (state: FakeAmazonState, address: string): boolean => {
  const labels = domainOf(address).split('.')
  return labels.some((_, index) => state.identities[labels.slice(index).join('.')]?.verified)
}

const holderOf = ({ tenants }: FakeAmazonState, resource: string): FakeAmazonTenant | undefined =>
  Object.values(tenants).find(({ resources }) => resources.includes(resource))

export const fakeEventTold = (
  { state, arnOf, published }: FakeAmazonWorld,
  sent: FakeAmazonSend,
  kind: string,
  details: Record<string, unknown>,
): boolean => {
  const set = state.sets[sent.set]
  if (!set) return false
  const { messageId, at, from, to, tags } = sent
  const message = JSON.stringify({
    eventType: kind,
    mail: {
      timestamp: new Date(at).toISOString(),
      source: from,
      sourceArn: arnOf('ses', `identity/${domainOf(fakeAddressOf(from))}`),
      sendingAccountId: FAKE_AMAZON_ACCOUNT,
      messageId,
      destination: to,
      headersTruncated: false,
      headers: [{ name: 'From', value: from }],
      commonHeaders: { from: [from], to, messageId },
      tags: {
        'ses:configuration-set': [sent.set],
        'ses:from-domain': [domainOf(fakeAddressOf(from))],
        ...Object.fromEntries(Object.entries(tags).map(([name, value]) => [name, [value]])),
      },
    },
    ...details,
  })
  const wanted = Object.values(set.destinations).filter(
    ({ enabled, types }) => enabled && types.includes(FAKE_AMAZON_EVENT_KINDS[kind] ?? ''),
  )
  return wanted
    .map(({ topicArn }) =>
      published(topicArn, message, arnOf('ses', `configuration-set/${set.name}`)),
    )
    .some(Boolean)
}

export const fakeListed = (
  { state, now }: FakeAmazonWorld,
  { tenant }: FakeAmazonSend,
  addresses: string[],
  reason: string,
): void => {
  const held = state.tenants[tenant]
  if (held?.scope !== FAKE_AMAZON_LISTED || !held.reasons.includes(reason)) return
  for (const address of addresses) {
    held.listed = held.listed.filter((entry) => entry.address !== address)
    held.listed.push({ address, reason, at: now(), byHand: false })
  }
}

const identityShown = (state: FakeAmazonState, identity: FakeAmazonIdentity) => ({
  IdentityType: 'DOMAIN',
  VerifiedForSendingStatus: isVerified(state, identity.name),
  FeedbackForwardingStatus: identity.forwarding,
  DkimAttributes: {
    SigningEnabled: identity.signing,
    Status: identity.dkim,
    Tokens: identity.tokens,
    SigningHostedZone: identity.zone,
    SigningAttributesOrigin: identity.origin,
    NextSigningKeyLength: 'RSA_2048_BIT',
  },
  MailFromAttributes: {
    BehaviorOnMxFailure: 'USE_DEFAULT_VALUE',
    ...(identity.mailFrom
      ? { MailFromDomain: identity.mailFrom, MailFromDomainStatus: identity.mailFromStatus }
      : {}),
  },
  Policies: {},
  Tags: Object.entries(identity.tags).map(([Key, Value]) => ({ Key, Value })),
  VerificationStatus: identity.verified ? SUCCESS : identity.dkim,
})

const identitiesHandled = ({
  state,
  next,
  arnOf,
}: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const withIdentity = (
    call: FakeAmazonCall,
    work: (identity: FakeAmazonIdentity) => Response,
  ): Response => {
    const [name = ''] = call.parts
    const identity = state.identities[name]
    return identity ? work(identity) : unknown(call, `Email identity ${name} does not exist.`)
  }
  const tokens = (): string[] => [next('dkima'), next('dkimb'), next('dkimc')]
  return {
    CreateEmailIdentity: (call) => {
      const name = fakeText(call.body.EmailIdentity)
      if (!name || name !== name.toLowerCase() || !FAKE_AMAZON_ASCII.test(name)) {
        return bad(call, `Invalid email identity <${name}>.`)
      }
      if (state.identities[name]) return there(call, `Email identity ${name} already exist.`)
      const tags = (Array.isArray(call.body.Tags) ? call.body.Tags : []).map(fakeObject)
      const identity: FakeAmazonIdentity = {
        name,
        verified: false,
        signing: true,
        origin: 'AWS_SES',
        dkim: PENDING,
        tokens: tokens(),
        zone: FAKE_AMAZON_ZONE,
        mailFrom: '',
        mailFromStatus: '',
        forwarding: true,
        tags: Object.fromEntries(tags.map(({ Key, Value }) => [fakeText(Key), fakeText(Value)])),
      }
      state.identities[name] = identity
      const { IdentityType, VerifiedForSendingStatus, DkimAttributes } = identityShown(
        state,
        identity,
      )
      return fakeJson({ IdentityType, VerifiedForSendingStatus, DkimAttributes })
    },
    GetEmailIdentity: (call) =>
      withIdentity(call, (identity) => fakeJson(identityShown(state, identity))),
    DeleteEmailIdentity: (call) =>
      withIdentity(call, ({ name }) => {
        if (holderOf(state, arnOf('ses', `identity/${name}`))) {
          return bad(call, `Email identity ${name} is associated with a tenant.`)
        }
        delete state.identities[name]
        return fakeJson({})
      }),
    PutEmailIdentityDkimSigningAttributes: (call) =>
      withIdentity(call, (identity) => {
        if (call.body.SigningAttributesOrigin !== 'AWS_SES') return bad(call, 'Not Easy DKIM.')
        identity.dkim = PENDING
        identity.signing = true
        identity.origin = 'AWS_SES'
        if (identity.tokens.length === 0) identity.tokens = tokens()
        return fakeJson({
          DkimStatus: identity.dkim,
          DkimTokens: identity.tokens,
          SigningHostedZone: identity.zone,
        })
      }),
    PutEmailIdentityMailFromAttributes: (call) =>
      withIdentity(call, (identity) => {
        const name = fakeText(call.body.MailFromDomain)
        if (name && !name.endsWith(`.${identity.name}`)) {
          return bad(call, `Provided MAIL-FROM domain <${name}> is not subdomain of the domain.`)
        }
        identity.mailFrom = name
        identity.mailFromStatus = name ? PENDING : ''
        return fakeJson({})
      }),
    PutEmailIdentityFeedbackAttributes: (call) =>
      withIdentity(call, (identity) => {
        identity.forwarding = call.body.EmailForwardingEnabled === true
        return fakeJson({})
      }),
    CreateDnsSetupUrl: (call) =>
      withIdentity(call, () => {
        if (!state.setupUrl) {
          return fakeRefused(call, {
            status: 400,
            code: 'DnsSetupNotSupportedException',
            message: 'The DNS provider of this domain has no automatic setup.',
          })
        }
        const wanted = Object.keys(call.body)
        return fakeJson({
          SetupUrl: state.setupUrl,
          DnsProvider: 'Example DNS',
          SetupRecords: Object.fromEntries(wanted.map((set) => [set, { Outcome: 'INCLUDED' }])),
        })
      }),
  }
}

const setsHandled = ({
  state,
  arnOf,
  published,
}: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const withSet = (call: FakeAmazonCall, work: (set: FakeAmazonSet) => Response): Response => {
    const [name = ''] = call.parts
    const set = state.sets[name]
    return set ? work(set) : unknown(call, `Configuration set <${name}> does not exist.`)
  }
  const written = (
    call: FakeAmazonCall,
    set: FakeAmazonSet,
    name: string,
  ): Response => {
    const given = fakeObject(call.body.EventDestination)
    const topicArn = fakeText(fakeObject(given.SnsDestination).TopicArn)
    const destination: FakeAmazonDestination = {
      enabled: given.Enabled === true,
      types: fakeTexts(given.MatchingEventTypes),
      topicArn,
    }
    if (destination.types.length === 0) return bad(call, 'No matching event types.')
    if (!published(topicArn, FAKE_AMAZON_PROVED, arnOf('ses', `configuration-set/${set.name}`))) {
      return bad(call, `Could not publish a test message to <${topicArn}>.`)
    }
    set.destinations[name] = destination
    return fakeJson({})
  }
  return {
    CreateConfigurationSet: (call) => {
      const name = fakeText(call.body.ConfigurationSetName)
      if (!FAKE_AMAZON_NAMED.test(name)) return bad(call, 'Invalid configuration set name.')
      if (state.sets[name]) return there(call, `Configuration set <${name}> already exists.`)
      state.sets[name] = { name, destinations: {} }
      return fakeJson({})
    },
    DeleteConfigurationSet: (call) =>
      withSet(call, ({ name }) => {
        if (holderOf(state, arnOf('ses', `configuration-set/${name}`))) {
          return bad(call, `Configuration set <${name}> is associated with a tenant.`)
        }
        delete state.sets[name]
        return fakeJson({})
      }),
    CreateConfigurationSetEventDestination: (call) =>
      withSet(call, (set) => {
        const name = fakeText(call.body.EventDestinationName)
        if (!FAKE_AMAZON_NAMED.test(name)) return bad(call, 'Invalid event destination name.')
        if (set.destinations[name]) {
          return there(call, `An event destination <${name}> already exists in this set.`)
        }
        return written(call, set, name)
      }),
    UpdateConfigurationSetEventDestination: (call) =>
      withSet(call, (set) => {
        const [, name = ''] = call.parts
        return set.destinations[name]
          ? written(call, set, name)
          : unknown(call, `Event destination <${name}> does not exist.`)
      }),
  }
}

const tenantsHandled = ({
  state,
  now,
  arnOf,
}: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const withTenant = (
    call: FakeAmazonCall,
    work: (tenant: FakeAmazonTenant) => Response,
  ): Response => {
    const name = fakeText(call.body.TenantName)
    const tenant = state.tenants[name]
    return tenant ? work(tenant) : unknown(call, `Tenant ${name} does not exist.`)
  }
  const isThere = (resource: string): boolean => {
    const [kind = '', name = ''] = (resource.split(':').pop() ?? '').split('/')
    return Boolean(kind === 'identity' ? state.identities[name] : state.sets[name])
  }
  return {
    CreateTenant: (call) => {
      const name = fakeText(call.body.TenantName)
      if (!FAKE_AMAZON_NAMED.test(name)) return bad(call, 'Invalid tenant name.')
      if (state.tenants[name]) return there(call, `Tenant ${name} already exists.`)
      const { SuppressedReasons, SuppressionScope } = fakeObject(call.body.SuppressionAttributes)
      state.tenants[name] = {
        name,
        sending: FAKE_AMAZON_TENANT_SENDS,
        resources: [],
        reasons: fakeTexts(SuppressedReasons),
        scope: fakeText(SuppressionScope),
        listed: [],
      }
      return fakeJson({
        TenantName: name,
        TenantId: `tn-${name}`,
        SendingStatus: FAKE_AMAZON_TENANT_SENDS,
      })
    },
    GetTenant: (call) =>
      withTenant(call, ({ name, reasons, scope, sending }) =>
        fakeJson({
          Tenant: {
            TenantName: name,
            TenantId: `tn-${name}`,
            TenantArn: arnOf('ses', `tenant/${name}/tn-${name}`),
            CreatedTimestamp: now() / FAKE_AMAZON_SECOND_MS,
            SendingStatus: sending,
            SuppressionAttributes: { SuppressedReasons: reasons, SuppressionScope: scope },
          },
        }),
      ),
    PutTenantSuppressionAttributes: (call) =>
      withTenant(call, (tenant) => {
        tenant.reasons = fakeTexts(call.body.SuppressedReasons)
        tenant.scope = fakeText(call.body.SuppressionScope)
        return fakeJson({})
      }),
    DeleteTenant: (call) =>
      withTenant(call, ({ name }) => {
        delete state.tenants[name]
        return fakeJson({})
      }),
    CreateTenantResourceAssociation: (call) =>
      withTenant(call, (tenant) => {
        const resource = fakeText(call.body.ResourceArn)
        if (!isThere(resource)) return unknown(call, `Resource ${resource} does not exist.`)
        if (tenant.resources.includes(resource)) {
          return there(call, `Resource ${resource} is already associated.`)
        }
        tenant.resources.push(resource)
        return fakeJson({})
      }),
    DeleteTenantResourceAssociation: (call) =>
      withTenant(call, (tenant) => {
        const resource = fakeText(call.body.ResourceArn)
        if (!tenant.resources.includes(resource)) {
          return unknown(call, `Resource ${resource} is not associated.`)
        }
        tenant.resources = tenant.resources.filter((held) => held !== resource)
        return fakeJson({})
      }),
    ListSuppressedDestinations: (call) => {
      const { TenantName = '', PageSize, NextToken } = call.query
      const tenant = state.tenants[TenantName]
      if (TenantName && !tenant) return unknown(call, `Tenant ${TenantName} does not exist.`)
      const size = Number(PageSize)
      if (!(size >= 1 && size <= Math.min(state.pageMax, FAKE_AMAZON_PAGE_MAX))) {
        return bad(call, 'Invalid page size.')
      }
      const from = Number(NextToken ?? 0)
      const held = tenant?.listed ?? []
      const end = from + size
      return fakeJson({
        SuppressedDestinationSummaries: held.slice(from, end).map(({ address, reason, at }) => ({
          EmailAddress: address,
          Reason: reason,
          LastUpdateTime: at / FAKE_AMAZON_SECOND_MS,
        })),
        ...(end < held.length ? { NextToken: String(end) } : {}),
      })
    },
    GetSuppressedDestination: (call) => {
      const [address = ''] = call.parts
      const held = state.tenants[call.query.TenantName ?? '']?.listed.find(
        (entry) => entry.address === address,
      )
      if (!held) return unknown(call, `Email address ${address} does not exist on your list.`)
      return fakeJson({
        SuppressedDestination: {
          EmailAddress: held.address,
          Reason: held.reason,
          LastUpdateTime: held.at / FAKE_AMAZON_SECOND_MS,
          ...(held.byHand ? {} : { Attributes: { MessageId: 'm', FeedbackId: 'f' } }),
        },
      })
    },
    PutSuppressedDestination: (call) =>
      withTenant(call, (tenant) => {
        if (!state.account.production) {
          return bad(call, 'Your account must have production access to use this operation.')
        }
        const address = fakeText(call.body.EmailAddress)
        const reason = fakeText(call.body.Reason)
        if (!address.includes('@')) return bad(call, 'Invalid email address.')
        tenant.listed = tenant.listed.filter((entry) => entry.address !== address)
        tenant.listed.push({ address, reason, at: now(), byHand: true })
        return fakeJson({})
      }),
    DeleteSuppressedDestination: (call) => {
      const [address = ''] = call.parts
      const tenant = state.tenants[call.query.TenantName ?? '']
      if (!tenant?.listed.some((entry) => entry.address === address)) {
        return unknown(call, `Email address ${address} does not exist on your list.`)
      }
      tenant.listed = tenant.listed.filter((entry) => entry.address !== address)
      return fakeJson({})
    },
  }
}

const strangeIn = (given: Record<string, unknown>, known: readonly string[]): string =>
  Object.keys(given).find((name) => !known.includes(name)) ?? ''

const headerProblem = (header: Record<string, unknown>): string => {
  const name = fakeText(header.Name)
  const value = fakeText(header.Value)
  if (!FAKE_AMAZON_PRINTABLE.test(name) || name.length > FAKE_AMAZON_HEADER_NAME_MAX) {
    return `Invalid header name <${name}>.`
  }
  if (FAKE_AMAZON_OWN_HEADERS.includes(name.toLowerCase())) return `Header <${name}> not allowed.`
  const size = name.length + value.length
  if (!FAKE_AMAZON_PRINTABLE.test(value) || size > FAKE_AMAZON_HEADER_MAX) {
    return `Invalid value of header <${name}>.`
  }
  return ''
}

const fileProblem = (file: Record<string, unknown>): string => {
  const strange = strangeIn(file, FAKE_AMAZON_FILE_FIELDS)
  if (strange) return `Unknown field ${strange} of an attachment.`
  const name = fakeText(file.FileName)
  const [, extension] = FAKE_AMAZON_FILE_NAME.exec(name) ?? []
  if (!extension || name.length > FAKE_AMAZON_FILE_NAME_MAX) return `Invalid file name <${name}>.`
  if (FAKE_AMAZON_BAD_FILES.includes(extension.toLowerCase())) {
    return `Unsupported attachment type <${extension}>.`
  }
  if (!FAKE_AMAZON_BASE64.test(fakeText(file.RawContent))) return 'Content is not base64.'
  if (file.ContentTransferEncoding !== 'BASE64') return 'Content must be 7 bit.'
  const words = [file.ContentId, file.ContentType].filter((word) => word !== undefined)
  const wrong = words.find((word) => {
    const { length } = fakeText(word)
    return length === 0 || length > FAKE_AMAZON_FILE_WORD_MAX
  })
  return wrong === undefined ? '' : `Invalid value <${fakeText(wrong)}> of an attachment.`
}

const senderNamedIn = ({ body }: FakeAmazonCall): string[] => {
  const { Headers } = fakeObject(fakeObject(body.Content).Simple)
  return (Array.isArray(Headers) ? Headers : [])
    .map(fakeObject)
    .filter(({ Name }) => fakeText(Name).toLowerCase() === FAKE_AMAZON_SENDER_HEADER)
    .map(({ Value }) => fakeAddressOf(fakeText(Value)))
}

const contentProblem = ({ body }: FakeAmazonCall): string => {
  const strange = strangeIn(body, FAKE_AMAZON_SEND_FIELDS)
  if (strange) return `Unknown field ${strange}.`
  const simple = fakeObject(fakeObject(body.Content).Simple)
  const other = strangeIn(simple, FAKE_AMAZON_SIMPLE_FIELDS)
  if (other) return `Unknown field ${other} of the content.`
  const { Text, Html } = fakeObject(simple.Body)
  if (Text === undefined && Html === undefined) return 'A body is needed.'
  if (typeof fakeObject(simple.Subject).Data !== 'string') return 'A subject is needed.'
  const headers = (Array.isArray(simple.Headers) ? simple.Headers : []).map(fakeObject)
  if (headers.length > FAKE_AMAZON_HEADERS_MAX) return 'Too many headers.'
  const files = (Array.isArray(simple.Attachments) ? simple.Attachments : []).map(fakeObject)
  const tags = (Array.isArray(body.EmailTags) ? body.EmailTags : []).map(fakeObject)
  const tag = tags.find(
    ({ Name, Value }) =>
      !FAKE_AMAZON_TAG.test(fakeText(Name)) || !FAKE_AMAZON_TAG.test(fakeText(Value)),
  )
  if (tag) return `Invalid message tag <${fakeText(tag.Name)}>.`
  return [...headers.map(headerProblem), ...files.map(fileProblem)].find(Boolean) ?? ''
}

const sendsHandled = (world: FakeAmazonWorld): Record<string, FakeAmazonHandler> => {
  const { state, now, next, arnOf } = world

  const accountProblem = (call: FakeAmazonCall, count: number): Response | null => {
    const { sending, enforcement, daySent, dayMax } = state.account
    if (enforcement === 'SHUTDOWN') {
      return fakeRefused(call, {
        status: 400,
        code: 'AccountSuspendedException',
        message: 'Account is paused',
      })
    }
    if (!sending) {
      return fakeRefused(call, {
        status: 400,
        code: 'SendingPausedException',
        message: 'Sending is paused for this account.',
      })
    }
    return dayMax >= 0 && daySent + count > dayMax
      ? fakeRefused(call, {
          status: 429,
          code: THROTTLED,
          message: 'Daily message quota exceeded.',
        })
      : null
  }

  const placeProblem = (call: FakeAmazonCall, from: string, recipients: string[]): Response | null => {
    const { ConfigurationSetName, TenantName } = call.body
    const set = fakeText(ConfigurationSetName)
    const tenantName = fakeText(TenantName)
    const failed = [
      ...[from, ...senderNamedIn(call)].filter((address) => !isVerified(state, address)),
      ...(state.account.production
        ? []
        : recipients.filter((to) => !state.boxed.includes(to) && !isVerified(state, to))),
    ]
    if (failed.length > 0) {
      return fakeRefused(call, {
        status: 400,
        code: REJECTED,
        message: `Email address is not verified. The following identities failed the check in region ${state.key.region.toUpperCase()}: ${failed.join(', ')}`,
      })
    }
    if (set && !state.sets[set]) return unknown(call, `Configuration set <${set}> does not exist.`)
    if (!tenantName) return null
    const tenant = state.tenants[tenantName]
    if (!tenant) {
      return unknown(call, `Tenant ${tenantName} for AwsAccountId ${FAKE_AMAZON_ACCOUNT} not found.`)
    }
    const identity = fakeIdentityFor(state, from)?.name ?? ''
    const needed = [
      arnOf('ses', `identity/${identity}`),
      ...(set ? [arnOf('ses', `configuration-set/${set}`)] : []),
    ]
    const untied = needed.filter((resource) => !tenant.resources.includes(resource))
    if (untied.length > 0) {
      return fakeRefused(call, {
        status: 403,
        code: 'AccessDeniedException',
        message: `Tenant not associated with resources [${untied.join(', ')}].`,
      })
    }
    return tenant.sending === FAKE_AMAZON_TENANT_STOPPED
      ? fakeRefused(call, { status: 400, code: REJECTED, message: `Sending disabled for <${arnOf('ses', `tenant/${tenantName}`)}>. For more information, please check the resource configuration and status.` })
      : null
  }

  return {
    GetAccount: () => {
      const { enforcement, sending, production, dayMax, rate, daySent } = state.account
      return fakeJson({
        DedicatedIpAutoWarmupEnabled: false,
        EnforcementStatus: enforcement,
        ProductionAccessEnabled: production,
        SendQuota: { Max24HourSend: dayMax, MaxSendRate: rate, SentLast24Hours: daySent },
        SendingEnabled: sending,
        SuppressionAttributes: { SuppressedReasons: ['BOUNCE', 'COMPLAINT'] },
      })
    },
    SendEmail: (call) => {
      const { body, text } = call
      const { ToAddresses, CcAddresses, BccAddresses } = fakeObject(body.Destination)
      const to = fakeTexts(ToAddresses)
      const recipients = [...to, ...fakeTexts(CcAddresses), ...fakeTexts(BccAddresses)].map(
        fakeAddressOf,
      )
      const written = fakeText(body.FromEmailAddress)
      const from = fakeAddressOf(written)
      if (recipients.length === 0) return bad(call, 'There are no recipients specified')
      if (recipients.length > FAKE_AMAZON_RECIPIENTS_MAX) return bad(call, 'Too many recipients.')
      const addressed = [written, ...recipients, ...fakeTexts(body.ReplyToAddresses)]
      if (!addressed.every((address) => FAKE_AMAZON_ASCII.test(address))) {
        return bad(call, 'There are non-ASCII characters in the email address')
      }
      const problem = contentProblem(call)
      if (problem) return bad(call, problem)
      if (text.length > FAKE_AMAZON_MESSAGE_MAX) {
        return fakeRefused(call, { status: 400, code: LIMIT, message: 'Message is too long.' })
      }
      const refused =
        accountProblem(call, recipients.length) ?? placeProblem(call, from, recipients)
      if (refused) return refused
      const sent: FakeAmazonSend = {
        messageId: `0102${next('019a')}-ses`,
        at: now(),
        from: written,
        to,
        recipients,
        set: fakeText(body.ConfigurationSetName),
        tenant: fakeText(body.TenantName),
        tags: Object.fromEntries(
          (Array.isArray(body.EmailTags) ? body.EmailTags : [])
            .map(fakeObject)
            .map(({ Name, Value }) => [fakeText(Name), fakeText(Value)]),
        ),
        body,
      }
      state.sends.push(sent)
      state.account.daySent += recipients.length
      if (!state.silent) fakeEventTold(world, { ...sent, to: recipients }, 'Send', { send: {} })
      const listed = state.tenants[sent.tenant]?.listed ?? []
      const held = recipients.filter((address) =>
        listed.some((entry) => entry.address.toLowerCase() === address.toLowerCase()),
      )
      if (held.length > 0) {
        fakeEventTold(world, sent, 'Bounce', {
          bounce: {
            bounceType: 'Permanent',
            bounceSubType: 'OnTenantSuppressionList',
            bouncedRecipients: held.map((emailAddress) => ({
              emailAddress,
              action: 'failed',
              status: '5.1.1',
              diagnosticCode: 'Amazon SES did not send the message to this address.',
            })),
            timestamp: new Date(now()).toISOString(),
            feedbackId: next('feedback-'),
          },
        })
      }
      return fakeJson({ MessageId: sent.messageId })
    },
  }
}

export const fakeLettersHandled = (world: FakeAmazonWorld): Record<string, FakeAmazonHandler> => ({
  ...identitiesHandled(world),
  ...setsHandled(world),
  ...tenantsHandled(world),
  ...sendsHandled(world),
})
