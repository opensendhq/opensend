import {
  AMAZON_SES_BOUNCE_DEFAULT,
  AMAZON_SES_BOUNCE_LABEL,
  AMAZON_SES_DKIM_STATUSES,
  AMAZON_SES_DOT,
  AMAZON_SES_KEY_LENGTH,
  AMAZON_SES_LOG_SCOPE,
  AMAZON_SES_OWN_KEYS,
  AMAZON_SES_RESTART_REFUSED,
  AMAZON_SES_STOPPED,
  AMAZON_SES_TAG,
} from '#api/constants/amazon-ses'
import { AWS_METHODS } from '#api/constants/aws'
import { fillPath } from '#api/constants/paths'
import { AMAZON_SES_API_PATHS } from '#api/constants/vendor-paths'
import { amazonSesGone, amazonSesMade } from '#api/lib/dashboard/amazon-ses-failures'
import { amazonSesDkimRestarted, amazonSesIdentity } from '#api/lib/dashboard/amazon-ses-shapes'
import { awsFailureOf } from '#api/lib/dashboard/aws-client'
import { awsRest } from '#api/lib/dashboard/aws-protocols'
import { createLog } from '#api/lib/log'
import type {
  AmazonSesDkim,
  AmazonSesIdentity,
  AmazonSesMailFrom,
  DashboardAmazonSes,
} from '#api/types/interfaces/amazon-ses'

const log = createLog(AMAZON_SES_LOG_SCOPE)

const { PENDING } = AMAZON_SES_DKIM_STATUSES

const identityIn = (told: unknown, stem: string, made: boolean): AmazonSesIdentity => {
  const {
    VerifiedForSendingStatus,
    FeedbackForwardingStatus,
    DkimAttributes,
    MailFromAttributes,
    Tags,
  } = amazonSesIdentity.parse(told)
  return {
    ours: Tags.some(({ Key, Value }) => Key === AMAZON_SES_TAG && Value === stem),
    made,
    verified: VerifiedForSendingStatus,
    forwarding: FeedbackForwardingStatus,
    dkim: {
      origin: DkimAttributes.SigningAttributesOrigin,
      signing: DkimAttributes.SigningEnabled,
      status: DkimAttributes.Status,
      tokens: DkimAttributes.Tokens,
      zone: DkimAttributes.SigningHostedZone,
    },
    mailFrom: {
      domain: MailFromAttributes.MailFromDomain.toLowerCase(),
      status: MailFromAttributes.MailFromDomainStatus,
    },
  }
}

export const amazonSesIdentityOf = async (
  link: DashboardAmazonSes,
  domain: string,
): Promise<AmazonSesIdentity | null> => {
  const stem = await link.stem()
  try {
    const told = await awsRest(link.ask, {
      method: AWS_METHODS.GET,
      path: fillPath(AMAZON_SES_API_PATHS.IDENTITY, { domain }),
      needs: 'ses:GetEmailIdentity',
    })
    return identityIn(told, stem, false)
  } catch (error) {
    if (awsFailureOf(error).missing) return null
    throw error
  }
}

const identityMade = async (
  link: DashboardAmazonSes,
  domain: string,
): Promise<AmazonSesIdentity> => {
  const stem = await link.stem()
  const tags = [{ Key: AMAZON_SES_TAG, Value: stem }]
  let told: Record<string, unknown> = {}
  const made = await amazonSesMade(async () => {
    told = await awsRest(link.ask, {
      method: AWS_METHODS.POST,
      path: AMAZON_SES_API_PATHS.IDENTITIES,
      needs: 'ses:CreateEmailIdentity',
      body: {
        EmailIdentity: domain,
        DkimSigningAttributes: { NextSigningKeyLength: AMAZON_SES_KEY_LENGTH },
        Tags: tags,
      },
    })
  })
  if (made) return identityIn({ ...told, Tags: tags, FeedbackForwardingStatus: true }, stem, true)
  const held = await amazonSesIdentityOf(link, domain)
  return held ? { ...held, made: held.ours } : identityIn({ Tags: tags }, stem, true)
}

