import { describe, expect, test } from 'bun:test'
import { AMAZON_SES_REGIONS } from '#api/constants/amazon-ses-names'
import { AWS_KEY_OR_REGION, AWS_KEY_TEMPORARY } from '#api/constants/aws'
import { awsClient, awsFailureOf, awsReasonOf } from '#api/lib/dashboard/aws-client'
import { awsQuery, awsQueue, awsRest } from '#api/lib/dashboard/aws-protocols'
import { awsEncoded, awsQueryOf, awsSigned } from '#api/lib/dashboard/aws-signature'
import { awsXmlMembers, awsXmlOf, awsXmlText } from '#api/lib/dashboard/aws-xml'
import type { AwsKey, AwsRequest } from '#api/types/interfaces/aws'

const bytesOf = (text: string) => new TextEncoder().encode(text)
const NOW = Date.parse('2026-12-31T10:00:00.000Z')

const signatureOf = async (given: {
  secret: string
  id: string
  service: string
  method: string
  host: string
  path: string
  query?: Record<string, string>
  headers?: Record<string, string>
  body?: string
  at: string
}): Promise<string> => {
  const headers = await awsSigned({
    key: { region: 'us-east-1', accessKeyId: given.id, secretAccessKey: given.secret },
    service: given.service,
    method: given.method,
    host: given.host,
    path: given.path,
    query: given.query ?? {},
    headers: given.headers ?? {},
    body: bytesOf(given.body ?? ''),
    at: Date.parse(given.at),
  })
  return (headers.authorization ?? '').split('Signature=')[1] ?? ''
}

describe('the signature of a request to AWS', () => {
  const plain = {
    secret: 'wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY',
    id: 'AKIDEXAMPLE',
    at: '2015-08-30T12:36:00.000Z',
  }
  const stored = {
    secret: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
    id: 'AKIAIOSFODNN7EXAMPLE',
    at: '2013-05-24T00:00:00.000Z',
    service: 's3',
    host: 'examplebucket.s3.amazonaws.com',
  }

  test('is the one in each example that Amazon publishes', async () => {
    expect(
      await signatureOf({ ...plain, service: 'service', method: 'GET', host: 'example.amazonaws.com', path: '/' }),
    ).toBe('5fa00fa31553b73ebf1942676e86291e8372ff2a2260956d9b8aae1d763fbf31')
    expect(
      await signatureOf({
        ...plain,
        service: 'iam',
        method: 'GET',
        host: 'iam.amazonaws.com',
        path: '/',
        query: { Version: '2010-05-08', Action: 'ListUsers' },
        headers: { 'content-type': 'application/x-www-form-urlencoded; charset=utf-8' },
      }),
    ).toBe('5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7')
    expect(
      await signatureOf({ ...stored, method: 'GET', path: '/test.txt', headers: { Range: 'bytes=0-9' } }),
    ).toBe('f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41')
    expect(await signatureOf({ ...stored, method: 'GET', path: '/', query: { lifecycle: '' } })).toBe(
      'fea454ca298b7da1c68078a5d1bdbfbbe0d65c699e0f91ac7a200a0136783543',
    )
    expect(
      await signatureOf({
        ...stored,
        method: 'PUT',
        path: `/${awsEncoded('test$file.text')}`,
        headers: { date: 'Fri, 24 May 2013 00:00:00 GMT', 'x-amz-storage-class': 'REDUCED_REDUNDANCY' },
        body: 'Welcome to Amazon S3.',
      }),
    ).toBe('98ad721746da40c64f1a55b78f14c238d841ea1380cd77a1b5971af0ece108bd')
  })

  test('encodes what a browser leaves alone, and sorts a query by its names', () => {
    expect(awsEncoded("ada+news@example.com !'()*~")).toBe('ada%2Bnews%40example.com%20%21%27%28%29%2A~')
    expect(awsQueryOf({ 'a-b': '1', a: '2', B: 'x y' })).toBe('B=x%20y&a=2&a-b=1')
  })
})

