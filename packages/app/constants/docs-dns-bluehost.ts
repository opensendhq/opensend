import { DNS_BLUEHOST } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_BLUEHOST: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.bluehost,
  DNS_BLUEHOST,
  {
    open: [
      'Log in to the Bluehost Portal, click Domains on the left and then the domain.',
      'Click the DNS tab. It leads to Manage Advanced DNS Records.',
      'Click + Add Record and choose a single record, or multiple records to enter several.',
      'Choose the Type, fill in the window Add Advanced DNS Record and click Add.',
    ],
    typing: [
      'Under Refers to, `@` is the domain itself. For every other name choose Other Host and enter the name, such as `_dmarc`.',
      'The value goes into TXT Value. For MX the form has Refers to, Mail server and Priority. An older help page calls the first two Host Record and Points to.',
      'The help uses a TTL of 4 Hours for its own SPF record.',
    ],
    quirks: [
      docsText(
        'It is easy to end up with two SPF records here, because Bluehost writes one into the zone of every domain by itself:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 a mx include:websitewelcome.com ~all'),
      docsText(
        'One help page tells you to delete it before you add another, a newer one to edit it. Edit it. Your website may send mail through the servers it names, and two SPF records can make both fail. This one covers all:',
      ),
      docsCode(
        DOCS_TEXT,
        'v=spf1 a mx include:websitewelcome.com include:spf.example.net ~all',
      ),
      docsText(
        'There are two editors, and the help describes both. The DNS tab of the portal is the one above. The other is the Zone Editor, under Hosting, My Plans, cPanel, where the fields have other names. We have a page on it: <cpanelDns>DNS records in cPanel</cpanelDns>.',
      ),
      docsText(
        'MX has a second half in cPanel. The default MX record of a domain is the domain itself, so Bluehost takes its mail. When another company receives it, change the record, then go to Hosting, My Plans, cPanel Email, Email Routing and choose Remote Mail Exchanger. On Local, the server keeps mail from your own website for itself, and it never reaches the new mailbox.',
      ),
    ],
    trouble: [
      {
        sign: 'There is no field for `key1._domainkey.mail`',
        fix: 'Refers to still says `@`. Choose Other Host.',
      },
      {
        sign: 'SPF fails, and your new record is right',
        fix: 'Look for another TXT record on `@`, the one that names `websitewelcome.com`.',
      },
      {
        sign: 'The form on your website sends, and you get nothing',
        fix: 'Email Routing in cPanel is on Local. If it says Remote already, Bluehost advises to change it and change it back.',
      },
      {
        sign: 'The record is in the DNS tab and nowhere else',
        fix: 'Open the Nameservers tab. Records count here only with `NS1.BLUEHOST.COM` and `NS2.BLUEHOST.COM`.',
      },
      {
        sign: 'You saved the record a few minutes ago',
        fix: 'Bluehost speaks of a few minutes, and of up to 8 hours. New name servers take 24 to 48 hours.',
      },
    ],
    sources: [
      '<bhTab>Guide to the DNS tab</bhTab>: the clicks in the portal',
      '<bhGoogle>Google Workspace setup guide</bhGoogle>: Refers to, Other Host, one SPF record',
      '<bhSpf>How to set up SPF records</bhSpf>: the default record',
      '<bhMx>How to edit MX records</bhMx> and <bhMail>MX and TXT records for Professional Email</bhMail>: mail routing and the fields',
      '<bhPanel>How to manage DNS records in cPanel</bhPanel> and <bhServers>the Nameservers tab</bhServers>',
    ],
    links: {
      bhTab: DNS_BLUEHOST.source,
      bhGoogle: 'https://www.bluehost.com/help/article/googleworkspace-setup-guide',
      bhSpf: 'https://www.bluehost.com/help/article/dns-spf',
      bhMx: 'https://www.bluehost.com/help/article/dns-management-how-to-modify-mx-records',
      bhMail:
        'https://www.bluehost.com/help/article/set-up-bluehost-professional-email-mx-and-txt-records',
      bhPanel:
        'https://www.bluehost.com/help/article/dns-management-add-edit-or-delete-dns-entries',
      bhServers: 'https://www.bluehost.com/help/article/dm-domains-tab-nameservers',
    },
  },
)
