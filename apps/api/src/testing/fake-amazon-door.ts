import { AMAZON_SES_POLICY } from '#api/constants/amazon-ses-names'
import {
  FAKE_AMAZON_ACCOUNT,
  FAKE_AMAZON_ACTIONS,
  FAKE_AMAZON_ALGORITHM,
  FAKE_AMAZON_BLANKS,
  FAKE_AMAZON_FREE,
  FAKE_AMAZON_HOST,
  FAKE_AMAZON_HOST_SERVICES,
  FAKE_AMAZON_KEPT,
  FAKE_AMAZON_LIMITS,
  FAKE_AMAZON_LOOSE,
  FAKE_AMAZON_MOMENT,
  FAKE_AMAZON_OBJECT_HEADERS,
  FAKE_AMAZON_POLICY_KEYS,
  FAKE_AMAZON_REFUSALS,
  FAKE_AMAZON_ROUTES,
  FAKE_AMAZON_SECOND_MS,
  FAKE_AMAZON_SIGNATURE,
  FAKE_AMAZON_SKEW_MS,
  FAKE_AMAZON_SPECIAL,
  FAKE_AMAZON_STORED_HEADERS,
  FAKE_AMAZON_TAGGING,
  FAKE_AMAZON_TRACKING,
  FAKE_AMAZON_UNTRACKED,
  FAKE_AMAZON_UNLIMITED,
  FAKE_AMAZON_USER_ARN,
  FAKE_AMAZON_WILD,
} from '#api/constants/fake-amazon-ses'
import type {
  FakeAmazonCall,
  FakeAmazonRefusal,
  FakeAmazonSource,
  FakeAmazonState,
} from '#api/types/interfaces/fake-amazon-ses'
import { createHash, createHmac } from 'node:crypto'

export const fakeText = (given: unknown): string => (typeof given === 'string' ? given : '')

export const fakeObject = (given: unknown): Record<string, unknown> =>
  typeof given === 'object' && given !== null && !Array.isArray(given)
    ? (given as Record<string, unknown>)
    : {}

export const fakeTexts = (given: unknown): string[] =>
  Array.isArray(given) ? given.map(fakeText).filter(Boolean) : []

export const fakeWritten = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

export const fakeJson = (body: unknown, status?: number): Response =>
  new Response(JSON.stringify(body), {
    status: status ?? 200,
    headers: { 'content-type': 'application/json' },
  })

export const fakeXml = (operation: string, room: string, result: string): Response =>
  new Response(
    `<${operation}Response xmlns="${room}"><${operation}Result>${result}</${operation}Result><ResponseMetadata><RequestId>r</RequestId></ResponseMetadata></${operation}Response>`,
    { status: 200, headers: { 'content-type': 'text/xml' } },
  )

const speaksXml = ({ service, text }: Pick<FakeAmazonCall, 'service' | 'text'>): boolean =>
  service === 'sns' || service === 'sts' || (service === 'ses' && text.startsWith('Action='))

export const fakeRefused = (
  call: Pick<FakeAmazonCall, 'service' | 'text'>,
  { status, code, message }: FakeAmazonRefusal,
): Response => {
  if (call.service === 's3') {
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?>\n<Error><Code>${code}</Code><Message>${fakeWritten(message)}</Message><RequestId>r</RequestId></Error>`,
      { status, headers: { 'content-type': 'application/xml' } },
    )
  }
  if (speaksXml(call)) {
    return new Response(
      `<ErrorResponse xmlns="http://ses.amazonaws.com/doc/2010-12-01/"><Error><Type>Sender</Type><Code>${code}</Code><Message>${fakeWritten(message)}</Message></Error><RequestId>r</RequestId></ErrorResponse>`,
      { status, headers: { 'content-type': 'text/xml' } },
    )
  }
  if (call.service === 'sqs') {
    return new Response(JSON.stringify({ __type: code, message }), {
      status,
      headers: { 'content-type': 'application/x-amz-json-1.0' },
    })
  }
  return new Response(JSON.stringify({ message }), {
    status,
    headers: { 'content-type': 'application/json', 'x-amzn-errortype': `${code}:http://internal` },
  })
}

const encoded = (text: string): string =>
  [...new TextEncoder().encode(text)]
    .map((byte) => {
      const sign = String.fromCodePoint(byte)
      return FAKE_AMAZON_KEPT.test(sign)
        ? sign
        : `%${byte.toString(16).toUpperCase().padStart(2, '0')}`
    })
    .join('')

const digestOf = (given: string | Uint8Array): string =>
  createHash('sha256').update(given).digest('hex')

const signedBy = (key: string | Uint8Array, text: string): Uint8Array =>
  createHmac('sha256', key).update(text).digest()

