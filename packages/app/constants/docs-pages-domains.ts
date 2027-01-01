import { docsList, docsNote, docsSteps, docsText, docsWalkthrough } from '@/constants/docs'
import { docsAnswer, docsExample } from '@/constants/docs-examples'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_SCENE_MARKS, DOCS_SCENES } from '@/constants/docs-scenes'
import { docsServerHolds, docsServerNext } from '@/constants/docs-server-release'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
} from '@/constants/site-server-versions'
import type { DocsPage } from '@/types/interfaces/docs'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import {
  DOCS_SAMPLE_DOMAINS_CREATE,
  DOCS_SAMPLE_DOMAINS_PUBLISH,
  DOCS_SAMPLE_DOMAINS_UPDATE,
  DOCS_SAMPLE_DOMAINS_VERIFY,
} from '@/constants/docs-samples/domains.generated'

export const DOCS_PAGE_DOMAINS: DocsPage = {
  ...DOCS_HEADS.DOMAINS,
  sections: [
    {
      id: 'dashboard',
      title: 'In the dashboard',
      blocks: [
        docsText('Four steps add a domain without code. Choose a step to see its screen.'),
        docsWalkthrough(
          'Add a domain in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'open',
            title: 'Open Domains',
            text: 'Open Domains in the sidebar, then press Add domain or `N`.',
            scene: DOCS_SCENES.DOMAINS,
            mark: DOCS_SCENE_MARKS.ADD_DOMAIN,
          },
          {
            id: 'name',
            title: 'Name the domain',
            text: 'Type the domain, such as `mail.example.com`, choose a region where the dialog asks for one, and press Enter. A subdomain keeps the reputation of your sending apart from your main domain.',
            scene: DOCS_SCENES.DOMAIN_ADD,
            mark: DOCS_SCENE_MARKS.CREATE_SUBMIT,
          },
          {
            id: 'publish',
            title: 'Publish the records',
            text: 'Open the new domain from the list to see its DNS records. Add each one at your DNS provider with its type, host and value. The copy button beside a value takes all of it.',
            scene: DOCS_SCENES.DOMAIN_PENDING,
            mark: DOCS_SCENE_MARKS.DNS_RECORDS,
          },
          {
            id: 'verify',
            title: 'Verify it',
            text: 'Once the records are published, press Check again. DNS can take a while to spread. When the records for sending are found, the domain is Verified and can send.',
            scene: DOCS_SCENES.DOMAIN_VERIFIED,
            mark: DOCS_SCENE_MARKS.CHECK_DOMAIN,
          },
        ),
      ],
    },
    {
      id: 'add',
      title: 'Add a domain',
      blocks: [
        docsText(
          'Give the name of the domain. A subdomain such as `mail.example.com` keeps the reputation of your sending apart from your main domain. `region` is `us-east-1`, `eu-west-1` or `ap-northeast-1`, and `us-east-1` without it. It is kept on the domain, and `domains.list` can filter by it.',
        ),
        docsExample(DOCS_SAMPLE_DOMAINS_CREATE),
        docsText('The answer holds the records to publish.'),
        docsAnswer(DOCS_SAMPLE_DOMAINS_CREATE),
        docsNote(
          'The record values in this example are placeholders. Publish the values in your own answer.',
        ),
      ],
    },
    {
      id: 'verify',
      title: 'Publish the records and verify',
      blocks: [
        docsSteps(
          'Add each record at your DNS provider, with the type, host and value from the answer. The <dns>DNS guides</dns> show where that is at GoDaddy, Namecheap, Cloudflare and the others.',
          'Ask for the records to be checked. DNS can take a while to spread, so a first check may still find nothing.',
          'When the records for sending are found, the domain is `verified` and can send.',
        ),
        docsText(
          'A host is written under the domain you added, and `@` is that domain itself. For `mail.example.com` the host `_dmarc` stands for `_dmarc.mail.example.com`, so at a DNS provider that manages `example.com`, enter `_dmarc.mail`.',
        ),
        docsExample(DOCS_SAMPLE_DOMAINS_VERIFY),
        docsList(
          '`pending`: the records for sending have not been found yet.',
          '`verified`: the domain can send. That says nothing about mail to it, which has a record of its own.',
          '`failed`: the platform checked the domain and refused it. The newest entry of `events` says why.',
        ),
        docsText(
          'Each record has a `status` too: `verified` once it is found, `pending` until then.',
        ),
        docsText(
          'The domain is also checked again by itself when the platform reports a change, and `events` keeps the history.',
        ),
        docsText(
          'To delete a domain, call `domains.remove`, or choose Delete domain behind the three dots at the top of its page or of its row in Domains. Sending from it stops at once, and the emails it sent stay in the list. An inbox on it stays too, with its threads. It gets no mail and cannot send until the domain is back.',
        ),
      ],
    },
    {
      id: 'receive',
      title: 'Receive mail on it',
      blocks: [
        docsText(
          'The record of the type `MX` with the host `@` brings the mail of the domain here. Once it is found, mail to every address on the domain is kept as <receiving>received email</receiving>, and an address on it can be an <inboxes>inbox</inboxes> for your team.',
        ),
        docsList(
          'A domain that only sends does not need that record. Leave it out, and mail to the domain goes on arriving where it does today.',
          'The record takes the mail of every address on its host. When people already read mail at `example.com`, add a subdomain such as `mail.example.com` here and keep the MX records of `example.com` as they are.',
          'On a server of your own that sends through OpenEmail, a domain you add only sends, so it lists no such record. <openemail>Send through OpenEmail</openemail> says more.',
          `On a server of your own that sends through Cloudflare Email, Cloudflare writes every record by itself, and this one comes when you press Turn on receiving on the page of the domain. <cloudflareEmail>Send through Cloudflare Email</cloudflareEmail> says more.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
          `On a server of your own that sends through Amazon SES, the record is listed in the Regions of AWS that receive mail, and left out for a domain whose mail goes to another service. <amazonSes>Send through Amazon SES</amazonSes> says more.${docsServerNext(SITE_SERVER_AMAZON_SES_VERSION)}`,
        ),
      ],
    },
    {
      id: 'dns-connection',
      title: 'Publish through a DNS connection',
      blocks: [
        docsText(
          'A DNS connection lets the sending platform write the records of a domain into its zone at Cloudflare, so nobody copies them by hand. `domains.connect` answers the page where you sign in to Cloudflare and allow the sending platform. Cloudflare then sends you back to the dashboard, which finishes the connection for the workspace you are signed in to, so open that page as an owner or admin of the workspace: a link opened by anybody else connects nothing, and one left unfinished is dropped after 15 minutes. Where the sending platform cannot finish a connection started here, `domains.connect` answers `dns_connect_unavailable` and `connectable` in the answer of `domains.connections` is `false`.',
        ),
        docsText(
          '`domains.dns` says whether a connection can write the zone of a domain: `resolved` when one can, `ambiguous` when several can and one is named with `connectionId`, `none` when none can, and `unusable` when the one that could has to be allowed again. `domains.publish` then writes the records into the zone and checks the domain again.',
        ),
        docsExample(DOCS_SAMPLE_DOMAINS_PUBLISH),
        docsAnswer(DOCS_SAMPLE_DOMAINS_PUBLISH),
        docsList(
          '`written`: the records it wrote. One with `merged: true` was added to a record that was there, as an SPF include is.',
          '`kept`: how many records were already right and were left as they were.',
          '`conflicts` with `replaceable: true` and the outcome `needs_choice`: a record of another value stands where one of ours goes. Nothing is written until you publish again with `replace: true`, and removing the connection later puts the old record back.',
          '`conflicts` with `replaceable: false`: what the platform could not write, such as a locked record or the MX records of Cloudflare Email Routing. Change those at Cloudflare and publish again.',
          '`failures`: records the DNS provider refused. Publish again, or add them by hand.',
          '`left`: records of an earlier publish that were left in the zone, each with why.',
        ),
        docsText(
          'In the dashboard, a domain whose zone a connection can write has Publish the records above its records, and DNS connections behind the three dots on Domains lists, adds and removes connections. `domains.disconnect` removes one: the records it wrote leave the zone and the records they replaced come back, so a domain that needs them stops verifying.',
        ),
        docsNote(
          `On a server of your own whose workspaces share one key of the sending platform (\`PLATFORM_TENANCY=shared\`), a DNS connection belongs to that key. So only the workspaces you own, as the owner of the server, have DNS connections. In the others, and with the engine, the methods that change DNS answer \`dns_off\`, the ones that read it answer \`connected: false\`, and the records are published by hand. ${docsServerHolds(SITE_SERVER_EVEN_WAYS_VERSION)} An older one has none in any workspace while they share a key.`,
        ),
        docsNote(
          `A server that sends through OpenEmail has no DNS connections, since OpenEmail writes no records. There \`domains.publish\` turns receiving on, and the domain then lists the \`MX\` record for you to publish. ${docsServerHolds(SITE_SERVER_EVEN_WAYS_VERSION)} With an older one, receiving is turned on at OpenEmail.`,
        ),
        docsNote(
          `A server that sends through Cloudflare Email needs no connection, since its API token already lets Cloudflare write the records. There \`domains.dns\` answers \`connected: true\` with the zone of the domain, \`domains.publish\` turns receiving on, and the methods that make, finish and remove a connection answer \`dns_off\`.${docsServerNext(SITE_SERVER_CLOUDFLARE_VERSION)}`,
        ),
        docsNote(
          `A server that sends through Amazon SES has no DNS connections either. Where the DNS of a domain is at GoDaddy or Cloudflare, \`domains.dns\` answers \`setupUrl\`, a page there on which you approve the records for sending instead of copying them. The page of the domain links to it. It is \`null\` everywhere else, and once the records are found.${docsServerNext(SITE_SERVER_AMAZON_SES_VERSION)}`,
        ),
      ],
    },
    {
      id: 'tracking',
      title: 'Open and click tracking',
      blocks: [
        docsText(
          'Tracking is set per domain for emails and automations, and a new domain has open tracking on and click tracking off. With `openTracking` on, opens are counted and the event `email.opened` is sent. With `clickTracking` on, links are counted and `email.clicked` is sent. An email somebody opens twice sends the event twice and counts as opened once in the metrics, and a click counts the same way. A broadcast has the same two switches of its own, both on unless you switch them off.',
        ),
        docsExample(DOCS_SAMPLE_DOMAINS_UPDATE),
        docsWalkthrough(
          'Turn tracking on in the dashboard',
          FEATURE_TONES.BLUE,
          {
            id: 'opens',
            title: 'Count opens',
            text: 'Open the domain and its Settings tab. Open tracking adds a one pixel image to every HTML message.',
            scene: DOCS_SCENES.DOMAIN_TRACKING,
            mark: DOCS_SCENE_MARKS.OPEN_TRACKING,
          },
          {
            id: 'clicks',
            title: 'Count clicks',
            text: 'Click tracking rewrites links, so a click is counted before it lands.',
            scene: DOCS_SCENES.DOMAIN_TRACKING,
            mark: DOCS_SCENE_MARKS.CLICK_TRACKING,
          },
        ),
        docsNote(
          `On a server of your own that sends through <openemail>OpenEmail</openemail> or <cloudflareEmail>Cloudflare Email</cloudflareEmail>, the server counts both itself, which needs a public \`https\` address. An email to several people leaves as one copy there, so an open or a click belongs to the email, and not to one of them. ${docsServerHolds(SITE_SERVER_EVEN_WAYS_VERSION)} An older one counts neither with these two.`,
        ),
      ],
    },
    {
      id: 'limits',
      title: 'Limits and errors',
      blocks: [
        docsList(
          'A plan may hold a set number of domains. One more is refused with `domain_limit`. <limits>Limits</limits> has the numbers.',
          '`domain_invalid`: the name is not a domain, for example one with a protocol or a path.',
          '`domain_taken`: the workspace already has that domain.',
          '`domain_refused`: the platform would not take the domain, for example because another account holds it.',
          '`domain_no_provider`: sending is not connected on this server, so there are no records to check.',
          '`dns_off`: this server has no DNS connections. Publish the records by hand, unless the message says that the sending service writes them.',
          '`dns_no_zone`: no DNS connection can write the zone of the domain.',
          '`dns_zone_choice`: more than one connection can write it. Name one in `connectionId`.',
          '`dns_refused`: Cloudflare or the sending platform refused. The message says why.',
          '`dns_connect_unavailable`: this server cannot finish a connection started here. Add the records by hand.',
        ),
      ],
    },
  ],
}