export const amazonSesIdentityFound = async (
  link: DashboardAmazonSes,
  domain: string,
): Promise<AmazonSesIdentity> =>
  (await amazonSesIdentityOf(link, domain)) ?? identityMade(link, domain)

const dkimRestarted = async (
  { ask }: DashboardAmazonSes,
  domain: string,
): Promise<Record<string, unknown> | null> => {
  try {
    return await awsRest(ask, {
      method: AWS_METHODS.PUT,
      path: fillPath(AMAZON_SES_API_PATHS.IDENTITY_DKIM, { domain }),
      needs: 'ses:PutEmailIdentityDkimSigningAttributes',
      body: {
        SigningAttributesOrigin: AMAZON_SES_OWN_KEYS,
        SigningAttributes: { NextSigningKeyLength: AMAZON_SES_KEY_LENGTH },
      },
    })
  } catch (error) {
    const { code, message } = awsFailureOf(error)
    if (!AMAZON_SES_RESTART_REFUSED.includes(code)) throw error
    log.warn('amazon_ses_dkim_not_restarted', { domain, error: message })
    return null
  }
}

const dkimKept = async (
  link: DashboardAmazonSes,
  domain: string,
  dkim: AmazonSesDkim,
): Promise<AmazonSesDkim> => {
  const easy = dkim.signing && (!dkim.origin || dkim.origin === AMAZON_SES_OWN_KEYS)
  if (!easy || !AMAZON_SES_STOPPED.includes(dkim.status)) return dkim
  const answer = await dkimRestarted(link, domain)
  if (!answer) return dkim
  const told = amazonSesDkimRestarted.parse(answer)
  return {
    ...dkim,
    status: told.DkimStatus || PENDING,
    tokens: told.DkimTokens.length > 0 ? told.DkimTokens : dkim.tokens,
    zone: told.SigningHostedZone || dkim.zone,
  }
}

const mailFromKept = async (
  { ask }: DashboardAmazonSes,
  domain: string,
  mailFrom: AmazonSesMailFrom,
): Promise<AmazonSesMailFrom> => {
  if (mailFrom.domain && !AMAZON_SES_STOPPED.includes(mailFrom.status)) return mailFrom
  const name = mailFrom.domain || [AMAZON_SES_BOUNCE_LABEL, domain].join(AMAZON_SES_DOT)
  await awsRest(ask, {
    method: AWS_METHODS.PUT,
    path: fillPath(AMAZON_SES_API_PATHS.IDENTITY_MAIL_FROM, { domain }),
    needs: 'ses:PutEmailIdentityMailFromAttributes',
    body: { MailFromDomain: name, BehaviorOnMxFailure: AMAZON_SES_BOUNCE_DEFAULT },
  })
  return { domain: name, status: PENDING }
}

const reportsQuieted = async (
  { ask }: DashboardAmazonSes,
  domain: string,
  { ours, forwarding }: AmazonSesIdentity,
): Promise<void> => {
  if (!ours || !forwarding) return
  await awsRest(ask, {
    method: AWS_METHODS.PUT,
    path: fillPath(AMAZON_SES_API_PATHS.IDENTITY_FEEDBACK, { domain }),
    needs: 'ses:PutEmailIdentityFeedbackAttributes',
    body: { EmailForwardingEnabled: false },
  })
}

export const amazonSesIdentityKept = async (
  link: DashboardAmazonSes,
  domain: string,
  held: AmazonSesIdentity,
): Promise<AmazonSesIdentity> => {
  const signing = dkimKept(link, domain, held.dkim)
  const bouncing = mailFromKept(link, domain, held.mailFrom)
  const quieting = reportsQuieted(link, domain, held)
  await Promise.allSettled([signing, bouncing, quieting])
  const [dkim, mailFrom] = await Promise.all([signing, bouncing, quieting])
  return { ...held, dkim, mailFrom }
}

export const amazonSesIdentityGone = ({ ask }: DashboardAmazonSes, domain: string): Promise<void> =>
  amazonSesGone(() =>
    awsRest(ask, {
      method: AWS_METHODS.DELETE,
      path: fillPath(AMAZON_SES_API_PATHS.IDENTITY, { domain }),
      needs: 'ses:DeleteEmailIdentity',
    }),
  )
