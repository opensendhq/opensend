import {
  AMAZON_SES_ARN,
  AMAZON_SES_ID_DOMAIN,
  AMAZON_SES_ID_HOST_FIRST,
  AMAZON_SES_LINK_MARK,
  AMAZON_SES_NAME_HASH,
  AMAZON_SES_NAME_JOIN,
  AMAZON_SES_NAME_MAX,
  AMAZON_SES_PLACE_JOIN,
  AMAZON_SES_REGION_FIRST,
} from '#api/constants/amazon-ses'
import { AWS_SERVICES } from '#api/constants/aws'
import type {
  AmazonSesPlace,
  AmazonSesShared,
  DashboardAmazonSesTools,
} from '#api/types/interfaces/amazon-ses'

export const amazonSesTenantOf = (stem: string, workspaceId: string): string =>
  [stem, workspaceId].join(AMAZON_SES_NAME_JOIN)

export const amazonSesBucketOf = (stem: string, accountId: string, region: string): string =>
  [stem, accountId, region].join(AMAZON_SES_NAME_JOIN)

export const amazonSesRuleOf = async (
  stem: string,
  domain: string,
  hash: DashboardAmazonSesTools['hash'],
): Promise<string> => {
  const plain = [stem, domain].join(AMAZON_SES_NAME_JOIN)
  if (plain.length <= AMAZON_SES_NAME_MAX) return plain
  return [stem, (await hash(domain)).slice(0, AMAZON_SES_NAME_HASH)].join(AMAZON_SES_NAME_JOIN)
}

export const amazonSesArnOf = (
  service: string,
  region: string,
  accountId: string,
  resource: string,
): string => [AMAZON_SES_ARN, service, region, accountId, resource].join(AMAZON_SES_PLACE_JOIN)

export const amazonSesSetArn = ({ accountId, name }: AmazonSesShared, region: string): string =>
  amazonSesArnOf(AWS_SERVICES.SES, region, accountId, `configuration-set/${name}`)

export const amazonSesIdentityArn = ({ region, accountId, domain }: AmazonSesPlace): string =>
  amazonSesArnOf(AWS_SERVICES.SES, region, accountId, `identity/${domain}`)

export const amazonSesMessageIdOf = (messageId: string, region: string): string => {
  const host = region === AMAZON_SES_REGION_FIRST ? AMAZON_SES_ID_HOST_FIRST : region
  return `<${messageId}@${host}.${AMAZON_SES_ID_DOMAIN}>`
}

export const amazonSesPlaceText = ({ region, accountId, domain }: AmazonSesPlace): string =>
  [AMAZON_SES_LINK_MARK, region, accountId, domain].join(AMAZON_SES_PLACE_JOIN)

export const amazonSesPlaceOf = (text: string | null | undefined): AmazonSesPlace | null => {
  const [mark, region, accountId, domain] = (text ?? '').split(AMAZON_SES_PLACE_JOIN)
  return mark === AMAZON_SES_LINK_MARK && region && accountId && domain
    ? { region, accountId, domain }
    : null
}
