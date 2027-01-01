import {
  DOCS_SAMPLE_SERVER_GET,
  DOCS_SAMPLE_SERVER_INSPECT,
  DOCS_SAMPLE_SERVER_UPDATE,
} from '@/constants/docs-samples/server.generated'
import type { DashboardDocsMethod } from '@repo/api/types/interfaces/dashboard-docs'

export const DOCS_METHODS_SERVER: DashboardDocsMethod[] = [
  {
    ...DOCS_SAMPLE_SERVER_GET,
    "call": "get",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": "server_get",
    "command": "opensend server get",
    "sdk": true,
    "signedIn": false,
    "namespace": "server",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"server\"",
        "required": true,
        "description": "Always `server`."
      },
      {
        "path": "selfHosted",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether a team hosts this server itself. `false` where the product is hosted for you, and nothing here can be changed there."
      },
      {
        "path": "owner",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the signed-in person asking owns the server. `false` for an API key."
      },
      {
        "path": "signUps",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`open` when anybody who reaches the address may make an account, `closed` when people come in by invitation only.",
        "values": [
          "open",
          "closed"
        ]
      },
      {
        "path": "limits",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each workspace on the server may use, one entry for every limit that can be set. Empty where the product is hosted for you: a workspace takes its limits from its plan there."
      },
      {
        "path": "limits[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Which limit this is: `transactional`, `marketing`, `contacts`, `domains` or `members`."
      },
      {
        "path": "limits[].limit",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "How much each workspace may use, or `null` where there is no limit."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_SERVER_INSPECT,
    "call": "inspect",
    "scope": "workspace:read",
    "alsoNeeds": null,
    "tool": "server_inspect",
    "command": "opensend server inspect",
    "sdk": true,
    "signedIn": false,
    "namespace": "server",
    "input": [],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"server_sending\"",
        "required": true,
        "description": "Always `server_sending`."
      },
      {
        "path": "way",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "What the owner chose in the dashboard: `platform` for Nextmail, `engine` for the engine on this server, `openemail` for OpenEmail, `cloudflare` for Cloudflare Email or `ses` for Amazon SES. `null` while nothing was chosen there, and the settings the server started with decide.",
        "values": [
          "platform",
          "engine",
          "openemail",
          "cloudflare",
          "ses"
        ]
      },
      {
        "path": "running",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "How the server sends right now, or `null` while it cannot send. On our cloud it is `platform` while Nextmail is connected.",
        "values": [
          "platform",
          "engine",
          "openemail",
          "cloudflare",
          "ses"
        ]
      },
      {
        "path": "key",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether an API key of Nextmail is saved. The key is never returned."
      },
      {
        "path": "openEmailKey",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether an account API key of OpenEmail is saved. The key is never returned."
      },
      {
        "path": "cloudflareToken",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether an API token of Cloudflare is saved. The token is never returned."
      },
      {
        "path": "amazonSesKey",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether an access key for Amazon SES is saved. The key is never returned."
      },
      {
        "path": "amazonSesRegion",
        "depth": 0,
        "type": "string | null",
        "required": true,
        "description": "The AWS Region the server sends from through Amazon SES, or while it sends another way the Region of the access key that is saved. `null` when there is neither."
      },
      {
        "path": "tracking",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether opens and clicks are counted. OpenEmail and Cloudflare Email count neither, so the server counts them itself, which takes an address anybody can open over https. It is `false` without one, and while the server cannot send."
      },
      {
        "path": "engine",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the engine is installed on this server, so that it can be chosen."
      },
      {
        "path": "domains",
        "depth": 0,
        "type": "integer | null",
        "required": true,
        "description": "How many domains the workspaces of this server have. A domain is registered with one way of sending, so the way can change only while this is 0. It counts every workspace, so only the owner of the server is told: anybody else, and every caller on our cloud, gets `null`."
      },
      {
        "path": "smtp",
        "depth": 0,
        "type": "object | null",
        "required": true,
        "description": "Where the server takes email over SMTP, with an API key as the password, or `null` while SMTP is off. Only a server a team hosts itself has it."
      },
      {
        "path": "smtp.host",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The name a program connects to for SMTP: the host of the server's address."
      },
      {
        "path": "smtp.port",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The port that speaks TLS from the first byte, or `null` when it is off."
      },
      {
        "path": "smtp.plainHost",
        "depth": 1,
        "type": "string | null",
        "required": true,
        "description": "The address the port without TLS listens on, or `null` when it is off. It takes a sign-in only from this machine and from trusted proxies."
      },
      {
        "path": "smtp.plainPort",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "The port without TLS, or `null` when it is off."
      }
    ]
  },
  {
    ...DOCS_SAMPLE_SERVER_UPDATE,
    "call": "update",
    "scope": "workspace:write",
    "alsoNeeds": null,
    "tool": null,
    "command": null,
    "sdk": false,
    "signedIn": true,
    "namespace": "server",
    "input": [
      {
        "path": "signUps",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "`open` to let anybody who reaches the address make an account, `closed` to let people in by invitation only.",
        "values": [
          "open",
          "closed"
        ]
      },
      {
        "path": "limits",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "Limits for every workspace on the server, the ones that exist already included. Send only the ones to change."
      },
      {
        "path": "limits.transactional",
        "depth": 1,
        "type": "integer | null",
        "required": false,
        "description": "Emails a workspace may send in a month through the API and its automations. `null` removes the limit.",
        "note": "From 0 to 999,999,999,999,999."
      },
      {
        "path": "limits.marketing",
        "depth": 1,
        "type": "integer | null",
        "required": false,
        "description": "Emails a workspace may send in a month as broadcasts. `null` removes the limit.",
        "note": "From 0 to 999,999,999,999,999."
      },
      {
        "path": "limits.contacts",
        "depth": 1,
        "type": "integer | null",
        "required": false,
        "description": "Contacts a workspace may hold. `null` removes the limit.",
        "note": "From 0 to 999,999,999,999,999."
      },
      {
        "path": "limits.domains",
        "depth": 1,
        "type": "integer | null",
        "required": false,
        "description": "Domains a workspace may add. `null` removes the limit.",
        "note": "From 0 to 999,999,999,999,999."
      },
      {
        "path": "limits.members",
        "depth": 1,
        "type": "integer | null",
        "required": false,
        "description": "People a workspace may have, invitations included. `null` removes the limit.",
        "note": "From 0 to 999,999,999,999,999."
      },
      {
        "path": "sending",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "How the server sends: `platform` through Nextmail with a key, `engine` with the engine on this server, `openemail` through OpenEmail with an account API key, `cloudflare` through Cloudflare Email with an API token, `ses` through Amazon SES with an access key. It can change only while the server has no domain, because a domain is registered with one of them.",
        "values": [
          "platform",
          "engine",
          "openemail",
          "cloudflare",
          "ses"
        ]
      },
      {
        "path": "platformKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The API key of Nextmail the server sends with. It is kept sealed on the server and never returned.",
        "note": "Up to 512 characters."
      },
      {
        "path": "openEmailKey",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The account API key of OpenEmail the server sends with, one that is limited to no domain and no right. It is kept sealed on the server and never returned.",
        "note": "Up to 512 characters."
      },
      {
        "path": "cloudflareToken",
        "depth": 0,
        "type": "string",
        "required": false,
        "description": "The API token of Cloudflare the server sends with. It needs these permissions: Zone: Read, Zone Settings: Edit, Email Routing Rules: Edit, Email Sending: Edit, Workers Scripts: Edit. It is kept sealed on the server and never returned.",
        "note": "Up to 512 characters."
      },
      {
        "path": "amazonSesKey",
        "depth": 0,
        "type": "object",
        "required": false,
        "description": "The access key of an IAM user the server sends with through Amazon SES. The policy that user needs is in the docs. The key is kept sealed on the server and never returned."
      },
      {
        "path": "amazonSesKey.region",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The AWS Region Amazon SES sends from, such as `us-east-1`. It can change only while the server has no domain."
      },
      {
        "path": "amazonSesKey.accessKeyId",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The ID of the access key, which starts with `AKIA`."
      },
      {
        "path": "amazonSesKey.secretAccessKey",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "The secret of the access key.",
        "note": "Up to 512 characters."
      }
    ],
    "output": [
      {
        "path": "object",
        "depth": 0,
        "type": "\"server\"",
        "required": true,
        "description": "Always `server`."
      },
      {
        "path": "selfHosted",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether a team hosts this server itself. `false` where the product is hosted for you, and nothing here can be changed there."
      },
      {
        "path": "owner",
        "depth": 0,
        "type": "boolean",
        "required": true,
        "description": "Whether the signed-in person asking owns the server. `false` for an API key."
      },
      {
        "path": "signUps",
        "depth": 0,
        "type": "string",
        "required": true,
        "description": "`open` when anybody who reaches the address may make an account, `closed` when people come in by invitation only.",
        "values": [
          "open",
          "closed"
        ]
      },
      {
        "path": "limits",
        "depth": 0,
        "type": "object[]",
        "required": true,
        "description": "What each workspace on the server may use, one entry for every limit that can be set. Empty where the product is hosted for you: a workspace takes its limits from its plan there."
      },
      {
        "path": "limits[].id",
        "depth": 1,
        "type": "string",
        "required": true,
        "description": "Which limit this is: `transactional`, `marketing`, `contacts`, `domains` or `members`."
      },
      {
        "path": "limits[].limit",
        "depth": 1,
        "type": "integer | null",
        "required": true,
        "description": "How much each workspace may use, or `null` where there is no limit."
      }
    ]
  },
]
