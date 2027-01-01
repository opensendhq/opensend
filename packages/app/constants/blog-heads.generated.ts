import type { BlogPostHead } from '@/types/interfaces/blog'

export const BLOG_HEADS: BlogPostHead[] = [
  {
    "slug": "resend-vs-amazon-ses-vs-cloudflare",
    "title": "Resend vs Amazon SES vs Cloudflare Email",
    "description": "What the three cost from 3,000 to a million emails a month, what each asks before your first email, and which one fits. Prices from January 2027.",
    "published": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "comparisons",
      "resend"
    ],
    "tags": [
      "amazon-ses",
      "cloudflare",
      "email-api",
      "pricing"
    ],
    "words": 1015,
    "sources": [
      "https://resend.com/pricing",
      "https://resend.com/docs/knowledge-base/account-quotas-and-limits",
      "https://resend.com/docs/dashboard/domains/regions",
      "https://aws.amazon.com/ses/pricing/",
      "https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html",
      "https://docs.aws.amazon.com/ses/latest/dg/smtp-credentials.html",
      "https://developers.cloudflare.com/email-service/platform/pricing/",
      "https://developers.cloudflare.com/email-service/platform/limits/",
      "https://developers.cloudflare.com/email-service/concepts/deliverability/"
    ]
  },
  {
    "slug": "amazon-ses-pricing",
    "title": "Amazon SES pricing in 2027: what a month costs",
    "description": "A new account pays $0.16 for 1,000 emails, not the $0.10 many guides name. How to change that, and what a month costs at each size.",
    "published": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "explainers",
      "comparisons"
    ],
    "tags": [
      "amazon-ses",
      "pricing"
    ],
    "words": 1541,
    "sources": [
      "https://aws.amazon.com/ses/pricing/",
      "https://docs.aws.amazon.com/ses/latest/dg/pricing-plans.html",
      "https://aws.amazon.com/blogs/messaging-and-targeting/introducing-amazon-simple-email-service-ses-pricing-plans/",
      "https://docs.aws.amazon.com/cli/latest/reference/sesv2/put-account-pricing-attributes.html",
      "https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html",
      "https://docs.aws.amazon.com/ses/latest/dg/eb-archiving.html",
      "https://docs.aws.amazon.com/ses/latest/dg/sending-email-list-management.html",
      "https://aws.amazon.com/sns/pricing/",
      "https://aws.amazon.com/sqs/pricing/",
      "https://developers.cloudflare.com/email-service/platform/pricing/",
      "https://resend.com/pricing",
      "https://www.twilio.com/en-us/products/email-api/pricing",
      "https://www.mailgun.com/pricing/",
      "https://postmarkapp.com/pricing"
    ]
  },
  {
    "slug": "cloudflare-email-pricing",
    "title": "Cloudflare Email pricing, limits and catches",
    "description": "Cloudflare Email Service costs $5 a month with 3,000 emails, then $0.35 for 1,000. What is free, the limits, the SMTP settings, and what it refuses.",
    "published": "2027-01-01",
    "author": "arta",
    "topics": [
      "explainers"
    ],
    "tags": [
      "cloudflare",
      "pricing"
    ],
    "words": 1193,
    "sources": [
      "https://developers.cloudflare.com/email-service/platform/pricing/",
      "https://developers.cloudflare.com/email-service/platform/limits/",
      "https://developers.cloudflare.com/api/email-sending/limits/methods/get/",
      "https://developers.cloudflare.com/email-service/concepts/deliverability/",
      "https://developers.cloudflare.com/email-service/reference/faq/",
      "https://developers.cloudflare.com/email-service/concepts/suppressions/",
      "https://developers.cloudflare.com/email-service/api/send-emails/smtp/",
      "https://developers.cloudflare.com/email-service/configuration/domains/",
      "https://developers.cloudflare.com/email-service/reference/headers/",
      "https://developers.cloudflare.com/email-service/reference/event-subscriptions/",
      "https://developers.cloudflare.com/changelog/product/email-service/"
    ]
  },
  {
    "slug": "amazon-ses-sandbox",
    "title": "How to get out of the Amazon SES sandbox",
    "description": "What the sandbox stops, what to have ready before you ask Amazon for production access, the request in the console or by command, and what to do after a no.",
    "published": "2027-01-01",
    "author": "arta",
    "topics": [
      "guides"
    ],
    "tags": [
      "amazon-ses",
      "testing"
    ],
    "words": 1272,
    "sources": [
      "https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html",
      "https://docs.aws.amazon.com/ses/latest/APIReference-V2/API_PutAccountDetails.html",
      "https://docs.aws.amazon.com/ses/latest/dg/send-an-email-from-console.html",
      "https://docs.aws.amazon.com/ses/latest/dg/manage-sending-quotas-request-increase.html",
      "https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html",
      "https://repost.aws/questions/QUEuBQVe_TQGOj8E3ommLGbg/request-for-ses-production-access-getting-denied-twice",
      "https://repost.aws/questions/QUyU0rz9aaSGelp75JN8-A2A/ses-production-access-request-denied-need-guidance",
      "https://repost.aws/questions/QUnJbQmkV7RJKrJsXFM19puQ/why-is-my-compliant-ses-request-being-rejected-for-a-simple-personal-use-case",
      "https://docs.aws.amazon.com/emulator/latest/userguide/what-is-service.html"
    ]
  },
  {
    "slug": "amazon-ses-bounce-rate",
    "title": "Amazon SES bounce and complaint rates, explained",
    "description": "Keep bounces below 2% and complaints below 0.1%. What counts, what Amazon does above that, two alarms to set, and tested code that drops bad addresses.",
    "published": "2027-01-01",
    "author": "arta",
    "topics": [
      "explainers",
      "guides"
    ],
    "tags": [
      "amazon-ses",
      "deliverability"
    ],
    "words": 1467,
    "sources": [
      "https://docs.aws.amazon.com/ses/latest/dg/reputationdashboardmessages.html",
      "https://docs.aws.amazon.com/ses/latest/dg/faqs-enforcement.html",
      "https://repost.aws/knowledge-center/ses-resolve-account-review-pause",
      "https://docs.aws.amazon.com/ses/latest/dg/reputationdashboard-cloudwatch-alarm.html",
      "https://docs.aws.amazon.com/ses/latest/dg/sending-email-suppression-list.html",
      "https://docs.aws.amazon.com/ses/latest/dg/sending-email-global-suppression-list.html",
      "https://docs.aws.amazon.com/ses/latest/dg/suppression-lists.html",
      "https://docs.aws.amazon.com/ses/latest/dg/getting-started-transactional.html",
      "https://docs.aws.amazon.com/ses/latest/dg/event-publishing-retrieving-sns-contents.html",
      "https://github.com/aws/aws-emulator/blob/5ac9ca4514863742a47877532a41eca4ee03808e/issues/things-that-now-work/20261217T025403Z-kms-sesv2-ses-never-checks-the-sns-destination.md"
    ]
  },
  {
    "slug": "amazon-ses-dashboard",
    "title": "Self-hosted dashboards for Amazon SES, compared",
    "description": "What Amazon's own console shows by now, and nine dashboards you can host yourself: which only watch, which send, and which need no public address.",
    "published": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "comparisons",
      "open-source"
    ],
    "tags": [
      "amazon-ses",
      "self-hosting"
    ],
    "words": 1412,
    "sources": [
      "https://docs.aws.amazon.com/ses/latest/dg/vdm-dashboard.html",
      "https://docs.aws.amazon.com/ses/latest/dg/vdm-get-started.html",
      "https://sessy.do/how-it-works",
      "https://github.com/useplunk/plunk",
      "https://github.com/usesend/useSend",
      "https://github.com/marckohlbrugge/sessy",
      "https://github.com/eibrahim/freeresend",
      "https://github.com/savvyagents/larasend",
      "https://github.com/bborn/lewsnetter",
      "https://github.com/MillionSend/millionsend",
      "https://github.com/Nikeev/sesdashboard",
      "https://github.com/opensendhq/opensend",
      "https://github.com/knadh/listmonk",
      "https://listmonk.app/docs/bounces/",
      "https://github.com/kurrier-org/kurrier",
      "https://docs.aws.amazon.com/ses/latest/dg/eb-archiving.html"
    ]
  },
  {
    "slug": "what-startups-send-email-with",
    "title": "What 4,360 startups send their email with",
    "description": "We read the public DNS records of 4,360 Y Combinator companies: which email services they send with, how that changed by year, and who set up DMARC.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "research"
    ],
    "tags": [
      "dns",
      "deliverability"
    ],
    "words": 1210,
    "sources": [
      "https://github.com/yc-oss/api",
      "https://resend.com/docs/guides/dns/cloudflare",
      "https://www.twilio.com/docs/sendgrid/ui/account-and-settings/how-to-set-up-domain-authentication",
      "https://loops.so/docs/sending-domain",
      "https://www.ycombinator.com/companies/resend",
      "https://www.ycombinator.com/companies/loops",
      "https://support.google.com/mail/answer/81126",
      "https://www.rfc-editor.org/rfc/rfc7208.html",
      "https://www.rfc-editor.org/rfc/rfc9989.html"
    ]
  },
  {
    "slug": "gmail-typo-domains",
    "title": "Who gets the email you send to gmial.com",
    "description": "All 212 one-slip misspellings of Gmail, Yahoo, Hotmail, Outlook and iCloud are registered. Who holds them, which can take your mail, and what to do about it.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "research"
    ],
    "tags": [
      "email-addresses",
      "dns",
      "security"
    ],
    "words": 994,
    "sources": [
      "https://janos.szurdi.com/content/academicpapers/emailtypo-imc17.pdf",
      "https://googlepress.blogspot.com/2004/04/google-gets-message-launches-gmail.html",
      "https://www.macrumors.com/2011/04/28/apple-purchases-icloud-com-for-4-5-million/",
      "https://www.apple.com/newsroom/2011/06/06Apple-Introduces-iCloud/",
      "https://www.bbc.com/news/world-us-canada-66226873",
      "https://www.rfc-editor.org/rfc/rfc5321.html",
      "https://www.rfc-editor.org/rfc/rfc7505.html"
    ]
  },
  {
    "slug": "email-validation-compared",
    "title": "13 email validators agree on 8 of 34 addresses",
    "description": "We gave the same 34 addresses to Zod, Yup, Joi, Django, Go, PHP and seven other checks. What each one lets through, and the rule to use in your own form.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "research"
    ],
    "tags": [
      "email-addresses",
      "security"
    ],
    "words": 1172,
    "sources": [
      "https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address",
      "https://www.rfc-editor.org/rfc/rfc5322.html",
      "https://www.rfc-editor.org/rfc/rfc5321.html",
      "https://www.rfc-editor.org/rfc/rfc6531.html",
      "https://errata.rfc-editor.org/eid1690/",
      "https://github.com/ruby/uri/releases"
    ]
  },
  {
    "slug": "dns-record-not-found",
    "title": "Why your DNS record still says not found",
    "description": "You looked before the record was there, and that answer is remembered. We timed it on 4,206 domains: five minutes at one DNS host, three hours at another.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "research",
      "guides"
    ],
    "tags": [
      "dns",
      "deliverability"
    ],
    "words": 909,
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc2308.html",
      "https://bind9.readthedocs.io/en/latest/reference.html",
      "https://unbound.docs.nlnetlabs.nl/en/latest/manpages/unbound.conf.html",
      "https://developers.google.com/speed/public-dns/cache",
      "https://one.one.one.one/purge-cache/",
      "https://resend.com/docs/guides/dns/cloudflare"
    ]
  },
  {
    "slug": "magic-link-expired",
    "title": "Why magic links expire before anyone clicks",
    "description": "Mail scanners open the links in a message before its reader does, and a one-time link is then used up. How to tell, two fixes that hold, and three that do not.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "explainers",
      "guides"
    ],
    "tags": [
      "security",
      "deliverability"
    ],
    "words": 902,
    "sources": [
      "https://learn.microsoft.com/en-us/defender-office-365/safe-links-about",
      "https://supabase.com/docs/guides/auth/auth-email-templates",
      "https://stytch.com/docs/consumer-auth/authentication/magic-links/overview",
      "https://docs.descope.com/flows/use-cases/email-scanner",
      "https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.1",
      "https://www.rfc-editor.org/rfc/rfc8058.html"
    ]
  },
  {
    "slug": "email-prompt-injection",
    "title": "Prompt injection by email, and how to limit it",
    "description": "Anyone who knows an address can write to the agent behind it. What the EchoLeak attack did, why a filter is not enough, and the limits that hold when it fails.",
    "published": "2026-12-22",
    "updated": "2026-12-28",
    "author": "arta",
    "topics": [
      "guides",
      "explainers"
    ],
    "tags": [
      "ai-agents",
      "security"
    ],
    "words": 1025,
    "sources": [
      "https://arxiv.org/abs/2509.10540",
      "https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/",
      "https://genai.owasp.org/llmrisk/llm01-prompt-injection/"
    ]
  },
  {
    "slug": "duplicate-emails",
    "title": "Why the same email arrives twice",
    "description": "A timeout does not mean that the email failed. The five places where a second copy is made, and how one key for each email makes every retry safe.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "explainers",
      "guides"
    ],
    "tags": [
      "email-api",
      "testing"
    ],
    "words": 834,
    "sources": [
      "https://www.rfc-editor.org/rfc/rfc1047.html",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html",
      "https://docs.stripe.com/api/idempotent_requests",
      "https://resend.com/docs/dashboard/emails/idempotency-keys"
    ]
  },
  {
    "slug": "integration-test-email",
    "title": "\"Integration Test Email #1\", and how not to send yours",
    "searchTitle": "Integration Test Email #1: how not to send yours",
    "description": "In June 2021 HBO Max mailed a test to some of its subscribers. How a test gets out, four walls that keep it in, and what to write on the day it happens anyway.",
    "published": "2026-12-22",
    "author": "arta",
    "topics": [
      "guides"
    ],
    "tags": [
      "testing",
      "email-addresses",
      "email-api"
    ],
    "words": 959,
    "sources": [
      "https://www.bleepingcomputer.com/news/technology/hbo-max-blames-mistaken-integration-test-email-on-an-intern/",
      "https://www.nexttv.com/news/hbo-max-sends-test-email-to-some-subs-blames-intern",
      "https://www.cbsnews.com/news/hbo-max-intern-test-email-mistake-subscribers-respond/",
      "https://www.rfc-editor.org/rfc/rfc2606.html"
    ]
  },
  {
    "slug": "open-source-alternative-to-resend",
    "title": "Why we are releasing an open source alternative to Resend",
    "searchTitle": "Why we released an open source Resend alternative",
    "description": "OpenSend is an email platform whose code you can read, run on your own server and leave. Why we built it, what it does today and what it costs next to Resend.",
    "published": "2026-12-05",
    "updated": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "open-source",
      "resend"
    ],
    "tags": [
      "self-hosting",
      "pricing",
      "ai-agents"
    ],
    "words": 1308,
    "sources": [
      "https://resend.com/pricing",
      "https://modelcontextprotocol.io/"
    ]
  },
  {
    "slug": "what-is-opensend",
    "title": "What is OpenSend? The open source email platform, explained",
    "searchTitle": "What is OpenSend? An open source email platform",
    "description": "OpenSend is an open source email platform: one API that sends and receives, with shared inboxes, broadcasts and automations, on our cloud or on your own server.",
    "published": "2026-12-05",
    "updated": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "explainers",
      "open-source"
    ],
    "tags": [
      "email-api",
      "self-hosting"
    ],
    "words": 989,
    "sources": [
      "https://github.com/opensendhq/opensend",
      "https://modelcontextprotocol.io/",
      "https://resend.com/docs"
    ]
  },
  {
    "slug": "resend-alternatives",
    "title": "Resend alternatives: seven email APIs compared",
    "description": "Seven alternatives to Resend, compared on what matters when you move: open source or not, self-hosting, marketing email, receiving, and what delivers the mail.",
    "published": "2026-12-05",
    "updated": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "comparisons",
      "resend"
    ],
    "tags": [
      "email-api",
      "pricing",
      "self-hosting"
    ],
    "words": 1081,
    "sources": [
      "https://resend.com/pricing",
      "https://resend.com/docs/dashboard/inboxes/introduction",
      "https://aws.amazon.com/ses/",
      "https://aws.amazon.com/ses/pricing/",
      "https://postmarkapp.com/pricing",
      "https://www.mailgun.com/pricing/",
      "https://www.twilio.com/en-us/sendgrid",
      "https://usesend.com/",
      "https://github.com/usesend/useSend",
      "https://www.useplunk.com/pricing",
      "https://github.com/useplunk/plunk",
      "https://docs.useplunk.com/self-hosting/introduction",
      "https://github.com/opensendhq/opensend"
    ]
  },
  {
    "slug": "resend-but-open-source",
    "title": "Resend, but open source: what works today",
    "description": "An open source Resend has to do more than send. Here is the list we worked from, and where OpenSend stands on each point, call by call.",
    "published": "2026-12-05",
    "updated": "2026-12-28",
    "author": "benjamin",
    "topics": [
      "explainers",
      "open-source",
      "resend"
    ],
    "tags": [
      "email-api",
      "self-hosting"
    ],
    "words": 851,
    "sources": [
      "https://resend.com/docs",
      "https://github.com/opensendhq/opensend"
    ]
  },
  {
    "slug": "migrate-from-resend",
    "title": "How to migrate from Resend, step by step",
    "description": "Move from Resend to OpenSend without a rewrite: look first, import the account, enroll your keys, change one address and move each domain when you are ready.",
    "published": "2026-12-05",
    "updated": "2026-12-17",
    "author": "benjamin",
    "topics": [
      "guides",
      "resend"
    ],
    "tags": [
      "email-api",
      "dns"
    ],
    "words": 906,
    "sources": [
      "https://resend.com/docs"
    ]
  },
  {
    "slug": "resend-pricing",
    "title": "Resend pricing, explained with real numbers",
    "description": "What Resend costs at each size, how its email and marketing prices add up, and what the same month costs on OpenSend.",
    "published": "2026-12-05",
    "updated": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "comparisons",
      "resend"
    ],
    "tags": [
      "pricing"
    ],
    "words": 680,
    "sources": [
      "https://resend.com/pricing"
    ]
  },
  {
    "slug": "what-is-nextmail",
    "title": "What is Nextmail? The email platform under OpenSend",
    "searchTitle": "What is Nextmail? The platform under OpenSend",
    "description": "Nextmail is the email infrastructure OpenSend sends and receives through. What it does, how the two fit together and who pays whom.",
    "published": "2026-12-05",
    "updated": "2026-12-31",
    "author": "benjamin",
    "topics": [
      "explainers"
    ],
    "tags": [
      "deliverability",
      "self-hosting"
    ],
    "words": 727,
    "sources": [
      "https://nextmail.sh/features",
      "https://nextmail.sh/pricing"
    ]
  },
  {
    "slug": "self-hosted-email-api",
    "title": "A self-hosted email API: what it takes to run your own",
    "searchTitle": "Self-hosted email API: what it takes to run one",
    "description": "What you need to run an email API on your own server: the machine, the DNS, the ports and a way to deliver. OpenSend does it as one program.",
    "published": "2026-12-05",
    "updated": "2027-01-01",
    "author": "benjamin",
    "topics": [
      "guides",
      "open-source"
    ],
    "tags": [
      "self-hosting",
      "dns",
      "deliverability"
    ],
    "words": 1244,
    "sources": [
      "https://docs.cloud-init.io/",
      "https://caddyserver.com/",
      "https://bun.sh/",
      "https://www.sqlite.org/"
    ]
  },
  {
    "slug": "email-api-for-ai-agents",
    "title": "An email API for AI agents: MCP tools and scoped keys",
    "searchTitle": "Email API for AI agents: MCP tools, scoped keys",
    "description": "What an agent needs from an email API: nearly every method as a tool, a key that limits it, a way to check a call before it runs, and a log of what it did.",
    "published": "2026-12-05",
    "updated": "2026-12-28",
    "author": "benjamin",
    "topics": [
      "guides"
    ],
    "tags": [
      "ai-agents",
      "security",
      "email-api",
      "testing"
    ],
    "words": 975,
    "sources": [
      "https://modelcontextprotocol.io/"
    ]
  },
  {
    "slug": "transactional-vs-marketing-email",
    "title": "Transactional vs marketing email, and one API for both",
    "searchTitle": "Transactional vs marketing email: the difference",
    "description": "How transactional and marketing email differ, what the law and the mailbox providers expect of each, and how one API handles both.",
    "published": "2026-12-05",
    "updated": "2026-12-13",
    "author": "benjamin",
    "topics": [
      "explainers"
    ],
    "tags": [
      "deliverability",
      "email-api"
    ],
    "words": 796,
    "sources": [
      "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business",
      "https://support.google.com/mail/answer/81126",
      "https://www.rfc-editor.org/rfc/rfc8058.html"
    ]
  }
]
