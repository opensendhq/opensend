import { AMAZON_SES_KEY_JOIN } from '#api/constants/amazon-ses'
import type { AwsKey } from '#api/types/interfaces/aws'
import type { DashboardEnv } from '#api/types/interfaces/dashboard'

export const amazonSesKeyText = ({ region, accessKeyId, secretAccessKey }: AwsKey): string =>
  [region, accessKeyId, secretAccessKey].map((part) => part.trim()).join(AMAZON_SES_KEY_JOIN)

export const amazonSesKeyOf = (text: string | null | undefined): AwsKey | null => {
  const [region = '', accessKeyId = '', ...rest] = (text ?? '').split(AMAZON_SES_KEY_JOIN)
  const secretAccessKey = rest.join(AMAZON_SES_KEY_JOIN)
  return region && accessKeyId && secretAccessKey ? { region, accessKeyId, secretAccessKey } : null
}

export const amazonSesKeyIn = (env: DashboardEnv): AwsKey | null =>
  amazonSesKeyOf(
    amazonSesKeyText({
      region: env.AWS_SES_REGION ?? '',
      accessKeyId: env.AWS_SES_ACCESS_KEY_ID ?? '',
      secretAccessKey: env.AWS_SES_SECRET_ACCESS_KEY ?? '',
    }),
  )
