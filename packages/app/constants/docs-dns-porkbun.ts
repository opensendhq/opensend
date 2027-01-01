import { DNS_PORKBUN } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_PORKBUN: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.porkbun,
  DNS_PORKBUN,
  {
    open: [
      'Log in. You arrive at Domain Management.',
      'Click DNS under the domain name, then Add Record.',
      'Choose the Type, such as "TXT - Text Record", and fill in Host and Answer / Value.',
      'Click Add, then Back to see the record in the list.',
    ],
    typing: [
      'Host stays blank for the domain itself. Where your service shows an `@`, it means this blank field.',
      'Your domain is printed behind the Host field, so type only what comes before it.',
      'TTL is set to 600 and can stay there. Notes are private and change nothing.',
      'The field Priority appears once the Type is MX.',
    ],
    quirks: [
      docsText(
        'A newly registered domain is parked. Its default records lead to `pixie.porkbun.com`, and one of them has the Host `*`, which answers for every name that does not exist. So `key1._domainkey.mail.example.com` has an answer before you add anything, and in `dig` it looks as if somebody had typed a wrong record.',
      ),
      docsText(
        'Add your records all the same. A name that exists is never answered by the `*` (<pbWild>RFC 4592</pbWild>). Once the domain has a website of its own, delete every record with the value `pixie.porkbun.com`.',
      ),
      docsText(
        'Email forwarding at Porkbun lives in records of the domain itself: MX to `fwd1.porkbun.com` and `fwd2.porkbun.com`, and an SPF record. Point MX to another service and the forwarding stops. If you only send through your service, leave those MX records alone and change the SPF record to this:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:_spf.porkbun.com include:spf.example.net ~all'),
      docsText(
        'Keep away from Fix DNS, a button at the foot of the page Email Hosting and Forwarding, once another service receives your mail. It sets the domain up with Porkbun\'s MX and SPF records again.',
      ),
      docsText(
        'An NS record in this list does not move the domain. Name servers are changed under Details, and your records count while they are `curitiba`, `fortaleza`, `maceio` and `salvador`, all four under `ns.porkbun.com`.',
      ),
    ],
    trouble: [
      {
        sign: '`dig` answers with a host at `porkbun.com`',
        fix: 'That is the `*`. The name you asked for does not exist yet, or Host has a typo.',
      },
      {
        sign: '"A CNAME or ALIAS record with that host already exists"',
        fix: 'That Host has a CNAME. If its value is `pixie.porkbun.com`, it belongs to the parking page: delete it and add yours. If it leads to a website of yours, send from another subdomain.',
      },
      {
        sign: 'SPF breaks after you add your service',
        fix: 'The record of email forwarding is still there beside yours. Keep one line with both.',
      },
      {
        sign: 'An edit ends in an error',
        fix: 'Delete the record and add it again. That is Porkbun\'s own advice.',
      },
    ],
    sources: [
      '<pbAdd>How to add DNS records</pbAdd> and <pbEdit>How to edit DNS records</pbEdit>',
      '<pbExists>A CNAME or ALIAS record with that host already exists</pbExists>: the parking records',
      '<pbForward>Email forwarding</pbForward>, <pbPark>its default records</pbPark> and <pbFix>Fix DNS</pbFix>',
      '<pbElsewhere>Porkbun email with DNS elsewhere</pbElsewhere>: one SPF record',
      '<pbServers>How to switch to Porkbun\'s nameservers</pbServers>',
    ],
    links: {
      pbAdd: DNS_PORKBUN.source,
      pbEdit: 'https://kb.porkbun.com/article/68-how-to-edit-dns-records',
      pbExists:
        'https://kb.porkbun.com/article/239-cname-alias-record-with-that-host-already-exists-error',
      pbForward: 'https://kb.porkbun.com/article/10-how-to-set-up-email-forwarding-service',
      pbPark: 'https://kb.porkbun.com/article/183-how-to-reset-dns-and-park-your-domain',
      pbFix: 'https://kb.porkbun.com/article/222-how-to-fix-your-porkbun-mx-records',
      pbElsewhere:
        'https://kb.porkbun.com/article/47-how-to-use-porkbun-email-when-your-dns-is-hosted-elsewhere',
      pbServers: 'https://kb.porkbun.com/article/63-how-to-switch-to-porkbuns-nameservers',
      pbWild: 'https://www.rfc-editor.org/rfc/rfc4592.html',
    },
  },
)
