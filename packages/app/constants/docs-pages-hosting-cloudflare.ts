import { docsNote, docsSteps, docsTable, docsText } from '@/constants/docs'
import { DOCS_WAY_SECTIONS } from '@/constants/docs-hosting'
import { docsServerSinceNote } from '@/constants/docs-server-release'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import {
  CLOUDFLARE_EMAIL_PRICES,
  CLOUDFLARE_EMAIL_PRICING_URL,
  SENDING_PRICES_MONTH,
} from '@/constants/sending-prices'
import { SITE_SERVER_CLOUDFLARE_VERSION } from '@/constants/site-server-versions'
import { homepageCount } from '@/lib/homepage-pricing'
import { sendingPrice } from '@/lib/sending-prices'
import type { DocsPage } from '@/types/interfaces/docs'
import { APP_NAME } from '@repo/api/constants/app-config'
import {
  CLOUDFLARE_EMAIL_NAME,
  CLOUDFLARE_EMAIL_PERMISSIONS,
  CLOUDFLARE_RELAY_NAME,
  CLOUDFLARE_TOKENS_URL,
} from '@repo/api/constants/cloudflare-names'
import { DASHBOARD_WEBHOOK_EVENTS } from '@repo/api/constants/dashboard-sets'

export const DOCS_PAGE_CLOUDFLARE_EMAIL: DocsPage = {
  ...DOCS_WAY_HEADS.CLOUDFLARE,
  links: {
    cloudflareTokens: CLOUDFLARE_TOKENS_URL,
    cloudflarePrices: CLOUDFLARE_EMAIL_PRICING_URL,
  },
  sections: [
    {
      id: DOCS_WAY_SECTIONS.WHAT,
      title: 'How it works',
      blocks: [
        docsServerSinceNote(SITE_SERVER_CLOUDFLARE_VERSION),
        docsText(
          `${CLOUDFLARE_EMAIL_NAME} sends transactional email, such as receipts, sign-in codes and answers, for a domain whose DNS is at Cloudflare. Your server can send and receive through it with an API token of your own Cloudflare account, in place of a key or of the engine. The server asks Cloudflare whether the token is good before it keeps it, sealed, and it never shows the token again.`,
        ),
        docsText(
          'This is for a server of your own, and our cloud offers no choice of service. <selfHosting>Self-hosting</selfHosting> says how to start a server, and <selfHostingChoose>Choose how it sends</selfHostingChoose> sets this way beside the others.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SETUP,
      title: 'Set it up',
      blocks: [
        docsSteps(
          'Have the domain in your Cloudflare account, with Cloudflare as its DNS, and have the Workers Paid plan there. On Workers Free an email reaches only the addresses you verified at Cloudflare, and a large one that arrives can fail, because the Worker runs out of time.',
          '<cloudflareTokens>Make an API token at Cloudflare</cloudflareTokens> with the five permissions below. Start from scratch there, and give it two policies: one for the account, and one for the zones of the domains you want to send from. When those zones are in several accounts, give it the two account permissions in each of them. When they are all in one, an account API token, made there under Manage account, Settings, works as well, and goes on working after the person who made it has left the account. The Global API Key of your account is not a token, and is refused.',
          `Choose ${CLOUDFLARE_EMAIL_NAME} on the setup page or under Settings, Server, enter the token and save.`,
          'Add your domain in the dashboard. Cloudflare writes its DNS records by itself, so there is nothing to copy. The domain is verified once Cloudflare finds them in place, and sending is on.',
          'To receive mail on the domain too, open it and press Turn on receiving.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.TOKEN,
      title: 'The API token',
      blocks: [
        docsTable(
          'The permissions of the token',
          ['Permission', 'Given for', 'What the server does with it'],
          [
            [
              `\`${CLOUDFLARE_EMAIL_PERMISSIONS.ZONE}\``,
              'The zones of your domains',
              'Finds the zone that holds a domain',
            ],
            [
              `\`${CLOUDFLARE_EMAIL_PERMISSIONS.ZONE_SETTINGS}\``,
              'The zones of your domains',
              'Turns receiving on',
            ],
            [
              `\`${CLOUDFLARE_EMAIL_PERMISSIONS.ROUTING_RULES}\``,
              'The zones of your domains',
              'Leads the mail of your addresses to your server',
            ],
            [
              `\`${CLOUDFLARE_EMAIL_PERMISSIONS.SENDING}\``,
              'The account',
              'Sets a domain up for sending, sends, and reads and changes the suppression list',
            ],
            [
              `\`${CLOUDFLARE_EMAIL_PERMISSIONS.WORKERS}\``,
              'The account',
              'Makes the Worker and the queue that report back to your server',
            ],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RECORDS,
      title: 'The DNS records',
      blocks: [
        docsTable(
          'The records Cloudflare writes',
          ['Record', 'What it is for'],
          [
            [
              '`MX` and `TXT` at `cf-bounce`',
              'The return path, where bounces come back, and its SPF record',
            ],
            ['`TXT` at `cf-bounce._domainkey`', 'The signing record (DKIM)'],
            [
              '`TXT` at `_dmarc`',
              'Asks receivers to refuse mail that uses your domain and fails its checks (`p=reject`). It is written only where the domain has no such record yet',
            ],
            [
              '`MX` and `TXT` at the domain itself, and a second signing record',
              'Bring its mail to Cloudflare, which signs what it hands on. They are written when you turn receiving on',
            ],
          ],
        ),
        docsNote(
          'When another service also sends mail from the same domain, and the domain has no DMARC record yet, publish one with `p=none` before you add the domain here. With the record Cloudflare writes, receivers may refuse the mail of that other service. You can also add a subdomain and leave the main domain as it is. For a main domain you have added already, its page says when the record Cloudflare writes is there. Change it to `p=none` at Cloudflare, which keeps your change.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.COST,
      title: 'What it costs',
      blocks: [
        docsText(
          `Cloudflare bills your account, and nothing goes to us. In ${SENDING_PRICES_MONTH} Workers Paid <cloudflarePrices>cost</cloudflarePrices> ${sendingPrice(CLOUDFLARE_EMAIL_PRICES.monthly)} a month with ${homepageCount(CLOUDFLARE_EMAIL_PRICES.included)} emails in it, and ${sendingPrice(CLOUDFLARE_EMAIL_PRICES.perThousand)} for every 1,000 more. Reckon with ten for an email to ten people: the daily limit counts that way, and Cloudflare does not say outright how the bill counts. The Worker and the queue are in the same plan, up to 10 million requests and a million queue operations a month, and cost a little beyond that. The blog has <postCloudflareEmail>the bill at each size, and the catches worth knowing first</postCloudflareEmail>.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.LIMITS,
      title: 'Limits and speed',
      blocks: [
        docsText(
          'The limits are those of your Cloudflare account. A new account starts with a low daily limit that grows as it sends. No page of Cloudflare names a number, but <postCloudflareEmail>one call tells you yours</postCloudflareEmail>, and you can ask for a higher one under Limits, in the settings of the account. One zone takes 30 domains at most, the main one and its subdomains together.',
        ),
        docsText(
          'At a limit of emails, or while your account may not send, the API answers with the reason, so the request can be repeated. A scheduled email and the step of an automation are tried again for about a day. After that the email ends as `failed`, the run fails, and nothing sends them by itself any more.',
        ),
        docsText(
          'The speed is about 200 emails a minute. Cloudflare takes 1,200 API requests in five minutes from one user, its dashboard counted, or from one account API token, and each email is one. Past that it refuses all of them for the next five minutes, so the server stops shortly before and answers with the reason. A scheduled email and the step of an automation already wait from 900 on, which leaves room for mail that cannot.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.MARKETING,
      title: 'Broadcasts and marketing email',
      blocks: [
        docsText(
          'Cloudflare takes transactional email only, so a broadcast is refused with `broadcasts_off`. An automation that respects unsubscribes sends marketing email, and it cannot be published until that setting is off. One that was published before your server sent this way stays on, and its runs fail at their first marketing email, so pause it or switch that setting off. A test of either still goes out. For a newsletter, choose another way to send.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.SUPPRESSIONS,
      title: 'Bounces, complaints and suppressions',
      blocks: [
        docsText(
          'The suppression list is the one of your Cloudflare account, and every workspace of the server shares it. Cloudflare puts an address that bounced or complained on it, for the domain the email came from, and takes some off again after a day or a week. An address you add holds for every domain of the account, and for the sign-in codes and invitations of your server.',
        ),
        docsText(
          'An email leaves without the people on the list, and its page names them. One with nobody left is kept as `failed`, with that reason. Where you had set a domain up for sending at Cloudflare yourself, switch on Drop suppressed recipients there, or one such address stops the whole email. An entry that Cloudflare keeps for itself cannot be taken off here.',
        ),
        docsText(
          'A long list goes faster through the import of Cloudflare. An address you add here takes two of the 1,200 requests Cloudflare allows in five minutes. So a script that adds one after the other gets about 450 done in that time, and scheduled emails, automations and the lists in your dashboard wait meanwhile. The import takes thousands at once: in the dashboard of Cloudflare open Compute, Email Service, Email Sending and Suppressions, press Import and paste the addresses, one on each line and without a header row. Under Defaults, choose Never and Account. The addresses then hold for every workspace of your server, and its lists show them.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.RECEIVING,
      title: 'Receiving mail',
      blocks: [
        docsText(
          'Once you turn receiving on, mail to every address of the main domain of a zone comes to your server, under Received. On a subdomain Cloudflare has no rule for every address, so the server makes one for each <inboxes>inbox</inboxes> there, 200 at most, and mail to any other address of it is refused. Such a rule takes an address of up to 90 characters, so an inbox with a longer one is refused there. The server looks by itself whether mail still comes. When it does not, the page of the domain says why and offers Set up receiving again.',
        ),
        docsText(
          'No mail you receive today is taken away. A domain whose `MX` records lead to another mail service stays as it is, and the page of the domain says so. To move its mail to your server, delete those records at Cloudflare and press Turn on receiving. The old ones can still be answered for a while, so mail may go there a little longer.',
        ),
        docsText(
          'An address with a routing rule of its own keeps it, and cannot be an inbox here until you delete that rule at Cloudflare. A rule for every address stays where it leads somewhere, and then only the addresses of your inboxes come to your server. One that only drops mail, or that is empty and switched off, is taken over. Where Email Routing was off, the server also switches on addresses with a plus, such as `ada+news@example.com`.',
        ),
        docsText(
          'Cloudflare refuses mail that passes neither SPF nor DKIM, mail that fails the DMARC policy of its sender, and mail from an address on a block list. It judges nothing else, so no received email is marked as spam, and its files are not searched for viruses.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.DOMAINS,
      title: 'Who can add a domain',
      blocks: [
        docsText(
          'Cloudflare writes the records without asking for proof that a domain is yours, and the token reaches every zone you gave it. So only you, the owner of the server, can add a domain, and in a workspace you own its admins and API keys can too. Make nobody an admin there whom you would not trust with your domains. A domain belongs to one workspace of the server.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.ACCOUNT,
      title: 'What the server makes in your Cloudflare account',
      blocks: [
        docsText(
          `In your account the server makes one Worker and one queue for all its domains there, both named \`${CLOUDFLARE_RELAY_NAME}\` and ten more characters, and one event subscription for each domain. Through them Cloudflare reports what became of each email and hands over the mail that arrives. Cloudflare allows one subscription for a domain, so while there is one of your own, nothing is reported here until you delete it. The server keeps the Worker and the queue up to date, and takes both away with the last domain you remove.`,
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.REMOVING,
      title: 'Removing a domain',
      blocks: [
        docsText(
          'Removing a domain takes away its routing rules, its subscription and, when the server had turned its sending on, its sending at Cloudflare. Its DMARC record stays, and where receiving was on, so does Email Routing with its `MX` records. From then on Cloudflare refuses the mail that came to your server, so move that mail first.',
        ),
        docsText(
          'For the main domain of a zone: at Cloudflare, under Email Routing, Settings, unlock the `MX` records, add those of the next service beside them, delete those of Cloudflare, and wait five minutes at least, or as long as their TTL says. Then disable Email Routing, but only when no other address of the zone uses it, because that ends it for the whole zone. Cloudflare does not unlock the records of a subdomain, so give the next service another subdomain.',
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.DIFFERENCES,
      title: 'What else is different',
      blocks: [
        docsTable(
          `What is different with ${CLOUDFLARE_EMAIL_NAME}`,
          ['What', 'How it is'],
          [
            [
              'Opens and clicks',
              'Cloudflare counts neither. An email ends as delivered, bounced, complained or failed, and the tracking switches of a domain do nothing. An automation that waits for an open or a click never gets one: its editor says so, and it can still be published',
            ],
            ['Scheduled emails', 'Your server keeps them and hands each one over at its time'],
            [
              'Events your webhooks never get',
              `\`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED}\` and \`${DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED}\`. The others arrive as they do with any way of sending`,
            ],
            [
              'Headers',
              'Cloudflare takes a fixed list of headers, such as `In-Reply-To`, `References` and `List-Unsubscribe`, and every one that starts with `X-`. An email that carries another is refused, and the answer names it. A mail that comes in over SMTP leaves without it instead',
            ],
            [
              'When Cloudflare refuses a check',
              'The server looks at every domain by itself, twice a day while all is well and every few minutes while something is missing. When your token was taken back or lacks a permission, the domain stays as it was, and its page says `The check was refused` with the reason. Once you have put the token right, press Check again, or wait: on the first day the server tries again at least every quarter of an hour',
            ],
            [
              'An answer that never came',
              'Cloudflare takes no key that would make a repeat safe. When the connection breaks after an email was handed over, the server asks whether Cloudflare is there and waits up to 20 seconds for its report of that email. Without one the API answers `send_unsure`, and you decide whether to send it once more. A repeat with the same idempotency key is answered by a report that came meanwhile. A scheduled email and the step of an automation are tried again after ten minutes, three times at most, so somebody can get one of them twice. Then the email ends as `failed`, and its reason says that this is not certain. On a server with no public address no report ever comes, and a scheduled email is taken as sent once Cloudflare answers again',
            ],
            [
              'Another account',
              'A domain belongs to the account that holds its zone. So the token can be replaced at any time by another one that reaches the zones of your domains, and by one of another account only while the server has no domain',
            ],
            [
              'A copy at Cloudflare',
              'For a new sending domain, Cloudflare keeps each sent message for about seven days, to show it in its dashboard. You can switch Email preview off there, in the settings of the domain',
            ],
            [
              'Moving from Resend',
              'An import brings each domain whose zone the token reaches. It arrives verified, and the report names the ones that were left out. <resend>Coming from Resend</resend> says what else is different',
            ],
            [
              'Statistics and DNS connections',
              `The statistics of ${APP_NAME} are not offered. There is no DNS connection to make, since the token already lets Cloudflare write the records`,
            ],
          ],
        ),
      ],
    },
    {
      id: DOCS_WAY_SECTIONS.REACH,
      title: 'What has to be reachable',
      blocks: [
        docsNote(
          'Cloudflare tells your server what became of each email, and hands it the mail that arrives, at the address people open your dashboard at. So that address has to be a public `https` one, as the installers set it up. On a server without one an email is still sent, and nothing is reported or received. A received email arrives there in one piece: a proxy of your own in front has to let 30 MB through, which Caddy does by itself and nginx does once `client_max_body_size` is raised.',
        ),
      ],
    },
  ],
}
