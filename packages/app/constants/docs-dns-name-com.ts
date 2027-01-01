import { DNS_NAME_COM } from '@/constants/dns-providers-registrars'
import { docsTable, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_NAME_COM: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS['name-com'],
  DNS_NAME_COM,
  {
    open: [
      'Log in, click MY DOMAINS at the top right and choose the domain.',
      'In the section Domain Actions, at the lower left, click Manage DNS Records.',
      'Choose the Type and fill in Host and Answer.',
      'Leave the TTL at 300 and click Add Record.',
    ],
    typing: [
      'Do not type an `@`. The help says "we do not use the @-sign (@ is a substitute for blank)", so leave Host empty where your service prints one.',
      'Answer takes the value of every type, a DKIM key as well as a mail server.',
      'For MX, Priority is filled in with 10.',
      'A TTL of 300 seconds is the preset and also the shortest allowed, so you can correct a value and see it five minutes later.',
    ],
    quirks: [
      docsText(
        'MX is the record that stops people here. Some mail services hand out two servers with the same priority, as Spacemail does with 0 and 0. name.com wants them to differ: several MX records cannot all have the same number. Leave the first as it is and raise the second:',
      ),
      docsTable(
        'Two mail servers at name.com',
        ['Host', 'Answer', 'Priority'],
        [
          ['leave it empty', '`mx1.example.net`', '`10`'],
          ['leave it empty', '`mx2.example.net`', '`20`'],
        ],
      ),
      docsText(
        'You lose nothing by that. Mail goes to the lower number first and to the other one when the first does not answer.',
      ),
      docsText(
        'Email Forwarding, in the same section Domain Actions, writes MX records too. They lead the mail of the domain through a server of name.com. Next to the MX records of another service, your mail can go to either. Use one of the two for the domain, and a subdomain such as `mail.example.com` for the other.',
      ),
      docsText(
        'Mailboxes in a hosting plan of name.com have a DNS template for MX, and their DKIM record has the Host `default._domainkey`. The key of your sending service has a name of its own, so both can stay. SPF is the record they share: put the `include` of your service into the one that is there.',
      ),
      docsText(
        'Records can be managed only while the domain uses the default name servers. To go back to them, click Manage Nameservers under Domain Actions, then Default Nameservers and Save Changes. That change takes up to 24 hours.',
      ),
    ],
    trouble: [
      {
        sign: 'The second MX record is refused',
        fix: 'It has the same priority as the first. Give it a higher number.',
      },
      {
        sign: 'You add records, and nothing happens',
        fix: 'The domain uses name servers of another company. Your records are read there, not at name.com.',
      },
      {
        sign: '`dig` finds the record, and your service does not',
        fix: 'It asked before the record was there. The servers of name.com let others remember a missing name for an hour. Try again after that. The help allows 24 hours.',
      },
      {
        sign: 'A mailbox gets only some of its mail',
        fix: 'Look for MX records of Email Forwarding and delete the forwarding you do not use.',
      },
    ],
    sources: [
      '<nmTxt>Adding a TXT record</nmTxt> and <nmSpf>Adding an SPF record</nmSpf>: the clicks and fields',
      '<nmMx>Setting up email with MX records</nmMx>: the `@` and the priorities, and <nmSpacemail>the records of Spacemail</nmSpacemail> for the example with 0 and 0',
      '<nmForward>Adding email forwarding</nmForward> and <nmHosted>DKIM and SPF for hosting email</nmHosted>',
      '<nmServers>Using the default nameservers</nmServers> and <nmApi>Create Record</nmApi> in the API: the shortest TTL',
      'The hour for a missing name: what the name servers of name.com answered on 1 January 2027',
    ],
    links: {
      nmTxt: DNS_NAME_COM.source,
      nmSpf: 'https://www.name.com/support/articles/205934397-adding-an-spf-record',
      nmMx: 'https://www.name.com/support/articles/205188498-setting-up-email-with-mx-records',
      nmSpacemail:
        'https://www.spaceship.com/knowledgebase/spacemail-dns-records-third-party-domain/',
      nmForward:
        'https://www.name.com/support/articles/205935517-adding-email-forwarding-to-a-non-name-com-email-account',
      nmHosted:
        'https://www.name.com/support/articles/115014260148-adding-dkim-and-spf-records-for-hosting-email',
      nmServers:
        'https://www.name.com/support/articles/205188648-using-name-com-s-default-nameservers',
      nmApi: 'https://docs.name.com/api/v1/reference/dns/create-record',
    },
  },
)
