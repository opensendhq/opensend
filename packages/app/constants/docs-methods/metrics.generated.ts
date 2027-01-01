import {
  DOCS_SAMPLE_METRICS_GET,
  DOCS_SAMPLE_METRICS_INSPECT,
} from '@/constants/docs-samples/metrics.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_METRICS: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_METRICS_GET,
    "call": "get",
    "scope": "metrics:read",
    "alsoNeeds": null,
    "tool": "metrics_get",
    "command": "opensend metrics get",
    "sdk": true,
    "signedIn": false,
    "namespace": "metrics",
    "input": [
      {
        "path": "range",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The period to count: `today`, `week`, `month`, `year`, `all` or `custom`, which holds 3,660 days at most. Without it you get the last month.",
        "values": [
          "today",
          "week",
          "month",
          "year",
          "all",
          "custom"
        ]
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The first day of a `custom` period, as a date such as `2026-11-01`."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The last day of a `custom` period, as a date such as `2026-11-30`."
      },
      {
        "path": "domain",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only mail sent from this domain.",
        "note": "Up to 120 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"metrics\"",
        "required": true,
        "description": "Always `metrics`."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The start of the period, or `null` when it has no start."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The end of the period."
      },
      {
        "path": "totals",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The counts for the whole period."
      },
      {
        "path": "totals.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients were sent to, counting every address in `to`, `cc` and `bcc`."
      },
      {
        "path": "totals.delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were delivered."
      },
      {
        "path": "totals.opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened. Always zero on a server of your own that sends through a service that counts none, as OpenEmail and Cloudflare Email do."
      },
      {
        "path": "totals.clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked. Always zero where opens are not counted."
      },
      {
        "path": "totals.bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "totals.complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam by the recipient."
      },
      {
        "path": "rates",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "The same counts as fractions, from 0 to 1."
      },
      {
        "path": "rates.delivered",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "Delivered, as a fraction of what was sent."
      },
      {
        "path": "rates.opened",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "Opened, as a fraction of what was delivered."
      },
      {
        "path": "rates.clicked",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "Clicked, as a fraction of what was delivered."
      },
      {
        "path": "rates.bounced",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "Bounced, as a fraction of what was sent."
      },
      {
        "path": "rates.complained",
        "depth": 1,
        "type": "number",
        "required": true,
        "description": "Complaints, as a fraction of what was sent."
      },
      {
        "path": "days",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "One entry for each day of the period, oldest first, with zeros for a day on which nothing was counted. A period longer than 366 days, `all` included, starts at the first day something was counted."
      },
      {
        "path": "days[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients were sent to, counting every address in `to`, `cc` and `bcc`."
      },
      {
        "path": "days[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were delivered."
      },
      {
        "path": "days[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened. Always zero on a server of your own that sends through a service that counts none, as OpenEmail and Cloudflare Email do."
      },
      {
        "path": "days[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked. Always zero where opens are not counted."
      },
      {
        "path": "days[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "days[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam by the recipient."
      },
      {
        "path": "days[].day",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The day, as `YYYY-MM-DD` in UTC."
      },
      {
        "path": "domains",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "One entry for each sending domain, every one of them even when `domain` is given."
      },
      {
        "path": "domains[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients were sent to, counting every address in `to`, `cc` and `bcc`."
      },
      {
        "path": "domains[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were delivered."
      },
      {
        "path": "domains[].opened",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were opened. Always zero on a server of your own that sends through a service that counts none, as OpenEmail and Cloudflare Email do."
      },
      {
        "path": "domains[].clicked",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many had a link clicked. Always zero where opens are not counted."
      },
      {
        "path": "domains[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many bounced."
      },
      {
        "path": "domains[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many were marked as spam by the recipient."
      },
      {
        "path": "domains[].domain",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The sending domain."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_METRICS_INSPECT,
    "call": "inspect",
    "scope": "metrics:read",
    "alsoNeeds": null,
    "tool": "metrics_inspect",
    "command": "opensend metrics inspect",
    "sdk": true,
    "signedIn": false,
    "namespace": "metrics",
    "input": [
      {
        "path": "range",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The period to look at: `today`, `week`, `month`, `year`, `all` or `custom`, in whole days, in UTC or in `timezone`. Without it you get the last month. `all` is the last year, the longest period the platform answers.",
        "values": [
          "today",
          "week",
          "month",
          "year",
          "all",
          "custom"
        ]
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The first day of a `custom` period, as a date such as `2026-11-01`."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The last day of a `custom` period, as a date such as `2026-11-30`."
      },
      {
        "path": "timezone",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The time zone the days are cut in, such as `Europe/Berlin`: each day then runs from midnight to midnight there, summer time included. Without it the days are in UTC.",
        "note": "Up to 64 characters."
      },
      {
        "path": "grain",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "How long each point of the series is: `minute`, `hour` or `day`. Without it you get `day`. `minute` takes a period of one day, and `hour` one of 60 days at most.",
        "values": [
          "minute",
          "hour",
          "day"
        ]
      },
      {
        "path": "sender",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only the emails sent from this address.",
        "note": "Up to 254 characters."
      },
      {
        "path": "recipient",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only the emails sent to this address, and of their recipients only this one.",
        "note": "Up to 254 characters."
      },
      {
        "path": "tag",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "Only the emails that carry this tag: its name, such as `campaign`, or its name and value, such as `campaign:welcome`. Several tags separated by commas, up to 10, keep the emails that carry every one.",
        "note": "Up to 3,320 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"statistics\"",
        "required": true,
        "description": "Always `statistics`."
      },
      {
        "path": "connected",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the sending platform can be asked about this workspace. It is false while sending is not connected, and on a server of your own whose workspaces share one platform workspace or that sends through OpenEmail, Cloudflare Email or Amazon SES. Then every figure is zero and every list is empty."
      },
      {
        "path": "from",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The start of the period: midnight of its first day, in UTC or in `timezone`."
      },
      {
        "path": "to",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "The end of the period: midnight after its last day, in UTC or in `timezone`."
      },
      {
        "path": "grain",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "How long each point of `series` is: `minute`, `hour` or `day`.",
        "values": [
          "minute",
          "hour",
          "day"
        ]
      },
      {
        "path": "timezone",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The time zone the days of `series` are cut in, or `null` for UTC. A platform that cannot cut days in a time zone answers in UTC, and this says so."
      },
      {
        "path": "totals",
        "depth": 0,
        "type": "object",
        "required": true,
        "description": "What the platform measured over the whole period. Each recipient is counted once, by where it stands now."
      },
      {
        "path": "totals.sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails the sending platform accepted in the period. Test emails never reach it, so none of them is here."
      },
      {
        "path": "totals.recipients",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients those emails had, counting every address in `to`, `cc` and `bcc`. One the platform held back because it was on the suppression list is counted here and in nothing below."
      },
      {
        "path": "totals.delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients the receiving mail server took."
      },
      {
        "path": "totals.bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients the receiving mail server refused for good."
      },
      {
        "path": "totals.complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients marked the email as spam."
      },
      {
        "path": "totals.failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients the platform could not send to at all."
      },
      {
        "path": "totals.uncertain",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients the platform cannot say were reached, because the sending stopped part of the way."
      },
      {
        "path": "totals.pending",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients have no answer yet, the ones of scheduled emails included."
      },
      {
        "path": "series",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "One point for each minute, hour or day of the period, oldest first, the empty ones included. A point counts the emails accepted in it and what has become of their recipients since."
      },
      {
        "path": "series[].start",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "When this minute, hour or day starts."
      },
      {
        "path": "series[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails the platform accepted in it."
      },
      {
        "path": "series[].delivered",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients of those emails were delivered to."
      },
      {
        "path": "series[].bounced",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients of those emails bounced."
      },
      {
        "path": "series[].complained",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients of those emails marked them as spam."
      },
      {
        "path": "series[].failed",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many recipients of those emails could not be sent to at all."
      },
      {
        "path": "kinds",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The emails of each kind, the most first."
      },
      {
        "path": "kinds[].kind",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The kind of email: `marketing` for broadcasts and the automation emails that count as marketing, `transactional` for the rest.",
        "values": [
          "transactional",
          "marketing"
        ]
      },
      {
        "path": "kinds[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails of this kind the platform accepted."
      },
      {
        "path": "senders",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The addresses that sent the most emails, the most first."
      },
      {
        "path": "senders[].address",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The address the emails were sent from."
      },
      {
        "path": "senders[].sent",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many emails were sent from it."
      },
      {
        "path": "suppressed",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "The addresses on the suppression list now, by reason, whatever the period. Empty while `sender`, `recipient` or `tag` is given, because the list is not kept by those."
      },
      {
        "path": "suppressed[].reason",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Why the addresses are on the list: `bounce`, `complaint` or `manual`.",
        "values": [
          "bounce",
          "complaint",
          "manual"
        ]
      },
      {
        "path": "suppressed[].addresses",
        "depth": 1,
        "type": "integer",
        "required": true,
        "description": "How many addresses are on the list for this reason."
      }
    ]
  },
]
