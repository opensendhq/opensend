import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import { DNS_DNSIMPLE } from '@/constants/dns-providers-clouds'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_DNSIMPLE: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS.dnsimple,
  DNS_DNSIMPLE,
  {
    open: [
      'Click the Domain Names tab. With several accounts, choose the right one at the top right first.',
      'Click the domain, then Record editor at the top right of its page.',
      'Click Add record and select TXT or MX.',
      'Fill in the form and click Add Record.',
    ],
    opened: [
      docsText('The `dnsimple` command line adds records too:'),
      docsCode(
        DOCS_BASH,
        `brew install dnsimple/tap/dnsimple
dnsimple auth login
dnsimple records create example.com --type TXT --name key1._domainkey.mail --content "p=MIGfMA0..." --ttl 3600
dnsimple records create example.com --type MX --name mail --content mx.example.net --priority 10 --ttl 3600
dnsimple records list example.com`,
      ),
      docsText(
        'The list shows the ID of each record. With it, `dnsimple records check-distribution example.com 12345` tells you whether all servers of DNSimple have the record.',
      ),
    ],
    typing: [
      'In the form for MX, the mail server goes into Mail Server Host and the number into Priority.',
      'A blank Name is the domain itself. For MX, DNSimple takes an `@` as well.',
      'Quotation marks may stay or go. DNSimple adds them where they are missing and splits a long key by itself. One value can have 1,000 characters.',
    ],
    quirks: [
      docsText(
        'Look for backslashes before you paste a key. Many tools print it the way a zone file writes it, as `v=DKIM1\\; k=rsa\\;`. DNSimple keeps each backslash as part of the text. The record then looks right at a glance, and no receiver can read the key. Take them out, and leave every slash inside the key as it is.',
      ),
      docsText(
        'DNSimple puts your domain behind whatever stands in Name. Services like to show full names, and its own help warns of `pm._domainkey.yourdomain.com.yourdomain.com`. Cut the domain off the end.',
      ),
      docsText(
        'Email forwarding at DNSimple takes over the MX records. Setting up a forward deletes all others at the domain itself and adds the forwarder to your SPF record. So a domain either forwards here or receives mail elsewhere. Records on a subdomain such as `mail.example.com` stay out of it.',
      ),
      docsText(
        'The editor reads SPF. A value that starts with `v=spf1` is checked, bad syntax is refused, and so is a second SPF record at the same name. Open the three-dot menu of the one you have, choose Edit, add the new `include` (<dns>how two become one</dns>) and click Update Record.',
      ),
      docsText(
        'Deleting cannot be undone, and the only way back is to type the record again. The dialog that asks you to confirm takes a note: paste the old content there, and the Activity card of the domain keeps it. Each plan has a number of records per zone. Past it, some plans charge for more and others take no new record until you delete one.',
      ),
    ],
    trouble: [
      {
        sign: 'The SPF record cannot be saved',
        fix: 'The name has one already, or a term in it is misspelled. Edit the first one.',
      },
      {
        sign: 'The DKIM record is there, and the check of your service fails',
        fix: 'Search its content for `\\;`.',
      },
      {
        sign: 'The MX records you made have vanished',
        fix: 'Somebody set up an email forward. Remove it before you add them again.',
      },
      {
        sign: '`ns1.dnsimple-edge.com` answers `REFUSED`',
        fix: 'DNSimple holds no zone for the domain you asked about. Look for a typing mistake or the wrong account.',
      },
    ],
    sources: [
      '<dsEditor>How to use the record editor</dsEditor>: adding, editing, deleting, limits',
      '<dsDkim>Set up DKIM</dsDkim> and <dsTxt>TXT record format</dsTxt>: names, quotes, backslashes',
      '<dsSpf>Set up SPF records</dsSpf>: one record for each name',
      '<dsMx>Set up MX records</dsMx> and <dsQuick>the quick reference for email</dsQuick>',
      '<dsServers>DNSimple name servers</dsServers>',
      '<dsCommand>The DNSimple CLI</dsCommand> and <dsFlags>its flags</dsFlags>',
    ],
    links: {
      dsEditor: DNS_DNSIMPLE.source,
      dsDkim: 'https://support.dnsimple.com/articles/set-up-dkim/',
      dsTxt: 'https://support.dnsimple.com/articles/txt-record-format/',
      dsSpf: 'https://support.dnsimple.com/articles/setting-up-spf/',
      dsMx: 'https://support.dnsimple.com/articles/setting-up-mx-records-for-email-hosting/',
      dsQuick: 'https://support.dnsimple.com/articles/email-dns-records-quick-reference/',
      dsServers: 'https://support.dnsimple.com/articles/dnsimple-nameservers/',
      dsCommand: 'https://developer.dnsimple.com/cli/',
      dsFlags: 'https://github.com/dnsimple/cli/blob/main/internal/cli/zones_records.go',
    },
  },
)
