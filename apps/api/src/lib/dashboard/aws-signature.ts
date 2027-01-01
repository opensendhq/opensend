import {
  AWS_BLANKS,
  AWS_CHECKSUM_KIND,
  AWS_DATE_HEADER,
  AWS_DATE_NOISE,
  AWS_DAY_LENGTH,
  AWS_ENCODED_TOO,
  AWS_HASH_HEADER,
  AWS_HEADER_JOIN,
  AWS_QUERY_JOIN,
  AWS_SCOPE_JOIN,
  AWS_SERVICES,
  AWS_SIGN_ALGORITHM,
  AWS_SIGN_END,
  AWS_SIGN_JOIN,
  AWS_SIGN_KEY_STEM,
} from '#api/constants/aws'
import { DASHBOARD_HEX_PAD, DASHBOARD_HEX_RADIX } from '#api/constants/dashboard'
import { DASHBOARD_SEAL_SIGN, DASHBOARD_SEAL_SIGN_USES } from '#api/constants/dashboard-platform'
import { base64Of } from '#api/lib/dashboard/base64'
import { hashOfBytes } from '#api/lib/dashboard/seal'
import type { AwsSigning } from '#api/types/interfaces/aws'
import type { DashboardBytes } from '#api/types/types/dashboard-images'

const bytesOf = (text: string): DashboardBytes => new TextEncoder().encode(text)

const hexOf = (bytes: Uint8Array): string =>
  [...bytes]
    .map((byte) => byte.toString(DASHBOARD_HEX_RADIX).padStart(DASHBOARD_HEX_PAD, '0'))
    .join('')

const signedBy = async (key: DashboardBytes, text: string): Promise<DashboardBytes> => {
  const held = await crypto.subtle.importKey(
    'raw',
    key,
    DASHBOARD_SEAL_SIGN,
    false,
    DASHBOARD_SEAL_SIGN_USES,
  )
  return new Uint8Array(await crypto.subtle.sign(DASHBOARD_SEAL_SIGN.name, held, bytesOf(text)))
}

export const awsChecksumOf = async (body: string): Promise<string> =>
  base64Of(new Uint8Array(await crypto.subtle.digest(AWS_CHECKSUM_KIND, bytesOf(body))))

export const awsEncoded = (value: string): string =>
  encodeURIComponent(value).replace(
    AWS_ENCODED_TOO,
    (sign) => `%${sign.charCodeAt(0).toString(DASHBOARD_HEX_RADIX).toUpperCase()}`,
  )

export const awsPathOf = (pattern: string, params: Record<string, string>): string =>
  Object.entries(params).reduce(
    (path, [name, value]) => path.replace(`:${name}`, awsEncoded(value)),
    pattern,
  )

const inOrder = ([left]: [string, string], [right]: [string, string]): number => {
  if (left === right) return 0
  return left < right ? -1 : 1
}

export const awsQueryOf = (query: Record<string, string>): string =>
  Object.entries(query)
    .map(([name, value]): [string, string] => [awsEncoded(name), awsEncoded(value)])
    .sort(inOrder)
    .map((pair) => pair.join('='))
    .join(AWS_QUERY_JOIN)

const signedPathOf = (service: string, path: string): string =>
  service === AWS_SERVICES.S3
    ? path
    : path.split(AWS_SCOPE_JOIN).map(awsEncoded).join(AWS_SCOPE_JOIN)

export const awsSigned = async ({
  key,
  service,
  method,
  host,
  path,
  query,
  headers,
  body,
  at,
}: AwsSigning): Promise<Record<string, string>> => {
  const moment = new Date(at).toISOString().replace(AWS_DATE_NOISE, '')
  const day = moment.slice(0, AWS_DAY_LENGTH)
  const hash = await hashOfBytes(body)
  const sent: Record<string, string> = {
    ...headers,
    [AWS_DATE_HEADER]: moment,
    ...(service === AWS_SERVICES.S3 ? { [AWS_HASH_HEADER]: hash } : {}),
  }
  const named = Object.entries({ ...sent, host })
    .map(([name, value]): [string, string] => [
      name.toLowerCase(),
      value.trim().replace(AWS_BLANKS, ' '),
    ])
    .sort(inOrder)
  const names = named.map(([name]) => name).join(AWS_HEADER_JOIN)
  const request = [
    method,
    signedPathOf(service, path),
    awsQueryOf(query),
    ...named.map((pair) => pair.join(':')),
    '',
    names,
    hash,
  ].join(AWS_SIGN_JOIN)
  const scope = [day, key.region, service, AWS_SIGN_END].join(AWS_SCOPE_JOIN)
  const text = [AWS_SIGN_ALGORITHM, moment, scope, await hashOfBytes(bytesOf(request))].join(
    AWS_SIGN_JOIN,
  )
  let signing = bytesOf(`${AWS_SIGN_KEY_STEM}${key.secretAccessKey}`)
  for (const part of [day, key.region, service, AWS_SIGN_END]) {
    signing = await signedBy(signing, part)
  }
  const signature = hexOf(await signedBy(signing, text))
  return {
    ...sent,
    authorization: `${AWS_SIGN_ALGORITHM} Credential=${key.accessKeyId}/${scope}, SignedHeaders=${names}, Signature=${signature}`,
  }
}