const momentOf = (written: string): number => {
  const [, year, month, day, hour, minute, second] = FAKE_AMAZON_MOMENT.exec(written) ?? []
  return Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}Z`)
}

const pairsOf = (search: string): [string, string][] =>
  search
    .slice(1)
    .split('&')
    .filter(Boolean)
    .map((pair): [string, string] => {
      const [name = '', ...rest] = pair.split('=')
      return [decodeURIComponent(name), decodeURIComponent(rest.join('='))]
    })

const queryWritten = (search: string): string =>
  pairsOf(search)
    .map(([name, value]) => `${encoded(name)}=${encoded(value)}`)
    .toSorted()
    .join('&')

const isSigned = (
  state: FakeAmazonState,
  url: URL,
  method: string,
  headers: Headers,
  payload: Uint8Array,
  now: number,
): FakeAmazonRefusal | null => {
  const { signature: wrong, key: unknown } = FAKE_AMAZON_REFUSALS
  const [, id, day, region, service, names = '', signature] =
    FAKE_AMAZON_SIGNATURE.exec(headers.get('authorization') ?? '') ?? []
  if (!id || !day || !region || !service) return wrong
  if (id !== state.key.accessKeyId) return unknown
  const signed = names.split(';')
  const needed = service === 's3' ? FAKE_AMAZON_OBJECT_HEADERS : FAKE_AMAZON_STORED_HEADERS
  if (needed.some((name) => !signed.includes(name))) return wrong
  const moment = headers.get('x-amz-date') ?? ''
  const late = Math.abs(momentOf(moment) - now) > FAKE_AMAZON_SKEW_MS
  if (late) {
    return service === 's3'
      ? {
          status: 403,
          code: 'RequestTimeTooSkewed',
          message: 'The difference between the request time and the current time is too large.',
        }
      : { ...wrong, message: `Signature expired: ${moment} is now earlier than the server's time` }
  }
  const segments = url.pathname.split('/')
  const canonical = [
    method,
    service === 's3' ? url.pathname : segments.map(encoded).join('/'),
    queryWritten(url.search),
    ...signed.map((name) => {
      const value = name === 'host' ? url.host : (headers.get(name) ?? '')
      return `${name}:${value.trim().replace(FAKE_AMAZON_BLANKS, ' ')}`
    }),
    '',
    names,
    digestOf(payload),
  ].join('\n')
  const scope = `${day}/${region}/${service}/aws4_request`
  const text = [FAKE_AMAZON_ALGORITHM, moment, scope, digestOf(canonical)].join('\n')
  const start = signedBy(`AWS4${state.key.secretAccessKey}`, day)
  const signing = signedBy(signedBy(signedBy(start, region), service), 'aws4_request')
  return createHmac('sha256', signing).update(text).digest('hex') === signature ? null : wrong
}

const matches = (pattern: string, value: string): boolean =>
  new RegExp(
    `^${pattern
      .split(FAKE_AMAZON_WILD)
      .map((part) => part.replace(FAKE_AMAZON_SPECIAL, String.raw`\$&`))
      .join('.*')}$`,
  ).test(value)

const placeOf = (url: URL): [string, string, string] => {
  const [, bucket = '', host = '', region = ''] = FAKE_AMAZON_HOST.exec(url.host) ?? []
  return [FAKE_AMAZON_HOST_SERVICES[host] ?? '', bucket, region]
}

const storedOperation = (method: string, key: string, query: Record<string, string>): string => {
  if (key) return `${method === 'GET' ? 'Get' : method === 'PUT' ? 'Put' : 'Delete'}Object`
  if ('policy' in query) return 'PutBucketPolicy'
  if ('lifecycle' in query) return 'PutBucketLifecycleConfiguration'
  if (method === 'GET') return 'ListObjectsV2'
  return method === 'PUT' ? 'CreateBucket' : 'DeleteBucket'
}

const bodyOf = (service: string, text: string): Record<string, unknown> => {
  if (!text) return {}
  if (text.startsWith('Action=') || service === 'sns' || service === 'sts') {
    return Object.fromEntries(new URLSearchParams(text))
  }
  if (service === 's3') return {}
  return fakeObject(JSON.parse(text))
}

export const fakeCallOf = (
  state: FakeAmazonState,
  request: Request,
  payload: Uint8Array,
  now: number,
): [FakeAmazonCall, FakeAmazonRefusal | null] => {
  const url = new URL(request.url)
  const { method, headers } = request
  const [, , , scopeRegion = '', scopeService = ''] =
    FAKE_AMAZON_SIGNATURE.exec(headers.get('authorization') ?? '') ?? []
  const [hostService, hostBucket, hostRegion] = placeOf(url)
  const service = hostService || scopeService
  const [, first = '', ...rest] = url.pathname.split('/')
  const pathStyle = service === 's3' && !hostBucket
  const bucket = pathStyle ? first : hostBucket
  const stored = pathStyle ? rest : [first, ...rest]
  const key = service === 's3' ? decodeURIComponent(stored.join('/')) : ''
  const text = new TextDecoder().decode(payload)
  const query = Object.fromEntries(pairsOf(url.search))
  const body = bodyOf(service, text)
  const route =
    service === 'ses' && !text.startsWith('Action=')
      ? FAKE_AMAZON_ROUTES.find(
          ({ method: wanted, shape }) => wanted === method && shape.test(url.pathname),
        )
      : undefined
  const target = headers.get('x-amz-target')?.replace('AmazonSQS.', '') ?? ''
  const operation =
    service === 's3'
      ? storedOperation(method, key, query)
      : route?.operation || target || fakeText(body.Action)
  const named = `${service}:${operation}`
  const [, ...parts] = route?.shape.exec(url.pathname) ?? []
  const call: FakeAmazonCall = {
    service,
    operation,
    action: FAKE_AMAZON_ACTIONS[named] ?? named,
    region: scopeRegion,
    method,
    path: url.pathname,
    parts: parts.map(decodeURIComponent),
    bucket,
    key,
    query,
    headers,
    body,
    text,
    at: now,
  }
  const astray =
    hostService !== '' && (hostService !== scopeService || hostRegion !== scopeRegion)
  const refusal = astray
    ? FAKE_AMAZON_REFUSALS.signature
    : isSigned(state, url, method, headers, payload, now)
  return [call, refusal]
}

