import {
  DOCS_JSON,
  docsCode,
  docsNote,
  docsSteps,
  docsTable,
  docsText,
} from '@/constants/docs'
import { DOCS_HOSTING_AMAZON_SES_SECTION } from '@/constants/docs-hosting'
import { docsServerSinceNote } from '@/constants/docs-server-release'
import { SITE_SERVER_AMAZON_SES_VERSION } from '@/constants/site-server-versions'
import type { DocsSection } from '@/types/interfaces/docs'
import {
  AMAZON_SES_NAME,
  AMAZON_SES_POLICY_TEXT,
  AMAZON_SES_REGIONS,
  AMAZON_SES_STEM,
} from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'

export const DOCS_HOSTING_AMAZON_SES: DocsSection = {
  id: DOCS_HOSTING_AMAZON_SES_SECTION,
  title: `Sending through ${AMAZON_SES_NAME}`,
  blocks: [
    docsServerSinceNote(SITE_SERVER_AMAZON_SES_VERSION),
    docsText(
      `${AMAZON_SES_NAME} is the email service of Amazon Web Services. Your server can send and receive through it with an access key of your own AWS account, broadcasts included, in place of another service or of the engine. The server asks Amazon whether the access key works before it keeps it, sealed, and it never shows the key again.`,
    ),
    docsSteps(
      'In the SES console, choose the Region you want to send from. A new account sends 200 emails a day there, and only to addresses and domains you verified, until Amazon gives it production access.',
      '<amazonUsers>Make a user in AWS IAM</amazonUsers> with the policy below, and an access key for that user. The ID of such a key starts with `AKIA`. One that starts with `ASIA` is temporary, and is refused.',
      `Choose ${AMAZON_SES_NAME} on the setup page or under Settings, Server, choose the same Region, enter both parts of the access key and save.`,
      'Add your domain in the dashboard and publish the records it shows. Where its DNS is at GoDaddy or Cloudflare, the page of the domain also links to a page there on which you approve the records for sending at once.',
      'Check the domain, or wait: the server looks again by itself. It is verified once Amazon finds the signing records, and sending is on.',
      '<amazonProduction>Ask for production access</amazonProduction> once the domain is verified, which Amazon says gets you an answer sooner. The first one comes within 96 hours. Choose Marketing there when most of what you send are broadcasts.',
    ),
    {
      ...docsCode(DOCS_JSON, AMAZON_SES_POLICY_TEXT, 'The policy of the user in IAM'),
      fold: true,
    },
    docsText(
      `The first part lets the key use ${AMAZON_SES_NAME}. The second lets it make and use what reports back to your server, and reaches no topic, queue or bucket whose name does not start with \`${AMAZON_SES_STEM}\`.`,
    ),
    docsTable(
      `The records with ${AMAZON_SES_NAME}`,
      ['Record', 'What it is for'],
      [
        [
          'Three `CNAME` records under `_domainkey`',
          'The signing records (DKIM). They prove to Amazon that the domain is yours, and the domain is verified by them alone. A subdomain needs its own, also under a domain that is verified already. Where the DNS is at Cloudflare, add them with the proxy off, as DNS only, or Amazon cannot read them',
        ],
        [
          '`MX` and `TXT` at `ses-bounce`',
          'The return path, where bounces come back, and its SPF record. Without them mail still leaves, with a return path of Amazon',
        ],
        [
          '`TXT` at `_dmarc`',
          'Tells receivers what to do with mail that fails its checks. A record you have already counts, and it is not listed for a subdomain whose main domain has one',
        ],
        [
          '`MX` at the domain itself',
          'Brings the mail of the domain to Amazon, and from there to your server. Leave it out when the domain only sends',
        ],
      ],
    ),
    docsText(
      `In your account the server makes one SNS topic, one SQS queue and one configuration set, and in a Region that receives mail an S3 bucket and a rule for each domain. Each workspace gets a tenant there, which keeps its suppression list and its reputation apart from the others. The names start with \`${AMAZON_SES_STEM}\` and come from the \`AUTH_SECRET\` of the server, so two servers can share one account. Where no set of receipt rules is active there, the server makes one and switches it on. A domain you had at Amazon without a return path of its own gets \`ses-bounce\`, and keeps it when you remove it here.`,
    ),
    docsText(
      `Removing a domain takes away its rule and the identity the server made for it. From then on Amazon refuses mail for the domain, so point its \`MX\` record to the next mail service first. Closing a workspace takes away its tenant, and the last one takes the rest. When you change to another way of sending in the dashboard, or to another account or Region, all of it goes too, each tenant with the suppression list in it, so export the lists first. A change in the settings file of the server leaves everything in your account, for you to delete there.`,
    ),
    docsText(
      'A domain has to prove itself with its signing records, so an owner or admin of any workspace can add one. A domain your AWS account holds already, and any name under it, can be added only by you, the owner of the server, and in a workspace you own by its admins and API keys. Make nobody an admin there whom you would not trust with your domains. A domain belongs to one workspace of the server, the one that added it first. With open sign-ups, add the domains of your company here before anybody else can.',
    ),
    docsTable(
      `What is different with ${AMAZON_SES_NAME}`,
      ['What', 'How it is'],
      [
        [
          'Regions',
          `The server offers ${AMAZON_SES_REGIONS.length} Regions. The list you choose from marks the ones where Amazon receives no mail, and the ${AMAZON_SES_REGIONS.filter(({ isOffAtFirst }) => isOffAtFirst).length} that are off in an AWS account until you enable them there, such as Milan, Zurich and Cape Town. Until then Amazon does not know your access key in them. AWS GovCloud is not offered, and neither are Bahrain and the United Arab Emirates, which AWS has reported as disrupted since March 2026: it asks its customers there to move to another Region`,
        ],
        [
          'Limits',
          'The daily quota and the rate are those Amazon gives your account in that Region. The server sends no faster than the rate. A broadcast leaves at about half of it, some 25,000 emails an hour at 14 a second, and leaves five percent of the day to other mail',
        ],
        [
          'When Amazon takes nothing',
          'At a limit, while your account may not send, or while Amazon no longer holds the domain as verified, the API answers with the reason, so the request can be repeated. A scheduled email and the step of an automation are tried again for about a day. After that the email ends as `failed`, the run fails, and nothing sends them by itself any more. A broadcast waits as long as the limit lasts, but only a day for a domain that is no longer verified. An automation that sends from such a domain pauses itself, until somebody resumes it',
        ],
        [
          'When Amazon refuses a check',
          'The server looks at every domain by itself, twice a day while all is well and every few minutes while something is missing. When the access key lacks a right, the domain stays as it was, and its page says `The check was refused` with the action to add to the policy. Once it is there, press Check again, or wait: on the first day the server tries again at least every quarter of an hour',
        ],
        [
          'Adding a domain',
          'Amazon takes one request a second for everything but sending, and a first domain needs about fifteen of them. So the server waits its turn, and the button can keep turning for up to twenty seconds. Sending goes on meanwhile',
        ],
        [
          'Cost',
          'Amazon bills your AWS account. In December 2026 it charged $0.16 for every 1,000 emails on Essentials, the plan a new account starts on, and $0.005 more for the tenant they leave through, which each workspace has for $0.005 a month. An email to ten people counts as ten, on the bill and in the daily quota. A gigabyte of attachments was $0.12. Mail that arrives was $0.10 for every 1,000 emails, and $0.09 for every 1,000 pieces of 256 KB. S3, SNS and, past its free requests, SQS are billed by themselves, and are small next to it',
        ],
        [
          'The sandbox',
          'It holds in each Region by itself. An email to an address you did not verify is refused, and the answer says so. A broadcast reaches the addresses you verified and waits for the others until Amazon gives you production access. The refusal holds for the mail your server sends for itself too, so ask for production access before you invite people. An address can be put on the suppression list by hand only after it, and an import leaves that list behind until then',
        ],
        [
          'The standing of your account',
          'When too many emails bounce or draw complaints, Amazon reviews the account and can pause its sending, or that of one workspace alone. The pages of its domains then say so, and what can wait waits. In the SES console a paused workspace is under Tenants, where its name ends with the ID you find under Settings, General. It is resumed there, unless Amazon set the pause itself: then answer the case it opened for you in the AWS Support Center',
        ],
        [
          'Opens and clicks',
          'Counted, with links that lead through an address of Amazon. A new domain starts with opens on and clicks off, and a broadcast has two switches of its own, both on. What Amazon takes for a program and not a person is left out. For an email with several recipients Amazon does not say which of them opened it',
        ],
        [
          'Mail that arrives',
          `Amazon receives mail in ${AMAZON_SES_REGIONS.filter(({ receives }) => receives).length} of those Regions. In the others a domain only sends, so no inbox can be made. Once the MX record is published, mail to every address of the domain comes to your server, under Received. Each domain takes one of the 200 rules an account may have there. Amazon puts the mail in the bucket, and the server deletes it there once it has it. What the server could not fetch is deleted by Amazon after 15 days`,
        ],
        [
          'Mail that goes elsewhere today',
          'Nothing changes. For a domain whose MX records lead to another mail service, the record for receiving is left out and the page says why. To move its mail to your server, wait until the domain is verified, because Amazon takes in no mail for it before. Then replace those records with the one the page names and press Check again. Rules your account already receives mail with stay as they are, and the one of the server goes in front of them',
        ],
        [
          'Spam and viruses',
          'Amazon judges each email that arrives. What it takes for spam lands in the spam folder of an <inboxes>inbox</inboxes>, and of an email with a virus no file is kept',
        ],
        ['Scheduled emails', 'Your server keeps them and hands each one over at its time'],
        [
          'Headers and files',
          'Amazon takes 15 headers of your own on an email, each of at most 996 characters with its name. It writes some itself, such as `Message-ID`, `Date` and `Return-Path`: an email that carries one is refused, and the answer names it. A mail that comes in over SMTP leaves without what Amazon does not take instead. An email with a file that could be a program is refused too, such as one whose name ends with `.exe`, `.bat`, `.js` or `.msi`: <amazonFiles>Amazon lists them all</amazonFiles>. A name without an ending gets one here, because Amazon wants one',
        ],
        [
          'Suppressions',
          'Each workspace has a list of its own at Amazon. An address that bounced for good or complained is put on it by itself. One that complained cannot be taken off here. Amazon takes an email to somebody on the list, and says a moment later that it left them out. The email is then `failed` and its page names them, and anybody else it was for got it. It counts all the same, in the daily quota at Amazon and in the numbers of the month here. The sign-in codes and invitations of your server belong to no workspace and go by the list of your AWS account, which is under Suppression list in the SES console. When a code never arrives, look for the address there',
        ],
        [
          'A long suppression list',
          'Amazon takes one address a second, and it has no way to hand over a whole list for one workspace. So an import from Resend brings about 20 addresses a minute, and 40 while its page is open: 1,500 take a little over an hour, or half of that. An import stops after a day, which is some 28,000 addresses. Run it again, and it goes on with the rest. A script that adds one address after the other gets 25 to 45 done in a minute',
        ],
        [
          'Moving from Resend',
          'An import brings the domains with new records to publish. One your AWS account holds already comes over only into a workspace you own. While the account is in the sandbox the suppression list stays behind, and the import says so before it starts. <resend>Coming from Resend</resend> says what else is different',
        ],
        [
          'An answer that never came',
          'Amazon takes no key that would make a repeat safe. When the connection breaks after an email was handed over, the server asks whether Amazon is there and waits up to 20 seconds for its report of that email. Without one the API answers `send_unsure`. Repeat the request with the same idempotency key: a report that came meanwhile answers it, and no second email leaves. Without a key, or when the report comes later still, the email may be sent twice. A scheduled email, a broadcast and the step of an automation are tried again after ten minutes, three times at most, so somebody can get one of them twice. Then the email ends as `failed`, and its reason says that this is not certain',
        ],
        [
          'Another account or Region',
          'A domain belongs to the account and the Region that took it. So the access key can be replaced by another one of the same account at any time, and by one of another account, or for another Region, only while the server has no domain. The `region` of a domain in the API is a label of its own and does not say where Amazon sends from: `server.inspect` does, as `amazonSesRegion`',
        ],
        [
          'Statistics and DNS connections',
          `The statistics of ${APP_NAME} and the writing of DNS records for you are not offered`,
        ],
      ],
    ),
    docsNote(
      'Amazon never has to reach your server: the server asks for what became of each email, and for the mail that arrived, itself. So this way also works where the address of your dashboard is not public. Your readers still have to reach it for the unsubscribe links and the pictures in your emails.',
    ),
    docsText(
      'The server itself has to reach Amazon and `dns.google`, where it looks for the records of your domains. Behind a firewall that keeps it from `dns.google`, email still goes out and comes in, but the server cannot see which records are published. The page of a domain then goes on calling its records for receiving and for DMARC pending, and says why.',
    ),
  ],
}
