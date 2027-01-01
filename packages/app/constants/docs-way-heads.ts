import type { DocsPageHead, DocsWayHeads } from '@/types/interfaces/docs'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'

export const DOCS_WAY_HEADS: DocsWayHeads = {
  PLATFORM: {
    slug: APP_SLUG,
    label: APP_NAME,
    title: `Send through ${APP_NAME}`,
    lede: `One API key of your ${APP_NAME} account, and your own server sends, receives and counts opens and clicks.`,
    meta: {
      title: `${APP_NAME} on your own server`,
      description: `Send and receive through ${APP_NAME} on a server of your own: the API key and its scopes, what your workspaces share, and what your server keeps itself.`,
    },
  },
  ENGINE: {
    slug: 'engine',
    label: PRODUCT_ENGINE_NAME,
    title: `Send with the ${PRODUCT_ENGINE_NAME}`,
    lede: 'A mail server inside your server signs each email and hands it over itself: no sending service in between, and no price for an email.',
    meta: {
      title: 'Self-hosted mail engine',
      description:
        'Send email from a server of your own with no sending service: port 25, the PTR, SPF, DKIM and DMARC records, retries, bounces and every setting of the engine.',
    },
  },
  OPENEMAIL: {
    slug: 'openemail',
    label: OPEN_EMAIL_NAME,
    title: `Send through ${OPEN_EMAIL_NAME}`,
    lede: `With an account API key of yours at ${OPEN_EMAIL_NAME}, your server sends through one mailbox it keeps there for each domain.`,
    meta: {
      title: `${OPEN_EMAIL_NAME} on your own server`,
      description: `Send through ${OPEN_EMAIL_NAME} on a server of your own: the account API key, the DNS records, how many emails a mailbox may send in a day, and what arrives.`,
    },
  },
  CLOUDFLARE: {
    slug: 'cloudflare-email',
    label: CLOUDFLARE_EMAIL_NAME,
    title: `Send through ${CLOUDFLARE_EMAIL_NAME}`,
    lede: 'Your own Cloudflare account sends receipts, codes and answers for your server, and writes the DNS records by itself.',
    meta: {
      title: `${CLOUDFLARE_EMAIL_NAME} on your own server`,
      description:
        'Send and receive through the email service of Cloudflare on a server of your own: the API token, the DNS records, what it costs, its limits and what it refuses.',
    },
  },
  AMAZON_SES: {
    slug: 'amazon-ses',
    label: AMAZON_SES_NAME,
    title: `Send through ${AMAZON_SES_NAME}`,
    lede: 'Your own AWS account sends and receives the mail of your server, broadcasts included. It takes a Region, an access key and a domain.',
    meta: {
      title: `${AMAZON_SES_NAME} on your own server`,
      description: `Send and receive through ${AMAZON_SES_NAME} on a server of your own: the IAM policy, the DNS records, production access, what it costs and how bounces arrive.`,
    },
  },
  SMTP: {
    slug: 'smtp',
    label: 'SMTP',
    title: 'SMTP on your own server',
    lede: 'A program that speaks SMTP and nothing else can send through your server, with an API key as its password.',
    meta: {
      title: 'SMTP on your own server',
      description:
        'Turn SMTP on for a server of your own: the port and its certificate, what a mail program needs, which headers go along, and what every reply means.',
    },
  },
}

export const DOCS_WAY_PAGES: DocsPageHead[] = [
  DOCS_WAY_HEADS.ENGINE,
  DOCS_WAY_HEADS.PLATFORM,
  DOCS_WAY_HEADS.OPENEMAIL,
  DOCS_WAY_HEADS.CLOUDFLARE,
  DOCS_WAY_HEADS.AMAZON_SES,
  DOCS_WAY_HEADS.SMTP,
]