export const fakeTooFast = (
  { limit, takenAt }: FakeAmazonState,
  call: FakeAmazonCall,
  now: number,
): FakeAmazonRefusal | null => {
  const { service, operation } = call
  if (limit === FAKE_AMAZON_LIMITS.NONE || service !== 'ses') return null
  if (FAKE_AMAZON_UNLIMITED.includes(operation)) return null
  const counted = limit === FAKE_AMAZON_LIMITS.EACH ? operation : limit
  if (now - (takenAt[counted] ?? 0) < FAKE_AMAZON_SECOND_MS) {
    return speaksXml(call)
      ? { status: 400, code: 'Throttling', message: 'Rate exceeded' }
      : { status: 429, code: 'TooManyRequestsException', message: 'Too many requests' }
  }
  takenAt[counted] = now
  return null
}

const resourceOf = (state: FakeAmazonState, call: FakeAmazonCall): string => {
  const { service, bucket, key, body } = call
  const { region } = state.key
  const stem = `arn:aws:${service}:${region}:${FAKE_AMAZON_ACCOUNT}:`
  if (service === 's3') return `arn:aws:s3:::${bucket}${key ? `/${key}` : ''}`
  if (service === 'sns') return fakeText(body.TopicArn) || `${stem}${fakeText(body.Name)}`
  if (service === 'sqs') {
    return `${stem}${fakeText(body.QueueName) || (fakeText(body.QueueUrl).split('/').pop() ?? '')}`
  }
  return `${stem}*`
}

const mayDo = (state: FakeAmazonState, action: string, resource: string): boolean =>
  !state.lacking.includes(action) &&
  AMAZON_SES_POLICY.Statement.some(
    ({ Action, Resource }) =>
      Action.includes(action) && Resource.some((pattern) => matches(pattern, resource)),
  )

export const fakeForbidden = (
  state: FakeAmazonState,
  call: FakeAmazonCall,
): FakeAmazonRefusal | null => {
  const { service, action, operation, body } = call
  if (FAKE_AMAZON_FREE.includes(action)) return null
  const resource = resourceOf(state, call)
  const tags = operation === 'CreateEmailIdentity' && body.Tags !== undefined
  const tracks = operation === 'SendEmail' && body.ConfigurationOverrides !== undefined
  const denied = [action, ...(tags ? [FAKE_AMAZON_TAGGING] : [])].find(
    (each) => !mayDo(state, each, resource),
  )
  if (!denied) {
    if (!tracks || mayDo(state, FAKE_AMAZON_TRACKING, resource)) return null
    return { status: 403, code: 'AccessDeniedException', message: FAKE_AMAZON_UNTRACKED }
  }
  const message = `User: ${FAKE_AMAZON_USER_ARN} is not authorized to perform: ${denied} on resource: ${resource} because no identity-based policy allows the ${denied} action`
  const old = speaksXml(call) || service === 's3'
  const code = service === 'sns' ? 'AuthorizationError' : 'AccessDenied'
  return { status: 403, code: old ? code : 'AccessDeniedException', message }
}

export const fakeAllows = (
  policy: string,
  { service, action, resource, account, arn }: FakeAmazonSource,
): boolean => {
  if (!policy) return false
  const { Statement } = fakeObject(JSON.parse(policy))
  return (Array.isArray(Statement) ? Statement : []).map(fakeObject).some((statement) => {
    const held = (value: unknown): string[] =>
      typeof value === 'string' ? [value] : fakeTexts(value)
    if (statement.Effect !== 'Allow') return false
    if (!held(fakeObject(statement.Principal).Service).includes(service)) return false
    if (!held(statement.Action).includes(action)) return false
    if (!held(statement.Resource).some((pattern) => matches(pattern, resource))) return false
    return Object.entries(fakeObject(statement.Condition)).every(([test, keys]) =>
      Object.entries(fakeObject(keys)).every(([name, value]) => {
        const lower = name.toLowerCase()
        const { account: byAccount, arn: byArn } = FAKE_AMAZON_POLICY_KEYS
        const given = lower === byAccount ? account : lower === byArn ? arn : ''
        return held(value).some((wanted) =>
          FAKE_AMAZON_LOOSE.includes(test) ? matches(wanted, given) : wanted === given,
        )
      }),
    )
  })
}
