import { DNS_GANDI } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_GANDI: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.gandi,
  DNS_GANDI,
  {
    open: [
      'Log in, open the section Domain Name and click the domain.',
      'Open the DNS records tab and click Add record.',
      'Choose the Type, keep the TTL of 10800 seconds and fill in the fields.',
      'Read the line under Preview, then click Create.',
    ],
    typing: [
      'Leave Name empty for the domain itself. The Preview then begins with an `@`.',
      'A mail server goes into Hostname, with a dot at the end: `mx.example.net.`. Gandi writes that the record does not work without it.',
      'Type a TXT value of up to 255 characters without quotation marks. Gandi adds them, as the Preview shows.',
      'TXT records on the same name must all have the same TTL.',
      'The DMARC example in the help ends in `pct=100;`. Leave that part out, because <gnPct>RFC 9989</gnPct> no longer has the tag.',
    ],
    quirks: [
      docsText(
        'The DKIM key is the hard part. One string holds 255 characters at Gandi, and a 2048-bit key has about 400. You cut it yourself: two strings, each in quotation marks, with no space between them.',
      ),
      docsCode(DOCS_TEXT, '"v=DKIM1; k=rsa; p=MIIBIjANBgkqh...""...the rest of the key"'),
      docsText(
        'Cut where you like, as long as neither string is longer than 255 characters and nothing gets lost. Receivers put the two strings together again (<gnKey>RFC 6376</gnKey>).',
      ),
      docsText(
        'Create first, check afterwards. When a name does not exist, the servers of Gandi let others remember that for 10800 seconds, three hours. If your sending service looks for its DKIM record too early, its next tries can fail until then, however right the record is by now. So add all records before you press its button.',
      ),
      docsText(
        'A domain registered at Gandi starts with the MX records of Gandi\'s own mail: `spool.mail.gandi.net.` with priority 10 and `fb.mail.gandi.net.` with 50. Delete both when another service receives your mail. Left in place, they can go on getting some of it.',
      ),
      docsText(
        'For a mailbox at Gandi the SPF record is `v=spf1 include:_mailcust.gandi.net ~all`. Send through another service too, and its `include` goes into the same record.',
      ),
      docsText(
        'You can change the value of a record but never its name. With a typo in `_domainkey` you create a new record and delete the old one.',
      ),
    ],
    trouble: [
      {
        sign: 'The MX answer ends in your own domain, as in `mx.example.net.example.com.`',
        fix: 'You left out the final dot, so the name was taken for a part of your zone. Add it and save.',
      },
      {
        sign: 'You cannot edit any record',
        fix: 'The domain does not use LiveDNS, whose servers look like `ns-1-a.gandi.net`. Gandi moves the old `a.dns.gandi.net` and its neighbours to LiveDNS by itself. With servers of another company, the records are there.',
      },
      {
        sign: 'A corrected value does not appear',
        fix: 'The TTL of the old record decides, and a shorter one helps only the next change. A new record is there within minutes.',
      },
      {
        sign: 'The zone was better before your changes',
        fix: 'Restore a snapshot. Take Zone Snapshot makes one before you start.',
      },
    ],
    sources: [
      '<gnAdd>Add a record to my DNS zone</gnAdd> and <gnManage>Managing DNS records</gnManage>',
      '<gnTxt>What is a TXT record</gnTxt>: 255 characters, two strings, one TTL',
      '<gnMx>What are MX records</gnMx> and <gnSpf>SPF record</gnSpf>: what is there by default',
      '<gnRecords>DNS records</gnRecords> and <gnServers>Managing name servers</gnServers>: TTL, names and snapshots',
      '<gnClassic>End of Classic DNS</gnClassic>: the old name servers',
      '<gnForm>Adding MX records to Gandi</gnForm> by Fastmail: a picture of the MX form, which Gandi does not show',
      'The three hours: what the name servers of Gandi answered on 1 January 2027',
    ],
    links: {
      gnAdd: DNS_GANDI.source,
      gnManage:
        'https://helpdesk.gandi.net/hc/en-us/articles/14000800808220-Managing-DNS-records',
      gnTxt: 'https://helpdesk.gandi.net/hc/en-us/articles/14001822812444-What-is-a-TXT-record',
      gnMx: 'https://docs.gandi.net/en/domain_names/faq/record_types/mx_record.html',
      gnSpf: 'https://helpdesk.gandi.net/hc/en-us/articles/14023116166172-SPF-Record',
      gnRecords: 'https://helpdesk.gandi.net/hc/en-us/articles/14001708548380-DNS-records',
      gnServers:
        'https://helpdesk.gandi.net/hc/en-us/articles/14000780351516-Managing-Name-servers-or-Nameservers-or-DNS-and-DNS-records',
      gnClassic: 'https://news.gandi.net/en/2026/08/end-of-classic-dns-migration-to-livedns/',
      gnForm: 'https://www.fastmail.com/help/articles/360058753454/adding-mx-records-to-gandi/',
      gnPct: 'https://www.rfc-editor.org/rfc/rfc9989.html',
      gnKey: 'https://www.rfc-editor.org/rfc/rfc6376.html',
    },
  },
)