describe('the XML that AWS answers with', () => {
  test('is read with its nested members, its entities and its empty elements', () => {
    const xml = awsXmlOf(`<?xml version="1.0"?>
      <Answer xmlns="http://ses.amazonaws.com/doc/2010-12-01/"><Result><Rules>
        <member><Name>first &amp; only</Name><Recipients><member>a.example</member><member>b.example</member></Recipients></member>
        <member><Name>&#x41;&#66;</Name><Recipients/></member>
      </Rules></Result></Answer>`)
    const rules = awsXmlMembers(xml, 'Answer', 'Result', 'Rules')
    expect(rules.map((rule) => awsXmlText(rule, 'Name'))).toEqual(['first & only', 'AB'])
    expect(rules.map((rule) => awsXmlMembers(rule, 'Recipients').map(({ text }) => text))).toEqual([
      ['a.example', 'b.example'],
      [],
    ])
    expect(awsXmlText(xml, 'Answer', 'Nothing', 'Here')).toBe('')
  })

  test('survives what is not XML', () => {
    expect(awsXmlOf('not xml').children).toEqual([])
    expect(awsXmlOf('</b><a>text').children.map(({ name }) => name)).toEqual(['a'])
    expect(awsXmlText(awsXmlOf('<a><b>one</c></b><d>two</d></a>'), 'a', 'd')).toBe('two')
    expect(awsXmlText(awsXmlOf('<a>&unknown; &#x110000;</a>'), 'a')).toBe('&unknown; &#x110000;')
  })
})

const KEY: AwsKey = { region: 'eu-west-1', accessKeyId: 'AKIDEXAMPLE', secretAccessKey: 'a-secret-of-forty-characters-0123456789a' }

interface Seen {
  url: string
  method: string
  headers: Headers
  body: string
}

const world = (answers: (Response | Error)[], options: { baseUrl?: string; key?: AwsKey } = {}) => {
  const seen: Seen[] = []
  const waited: number[] = []
  const ask = awsClient({
    key: KEY,
    now: () => NOW,
    wait: async (ms) => {
      waited.push(ms)
    },
    ...options,
    fetcher: (async (url: string, init: RequestInit) => {
      seen.push({
        url,
        method: init.method ?? '',
        headers: new Headers(init.headers),
        body: init.body ? new TextDecoder().decode(init.body as Uint8Array) : '',
      })
      const answer = answers.shift() ?? new Response('{}')
      if (answer instanceof Error) throw answer
      return answer
    }) as unknown as typeof fetch,
  })
  return { ask, seen, waited }
}

const failure = async (work: Promise<unknown>) =>
  awsFailureOf(await work.then(() => null, (error: unknown) => error))

const call: AwsRequest = { service: 'ses', method: 'GET', path: '/v2/email/account', needs: 'ses:GetAccount' }

