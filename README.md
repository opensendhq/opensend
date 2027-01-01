<p align='center'>
  <a href='https://opensend.sh'><img src='.github/logo.svg' alt='OpenSend' width='68'></a>
</p>

<p align='center'>OpenSend is an open source email platform: an API, an SDK, a command line and an MCP server for sending and receiving email, with a dashboard for inboxes, templates, broadcasts, audiences and automations.</p>

<p align='center'>
  <a href='https://opensend.sh'><b>Website</b></a> •
  <a href='https://app.opensend.sh'><b>Dashboard</b></a> •
  <a href='https://opensend.sh/docs'><b>Documentation</b></a> •
  <a href='https://opensend.sh/docs/api'><b>API Reference</b></a>
</p>

<p align='center'>
  <a href='https://opensend.sh'><img src='apps/web/public/share/home.png' alt='Email for developers, agents and marketing teams: email API, inboxes, templates, broadcasts, audiences and automations' width='100%'></a>
</p>

## About

OpenSend sends and receives email for your app, your agents and your marketing team. It is open source under the MIT licence, it answers the calls of the Resend API, and it runs on our cloud at [opensend.sh](https://opensend.sh) or on a server of your own.

## Features

- **Sending**: one request sends an email, with attachments, a template, a time to send at and a key that makes a retry safe.
- **Receiving**: mail sent to your domains is kept, and your code is told the moment it arrives.
- **Inboxes**: an address such as `support@` that your team shares, with its mail in threads, labels, notes, drafts and an agent that sorts and writes answers for somebody to send.
- **Templates**: design an email in the dashboard or write its HTML, give it variables, and send the version you published.
- **Broadcasts**: one email for a whole audience, where each person gets their own copy, with their name and their own unsubscribe link.
- **Audiences and contacts**: the people you write to, with topics and properties of your own.
- **Automations**: flows of emails, waits and conditions that walk each person through, started by an event from your app.
- **Webhooks**: a signed request to an address of yours whenever something happens to an email.
- **Sandbox**: test keys and test addresses that simulate sending, so you can try everything without real email.
- **Assistant**: ask about your workspace in plain words. A change it wants to make comes back as a proposal for you to confirm.
- **Agents**: nearly every method of the API is also an MCP tool, and the key decides what an agent may do.

## Quick start

1. Open the [dashboard](https://app.opensend.sh) and sign in with your email address.
2. Make an API key on the [API keys](https://app.opensend.sh/api-keys) page. It starts with `os_` and is shown once.
3. Add your domain and publish the DNS records it lists, as [Domains](https://opensend.sh/docs/domains) describes. To try first without real email, use a test key in the [sandbox](https://opensend.sh/docs/sandbox).
4. Send your first email:

```bash
export OPENSEND_API_URL="https://api.opensend.sh"
export OPENSEND_API_KEY="os_..."

curl -X POST "$OPENSEND_API_URL/v1/emails" \
  -H "Authorization: Bearer $OPENSEND_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "Acme <hello@mail.example.com>",
    "to": "ada@example.com",
    "subject": "Your receipt for November",
    "html": "<p>Thanks for your order.</p>"
  }'
```

The answer is the email with its `id` and its `status`. [Getting started](https://opensend.sh/docs) has the rest, and [Quickstarts](https://opensend.sh/docs/quickstarts) takes you from an app in your language or framework to a sent email and a webhook you can check.

## Every way in

Every method is declared once, and its REST endpoint, its MCP tool, its SDK method and its command all come from that one declaration. Nearly everything the dashboard can do, a program can do too. A few things, such as closing a workspace, need a person signed in.

| Way in | Where | Status |
| --- | --- | --- |
| REST API | `https://api.opensend.sh/v1`, described by [`/v1/openapi.json`](https://api.opensend.sh/v1/openapi.json) | Live |
| MCP server | `https://mcp.opensend.sh`, and `https://mcp.opensend.sh/chatgpt` for ChatGPT ([MCP](https://opensend.sh/docs/mcp)) | Live |
| Dashboard | [app.opensend.sh](https://app.opensend.sh) | Live |
| TypeScript SDK | [`@open-send/sdk`](https://www.npmjs.com/package/@open-send/sdk), for your server: it refuses to start in a web page ([SDK](https://opensend.sh/docs/sdk)) | Live, 1.9.0 on npm |
| Python SDK | [`opensend-sdk`](https://pypi.org/project/opensend-sdk/), imported as `opensend`, for Python 3.11 and newer, from the same list of methods ([Python](https://opensend.sh/docs/python)) | Live, 1.5.0 on PyPI |
| Ruby SDK | [`opensend-sdk`](https://rubygems.org/gems/opensend-sdk), required as `opensend`, for Ruby 3.3 and newer, from the same list of methods ([Ruby](https://opensend.sh/docs/ruby)) | Live, 1.3.0 on RubyGems |
| Go SDK | [`github.com/opensendhq/opensend-go`](https://github.com/opensendhq/opensend-go), for Go 1.26 and newer, from the same list of methods ([Go](https://opensend.sh/docs/go)) | Live, 1.5.0 as a Go module |
| PHP SDK | [`opensend/sdk`](https://packagist.org/packages/opensend/sdk), the namespace `OpenSend`, for PHP 8.2 and newer, from the same list of methods ([PHP](https://opensend.sh/docs/php)) | Live, 1.3.0 on Packagist |
| Java SDK | [`sh.opensend:opensend`](https://central.sonatype.com/artifact/sh.opensend/opensend), the package `sh.opensend`, for Java 17 and newer, with no dependency, from the same list of methods ([Java](https://opensend.sh/docs/java)) | Live, 1.3.0 on Maven Central |
| .NET SDK | [`OpenSend`](https://www.nuget.org/packages/OpenSend), the namespace `OpenSend`, for .NET 8 and newer, with no dependency, from the same list of methods ([.NET](https://opensend.sh/docs/dotnet)) | Live, 1.3.0 on NuGet |
| Rust SDK | [`opensend`](https://crates.io/crates/opensend), for Rust 1.88 and newer, with calls that block and need no async runtime, from the same list of methods ([Rust](https://opensend.sh/docs/rust)) | Live, 1.3.0 on crates.io |
| Laravel package | [`opensend/laravel`](https://packagist.org/packages/opensend/laravel), for Laravel 12 and 13: your application's mail through the API, the API behind a facade and webhooks as events, on the PHP SDK ([Laravel](https://opensend.sh/docs/laravel)) | Live, 1.3.0 on Packagist |
| Command line | [`@open-send/cli`](https://www.npmjs.com/package/@open-send/cli), the `opensend` command ([Command line](https://opensend.sh/docs/cli)) | Live, 1.7.0 on npm |

To give an agent the API, add the MCP server to its client. [Claude](https://opensend.sh/agents/claude) and [ChatGPT](https://opensend.sh/agents/chatgpt) sign in from the browser, with no key to paste. This is the entry for Claude Code, in `.mcp.json`:

```json
{
  "mcpServers": {
    "opensend": {
      "type": "http",
      "url": "https://mcp.opensend.sh",
      "headers": {
        "Authorization": "Bearer os_..."
      }
    }
  }
}
```

Give an agent a key of its own. A `sending` key lets it send and nothing else, and revoking the key cuts the agent off.

An agent that writes the code of your app can learn the API from [a skill](skills/opensend/SKILL.md), one file with the calls, the errors and what to leave alone:

```sh
npx skills add opensendhq/opensend
```

## Coming from Resend

Keep your code and your keys. OpenSend answers the calls of the Resend API under `/v1/resend`, with the same paths, fields and errors, so the official Resend SDKs only need another address:

```ts
import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY, {
  baseUrl: 'https://api.opensend.sh/v1/resend',
})
```

Or leave the code as it is and set `RESEND_BASE_URL=https://api.opensend.sh/v1/resend`. The keys your programs hold can be enrolled, the account comes over with one request, and each domain moves when you are ready. [Coming from Resend](https://opensend.sh/docs/resend) walks through it.

Coming from SendGrid, Mailgun, Postmark, Mailchimp or Customer.io, the code changes and the data comes along: each has [a guide](https://opensend.sh/docs/migrate) with the same call before and after, and scripts that bring what that service lets you take.

## Self-hosting

OpenSend also runs on a server of your own: the dashboard, the API and the database in one program. It sends with its built-in engine, or through a service you have a key for. One line installs it on any Linux server, with Docker, https and the mail ports set up, and ends with the link to its setup page:

```bash
curl -fsSL https://opensend.sh/install.sh | sudo bash
```

The image, `ghcr.io/opensendhq/opensend`, is out since 13 December, and at 0.7.0 since 1 January. It sends with its built-in engine, or through Nextmail, OpenEmail, Cloudflare Email or Amazon SES with a key of your account there, as you choose on the setup page. Cloudflare Email takes transactional email only. That choice comes with a server of your own: our cloud sends through Nextmail. [Self-hosting](https://opensend.sh/docs/self-hosting) describes every way to run it, and [CONTRIBUTING.md](CONTRIBUTING.md) runs it from the source.

| A server of your own sends through | What it needs |
| --- | --- |
| [The OpenSend Engine](https://opensend.sh/docs/engine) | Built in, by Nextmail, and what a new server starts with. Port 25 and a `PTR` record, and no sending service in between |
| [Nextmail](https://opensend.sh/docs/nextmail) | An API key of your account |
| [OpenEmail](https://opensend.sh/docs/openemail) | An account API key |
| [Cloudflare Email](https://opensend.sh/docs/cloudflare-email) | An API token and a domain whose DNS is at Cloudflare. Transactional email only |
| [Amazon SES](https://opensend.sh/docs/amazon-ses) | An access key of your AWS account. Broadcasts too |

Any program that speaks SMTP can send through your server as well: [SMTP on your own server](https://opensend.sh/docs/smtp).

### Performance

The server is one Bun program with a SQLite database, and it needs little. It was measured with its own code on an Apple M2 laptop, sending test-mode emails and adding contacts, 8 requests at a time:

| Measure | Result |
| --- | --- |
| Emails sent | about 970 a second |
| Memory | about 170 MB at rest, 228 MB at the peak |
| Disk | about 4.9 KB an email with its events, 1.45 KB a contact |

A server with 1 vCPU, 1 GB of memory and 20 GB of disk is enough to start. With 2 vCPU, 2 GB and 40 GB it has room to grow. The sending engine is not in these numbers and needs memory of its own.

## Documentation

| Start | Email | Build |
| --- | --- | --- |
| [Getting started](https://opensend.sh/docs) | [Sending email](https://opensend.sh/docs/sending) | [API reference](https://opensend.sh/docs/api) |
| [Quickstarts](https://opensend.sh/docs/quickstarts) | [Receiving email](https://opensend.sh/docs/receiving) | [SDK](https://opensend.sh/docs/sdk) |
| [Authentication](https://opensend.sh/docs/authentication) | [Templates](https://opensend.sh/docs/templates) | [Command line](https://opensend.sh/docs/cli) |
| [Domains](https://opensend.sh/docs/domains) | [Inboxes](https://opensend.sh/docs/inboxes) | [MCP](https://opensend.sh/docs/mcp) |
| [Sandbox](https://opensend.sh/docs/sandbox) | [Broadcasts and audiences](https://opensend.sh/docs/broadcasts) | [Webhooks](https://opensend.sh/docs/webhooks) |
| [Errors](https://opensend.sh/docs/errors) | [Automations](https://opensend.sh/docs/automations) | [Migrate](https://opensend.sh/docs/migrate) |
| [Limits](https://opensend.sh/docs/limits) | [Suppressions](https://opensend.sh/docs/suppressions) | [Connect other tools](https://opensend.sh/docs/connections) |
| [Self-hosting](https://opensend.sh/docs/self-hosting) | [Coming from Resend](https://opensend.sh/docs/resend) | [Changelog](https://opensend.sh/changelog) |

Every page of the site and the docs has a Markdown twin at its own address plus `.md`, and [llms.txt](https://opensend.sh/llms.txt) lists them for agents.

## Stack

TypeScript on Bun. The API is Hono and tRPC on Cloudflare Workers, with D1 for its data. The site, the docs and the dashboard are React Router 7 and React 19.

## Contact

For anything at all, write to us through the [contact page](https://opensend.sh/contact).

- **Security**: report a vulnerability privately to support@opensend.sh, not in a public issue. [SECURITY.md](SECURITY.md) has the rest.
- **This repository**: the source code of OpenSend: the API, the dashboard, the SDKs, the command line, the server you can host yourself and the website. [CONTRIBUTING.md](CONTRIBUTING.md) says how to run it on your machine in a few minutes and how to send a change.
- **Licence**: the product is open source under the MIT licence: the dashboard, the API and its MCP server, the SDKs, the command line and the server you can host yourself. [LICENSE](LICENSE) is its text. The website, its content and the admin panel are published but not open source: [LICENSING.md](LICENSING.md) lists exactly what is which, and the name and the logo are covered by [TRADEMARKS.md](TRADEMARKS.md).
- **Elsewhere**: [@opensendhq](https://x.com/opensendhq) on X and [OpenSend](https://www.linkedin.com/company/opensendhq) on LinkedIn.
