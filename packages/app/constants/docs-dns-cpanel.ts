import { DNS_CPANEL } from '@/constants/dns-providers-registrars'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage, DocsTextBlock } from '@/types/interfaces/docs'

export const DOCS_DNS_CPANEL_GUIDE: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.cpanel,
  DNS_CPANEL,
  {
    open: [
      'Log in to cPanel at your web host and open Zone Editor in the section Domains.',
      'Click Manage next to the domain.',
      'Click the arrow beside Add Record and choose TXT or MX.',
      'Fill in the row and click Save Record. Save All Records takes several rows together.',
    ],
    typing: [
      'cPanel completes a short name. Type `_dmarc`, and it makes `_dmarc.example.com.` of it.',
      'If you type a full name, end it with a dot, as in `example.com.` for the domain itself.',
      'Record takes the TXT value. For MX the two fields are Priority and Destination.',
      'DMARC is a type of its own with a form. With a finished value from your service choose TXT. The Percentage in that form is the tag `pct`, which <cpPct>RFC 9989</cpPct> dropped.',
    ],
    quirks: [
      docsText(
        'The zone in cPanel can be a copy that nobody reads. It counts only while the domain uses the name servers of your web host. If they are at the registrar or at a DNS service, cPanel takes your records all the same. So ask first who answers for the domain:',
      ),
      docsCode(DOCS_BASH, 'dig +short NS example.com'),
      docsText(
        'If these are not the servers of your host, leave cPanel and add the records at the company they belong to.',
      ),
      docsText(
        'TXT or MX can be missing from the list of types. Your host decides that in WHM, in its Feature Manager. Ask support to enable "Advanced Zone Editor (All DNS records except MX)" for TXT and "Email Routing (MX Records and Zone Editor)" for MX.',
      ),
      docsText(
        'The Record box accepts invalid data, as cPanel\'s own documentation warns. A cut DKIM key is saved like a whole one, so compare the last characters with what your service shows.',
      ),
      docsText(
        'An MX record is not enough to move your mail. Open Email Routing and choose Remote Mail Exchanger. On Local Mail Exchanger the server always accepts mail for the domain, and what your website writes to your own address stays on it. Do not count on Automatically Detect Configuration: it reads the zone in cPanel and does not ask the DNS.',
      ),
      docsText(
        'SPF has a shorter way. In Email Deliverability choose Customize at the SPF record, add the host of your sending service to the Include List and click Install a Customized SPF Record. A preview shows the whole record before you do.',
      ),
    ],
    trouble: [
      {
        sign: 'The record is in cPanel, and no one else sees it',
        fix: 'The name servers are not those of your host. The record belongs where they are.',
      },
      {
        sign: 'Mail from outside arrives, mail from your own website does not',
        fix: 'Email Routing is still on Local Mail Exchanger.',
      },
      {
        sign: 'Your MX record has vanished',
        fix: 'Somebody used Reset DNS Zone. It erases all changes and tries to save only TXT records.',
      },
      {
        sign: 'The DKIM key in Email Deliverability comes in two parts',
        fix: 'Its view is set to Split, for DNS providers that want parts of 255 characters. Choose Full to copy it whole.',
      },
    ],
    sources: [
      '<cpZone>Zone Editor</cpZone>: names, types, invalid data and the reset',
      '<cpTypes>How to add AAAA, CAA, SRV and TXT</cpTypes>: why a type can be missing',
      '<cpRouting>Email Routing</cpRouting>: Local, Remote and automatic',
      '<cpDeliver>Email Deliverability</cpDeliver>: who answers for the domain, SPF and the two views of a key',
    ],
    links: {
      cpZone: DNS_CPANEL.source,
      cpTypes:
        'https://support.cpanel.net/hc/en-us/articles/360052971833-How-to-add-AAAA-CAA-SRV-TXT-in-cPanel',
      cpRouting: 'https://docs.cpanel.net/cpanel/email/email-routing/',
      cpDeliver: 'https://docs.cpanel.net/cpanel/email/email-deliverability-in-cpanel/',
      cpPct: 'https://www.rfc-editor.org/rfc/rfc9989.html',
    },
  },
)

export const DOCS_DNS_CPANEL_ASK: DocsTextBlock = docsText(
  'cPanel runs on the server of your web host and has no name servers of its own. Put one from the answer to `dig +short NS example.com` behind the `@`:',
)

export const DOCS_PAGE_DNS_CPANEL: DocsPage = {
  ...DOCS_DNS_CPANEL_GUIDE,
  sections: DOCS_DNS_CPANEL_GUIDE.sections.map((section) =>
    section.id === 'check'
      ? { ...section, blocks: [DOCS_DNS_CPANEL_ASK, ...section.blocks.slice(1)] }
      : section,
  ),
}