describe('the client of AWS', () => {
  test('sends each service to its own address, signed for its region', async () => {
    const { ask, seen } = world([
      new Response('{"SendingEnabled":true}'),
      new Response('<R><GetCallerIdentityResult><Account>111122223333</Account></GetCallerIdentityResult></R>'),
      new Response('{"QueueUrl":"https://sqs.example"}'),
      new Response('the mail'),
    ])
    expect(await awsRest(ask, { method: 'GET', path: '/v2/email/account', needs: 'ses:GetAccount' })).toEqual({ SendingEnabled: true })
    const told = await awsQuery(ask, { service: 'sts', operation: 'GetCallerIdentity' })
    expect(awsXmlText(told, 'R', 'GetCallerIdentityResult', 'Account')).toBe('111122223333')
    expect(await awsQueue(ask, { operation: 'GetQueueUrl', body: { QueueName: 'post' } })).toEqual({ QueueUrl: 'https://sqs.example' })
    await ask({ service: 's3', method: 'GET', bucket: 'mail-of-ours', path: '/in/one', needs: 's3:GetObject' })
    expect(seen.map(({ url }) => url)).toEqual([
      'https://email.eu-west-1.amazonaws.com/v2/email/account',
      'https://sts.eu-west-1.amazonaws.com/',
      'https://sqs.eu-west-1.amazonaws.com/',
      'https://mail-of-ours.s3.eu-west-1.amazonaws.com/in/one',
    ])
    expect(seen[1]?.body).toBe('Action=GetCallerIdentity&Version=2011-06-15')
    expect(seen[2]?.headers.get('x-amz-target')).toBe('AmazonSQS.GetQueueUrl')
    expect(seen.map(({ headers }) => headers.get('authorization')?.split(', ')[0])).toEqual(
      ['ses', 'sts', 'sqs', 's3'].map(
        (service) => `AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20261231/eu-west-1/${service}/aws4_request`,
      ),
    )
    expect(seen.map(({ headers }) => headers.has('x-amz-content-sha256'))).toEqual([false, false, false, true])
  })

  test('takes one address for every service, and refuses one that is not safe', async () => {
    const beside = world([], { baseUrl: 'http://127.0.0.1:4566/aws/' })
    await beside.ask({ service: 's3', method: 'GET', bucket: 'mail', path: '/in/one', needs: 's3:GetObject' })
    await beside.ask(call)
    expect(beside.seen.map(({ url }) => url)).toEqual([
      'http://127.0.0.1:4566/aws/mail/in/one',
      'http://127.0.0.1:4566/aws/v2/email/account',
    ])
    const open = world([], { baseUrl: 'http://aws.example.com' })
    expect((await failure(open.ask(call))).code).toBe('address_unsafe')
    expect(open.seen).toEqual([])
  })

  test('says in plain words why AWS refused, whatever shape the refusal has', async () => {
    const refusals: [Response, string, string][] = [
      [new Response('{"message":"The security token included in the request is invalid."}', { status: 403, headers: { 'x-amzn-errortype': 'UnrecognizedClientException:http://internal.amazon.com/' } }), 'key_refused', 'AWS did not accept the access key.'],
      [new Response('{"Message":"User is not authorized to perform: ses:GetAccount"}', { status: 403, headers: { 'x-amzn-errortype': 'AccessDeniedException' } }), 'not_allowed|ses:GetAccount', 'The access key may not do this at AWS: ses:GetAccount.'],
      [new Response('<ErrorResponse><Error><Type>Sender</Type><Code>OptInRequired</Code><Message>x</Message></Error></ErrorResponse>', { status: 403 }), 'region_closed', 'The AWS account cannot use this region yet.'],
      [new Response('<?xml version="1.0"?><Error><Code>NoSuchKey</Code><Message>The specified key does not exist.</Message></Error>', { status: 404 }), 'NoSuchKey', 'AWS answered: The specified key does not exist.'],
      [new Response('{"__type":"com.amazonaws.sqs#QueueDoesNotExist","message":"The specified queue does not exist."}', { status: 400 }), 'QueueDoesNotExist', 'AWS answered: The specified queue does not exist.'],
      [new Response('', { status: 403 }), 'not_allowed|ses:GetAccount', 'The access key may not do this at AWS: ses:GetAccount.'],
      [new Response('{"message":"User: x is not authorized to perform: ses:GetTenant on resource: y"}', { status: 403, headers: { 'x-amzn-errortype': 'AccessDeniedException' } }), 'not_allowed|ses:GetTenant', 'The access key may not do this at AWS: ses:GetTenant.'],
      [new Response(`{"message":"User 'arn:aws:iam::1:user/x' is not authorized to perform 'ses:ApplyTrackingConfigurationOverrides'"}`, { status: 403, headers: { 'x-amzn-errortype': 'AccessDeniedException' } }), 'not_allowed|ses:ApplyTrackingConfigurationOverrides', 'The access key may not do this at AWS: ses:ApplyTrackingConfigurationOverrides.'],
      [new Response('{"message":"User `arn:aws:iam::1:user/x\' is not authorized to perform `ses:SendEmail\' on resource `arn:aws:ses:us-east-1:1:identity/acme.test\'"}', { status: 403, headers: { 'x-amzn-errortype': 'AccessDeniedException' } }), 'not_allowed|ses:SendEmail', 'The access key may not do this at AWS: ses:SendEmail.'],
      [new Response('{"message":"Tenant not associated with resources [arn:aws:ses:us-east-1:1:identity/acme.test]."}', { status: 403, headers: { 'x-amzn-errortype': 'AccessDeniedException' } }), 'AccessDeniedException', 'AWS answered: Tenant not associated with resources'],
      [new Response('{"message":"Another reason"}', { status: 403, headers: { 'x-amzn-errortype': 'AccountSuspendedException' } }), 'AccountSuspendedException', 'AWS answered: Another reason'],
      [new Response('', { status: 418 }), 'http_418', 'AWS answered: http_418.'],
    ]
    for (const [answer, code, message] of refusals) {
      const { code: told, message: said, unreachable } = await failure(world([answer]).ask(call))
      expect({ code: told, says: said.startsWith(message), unreachable }).toEqual({ code, says: true, unreachable: false })
    }
    expect(awsReasonOf('not_allowed|ses:GetAccount|sqs:CreateQueue')).toContain('ses:GetAccount, sqs:CreateQueue')
  })

  test('says of a temporary key that it is one, and only once AWS refused it', async () => {
    const key: AwsKey = { ...KEY, accessKeyId: 'ASIAIOSFODNN7EXAMPLE' }
    const refused = () =>
      new Response('{"message":"The security token included in the request is invalid."}', {
        status: 403,
        headers: { 'x-amzn-errortype': 'UnrecognizedClientException' },
      })
    const { code, message } = await failure(world([refused()], { key }).ask(call))
    expect({ code, message }).toEqual({ code: 'key_refused', message: AWS_KEY_TEMPORARY })
    expect((await failure(world([refused()]).ask(call))).message).toStartWith('AWS did not accept the access key.')
    expect((await world([new Response('{}')], { key }).ask(call)).status).toBe(200)
  })

  test('names a region that is off in an account until somebody turns it on, where AWS knows no key', async () => {
    const refused = (code: string) =>
      new Response('{"message":"The security token included in the request is invalid."}', {
        status: 403,
        headers: { 'x-amzn-errortype': code },
      })
    const off: AwsKey = { ...KEY, region: 'eu-south-1' }
    for (const code of ['UnrecognizedClientException', 'InvalidClientTokenId']) {
      const { code: told, message } = await failure(world([refused(code)], { key: off }).ask(call))
      expect({ code: told, message }).toEqual({ code: 'key_refused', message: AWS_KEY_OR_REGION })
    }
    const temporary: AwsKey = { ...off, accessKeyId: 'ASIAIOSFODNN7EXAMPLE' }
    expect((await failure(world([refused('InvalidClientTokenId')], { key: temporary }).ask(call))).message).toBe(AWS_KEY_TEMPORARY)
    expect(AMAZON_SES_REGIONS.filter(({ isOffAtFirst }) => isOffAtFirst)).toHaveLength(14)
  })

  test('waits and asks again when AWS is busy, but not for a call that may have worked', async () => {
    const busy = () => new Response('{"message":"Too many"}', { status: 429, headers: { 'x-amzn-errortype': 'TooManyRequestsException' } })
    const patient = world([busy(), busy(), new Response('{"done":true}')])
    expect(new TextDecoder().decode((await patient.ask(call)).bytes)).toBe('{"done":true}')
    expect(patient.waited).toEqual([1_100, 1_100])
    const gone = world([busy(), busy(), busy(), busy(), busy(), busy()])
    expect(await failure(gone.ask(call))).toMatchObject({ throttled: true, unreachable: true, unknown: false })
    expect(gone.seen).toHaveLength(6)
    const queue = world([busy(), busy(), new Response('{}')])
    await queue.ask({ ...call, service: 'sqs' })
    expect(queue.waited).toEqual([1_100, 2_200])
    const once = world([new Response('', { status: 500 })])
    expect(await failure(once.ask({ ...call, once: true }))).toMatchObject({ unknown: true, unreachable: true })
    expect(once.seen).toHaveLength(1)
  })

  test('tells an answer that never came from an address that was never reached', async () => {
    const late = Object.assign(new Error('The operation timed out.'), { name: 'TimeoutError' })
    expect(await failure(world([late]).ask(call))).toMatchObject({ code: 'no_answer', unknown: true, unreachable: true })
    expect(await failure(world([new Error('Unable to connect')]).ask(call))).toMatchObject({ unknown: false, unreachable: true })
  })

  test('sets its own clock by the clock of AWS, once', async () => {
    const early = () =>
      new Response('{"message":"Signature expired"}', {
        status: 403,
        headers: { 'x-amzn-errortype': 'InvalidSignatureException', date: new Date(NOW + 3_600_000).toUTCString() },
      })
    const { ask, seen } = world([early(), new Response('{}'), new Response('{}')])
    await ask(call)
    await ask(call)
    expect(seen.map(({ headers }) => headers.get('x-amz-date'))).toEqual(['20261231T100000Z', '20261231T110000Z', '20261231T110000Z'])
    const wrong = world([
      new Response('{}', { status: 403, headers: { 'x-amzn-errortype': 'InvalidSignatureException', date: new Date(NOW).toUTCString() } }),
    ])
    expect((await failure(wrong.ask(call))).code).toBe('key_refused')
    expect(wrong.seen).toHaveLength(1)
  })

  test('reads no more than it was told to, and knows what is not there', async () => {
    expect((await failure(world([new Response('0123456789')]).ask({ ...call, room: 5 }))).code).toBe('too_large')
    const missing = () => new Response('{}', { status: 404, headers: { 'x-amzn-errortype': 'NotFoundException' } })
    expect((await failure(world([missing()]).ask(call))).missing).toBe(true)
  })
})
