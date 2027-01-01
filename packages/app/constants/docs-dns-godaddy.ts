import { DNS_GODADDY } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_GODADDY: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.godaddy,
  DNS_GODADDY,
  {
    open: [
      'Sign in to your GoDaddy Domain Portfolio and select the domain.',
      'Select DNS, then Add New Record.',
      'Choose TXT or MX from the Type menu and fill in the row.',
      'Select Add More Records for the next one. Save All Records then saves them in one go.',
      'If the domain has Domain Protection, enter the code GoDaddy sends you.',
    ],
    typing: [
      'Name is what stands before your domain. GoDaddy refuses a period at its start or end, and two in a row.',
      'A TXT value can have 1,024 characters, so a 2048-bit DKIM key with its 400 or so goes in whole. For an SPF record the help names 512.',
      'TTL is preset to 1 hour. While you are still correcting values, choose Custom and enter 600 seconds, the lowest GoDaddy takes.',
    ],
    quirks: [
      docsText(
        'Your domain may already have a DMARC record that you never added. GoDaddy gives one to every domain bought there or moved there since April 2025, and older domains are to get it too. You find it under `_dmarc`:',
      ),
      docsCode(
        DOCS_TEXT,
        'v=DMARC1; p=quarantine; adkim=r; aspf=r; rua=mailto:dmarc_rua@onsecureserver.net;',
      ),
      docsText(
        '`p=quarantine` asks receivers to treat mail as spam when neither DKIM nor SPF passes for your domain. That is all mail of a new service until its records are right. Edit this record and do not add another. Write `p=none` while you set things up, and put an address of yours behind `rua=mailto:`, or the reports go to GoDaddy.',
      ),
      docsText(
        'Mailboxes from GoDaddy bring records too. The MX records are added for you, and for Professional Email and Microsoft 365 from GoDaddy the help gives the SPF `v=spf1 include:secureserver.net -all`. If you keep such a mailbox, your sending service joins that line:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:secureserver.net include:spf.example.net -all'),
      docsText(
        'All of this works only while the domain uses GoDaddy\'s own name servers. The Nameservers tab shows them, and they usually end in `domaincontrol.com`. If others are listed, the records are at that company. A domain that comes back to GoDaddy later starts with a new zone, so copy the old records first.',
      ),
    ],
    trouble: [
      {
        sign: 'Your service says delivered, and people find the mail in spam',
        fix: 'Look at `_dmarc` before anything else. With the record above in place, DKIM or SPF does not pass yet.',
      },
      {
        sign: '`dig` prints nothing, although the record is in your list',
        fix: 'GoDaddy assigns the name servers of each domain, and `ns01` may not be one of yours. Put one from your Nameservers tab behind the `@`.',
      },
      {
        sign: 'GoDaddy wants a code before it saves',
        fix: 'It comes by SMS or from your authenticator app. If 2-step verification is younger than 24 hours or off, look in the mailbox of your GoDaddy account.',
      },
      {
        sign: 'An hour has passed, and your service still sees nothing',
        fix: 'Click the world icon in the Propagation column to see where the record has arrived. GoDaddy says most are out within an hour and some take 48. <dns>What the time depends on</dns>.',
      },
    ],
    sources: [
      '<gdTxt>Add a TXT record</gdTxt>, <gdMx>Add an MX record</gdMx> and <gdSpf>Add an SPF record</gdSpf>: the form, its limits and the code',
      '<gdDmarc>What is DKIM, DMARC and SPF?</gdDmarc> and <gdDefault>GoDaddy on its default DMARC record</gdDefault>',
      '<gdServers>Change my domain nameservers</gdServers> and <gdCheck>How to check DNS</gdCheck>: the name servers and the shortest TTL',
    ],
    links: {
      gdTxt: DNS_GODADDY.source,
      gdMx: 'https://www.godaddy.com/help/add-an-mx-record-19234',
      gdSpf: 'https://www.godaddy.com/help/add-an-spf-record-19218',
      gdDmarc: 'https://www.godaddy.com/help/what-is-dkim-dmarc-and-spf-24605',
      gdDefault:
        'https://www.godaddy.com/resources/skills/enhancing-domain-security-dmarc-implementation',
      gdServers: 'https://www.godaddy.com/help/change-my-domain-nameservers-664',
      gdCheck:
        'https://www.godaddy.com/resources/skills/how-to-check-dns-and-diagnose-common-issues',
    },
  },
)
