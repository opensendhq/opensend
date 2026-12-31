# OpenSend for Claude

This plugin connects Claude to your OpenSend workspace. Ask Claude to send an email, add a domain,
draft a broadcast, answer the mail of a shared inbox, look up a contact or find out why a message
bounced, and it does the work with the tools of the OpenSend API.

## What it runs

The plugin holds one address, `https://mcp.opensend.sh`, and nothing else. It has no scripts, no
hooks and no program that runs on your computer. When Claude uses a tool, the values of that call go
to OpenSend over HTTPS and the answer comes back to Claude. OpenSend is not sent the rest of your
conversation.

## Sign in

1. Install the plugin.
2. In Claude Code, run `/mcp`, choose `opensend` and sign in. Your browser opens on OpenSend.
3. Choose the workspace and what Claude may do: everything, or send email only.
4. Press Allow. Claude gets an API key of its own, which you can revoke on the API keys page.

You need an OpenSend account. The free plan is enough to start.

## What to ask

- Add updates.example.com and tell me which DNS records to publish.
- Which emails bounced this week?
- Which threads in support@example.com are unread? Draft an answer to the oldest one.
- Draft a broadcast called December product update for the Newsletter audience.
- Show the failed requests from today.

## What the tools can do

Some tools only read. The others act on your workspace, for real:

- **Send.** They send real email to real people: one email, a batch of up to 100, a test, an answer, a
  forward or a draft from a shared inbox, a broadcast to a whole audience, now or at a set time, and
  automations that go on sending by themselves once they are published. They can also send a webhook
  event again.
- **Publish.** They publish templates and automations, and they can write a domain's DNS records at a
  DNS provider you connected.
- **Turn on an agent.** They can turn on the agent of a shared inbox: a language model, reached through
  OpenRouter, that reads new mail there, labels, assigns and moves threads as you allow, and writes
  drafts. It sends nothing.
- **Delete.** They delete domains, contacts, audiences, topics, properties, templates, broadcasts,
  automations, webhooks, images, received mail, and shared inboxes with their threads, labels, notes and
  drafts. Most of it cannot be undone.
- **Change access.** They make and revoke API keys, invite and remove members, change a member's role,
  and add webhooks that send events to an address you name.
- **Import.** They copy a Resend account into the workspace, with a key you give.
- **Pay.** They buy nothing and change no plan. Two tools answer with the address of a page where you
  pay or change your plan yourself. On a paid plan an email past its number costs extra, whoever sends
  it, and is on the next invoice.

No tool overrides an opt-out. Broadcasts skip everyone who unsubscribed, and a tool cannot switch
that off for an automation or subscribe people again in bulk.

Every tool says whether it only reads or changes something, so Claude can ask you before it sends,
changes or removes anything. To keep Claude to sending email, choose that when you sign in.

## When something is wrong

- Claude asks you to sign in again: the key was revoked, or your account asks programs for a
  two-factor code, which gives access for one hour. Sign in once more.
- Only a few tools are listed: the access you allowed was to send email only. Disconnect, sign in
  again and choose everything.
- A tool answers with an error: the answer says what to change. The Logs page of your workspace
  lists every call.

The documentation is at <https://opensend.sh/docs/mcp>, and you can write to us at
<https://opensend.sh/support>. The privacy policy is at <https://opensend.sh/privacy>.

## A server of your own

The plugin points at the hosted service. If you run OpenSend yourself, add your own address to
Claude instead: `/mcp` on the address of your server.

## License

MIT
