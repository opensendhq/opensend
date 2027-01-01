import { DNS_NAMECHEAP } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_NAMECHEAP: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.namecheap,
  DNS_NAMECHEAP,
  {
    open: [
      'Sign in, choose Domain List in the left sidebar and click Manage next to the domain.',
      'Open the Advanced DNS tab.',
      'For DKIM, SPF and DMARC click Add new record, choose TXT Record and fill in Host and Value.',
      'For MX go to Mail Settings on the same tab, choose Custom MX and fill in the row there.',
      'Click Save all changes.',
    ],
    typing: [
      'Host never holds your domain, also when your service prints the full name. Namecheap calls that a system requirement: of `key1._domainkey.mail.example.com` you type `key1._domainkey.mail`.',
      'Host takes 60 characters and a TXT value 2,500. Keys of 1024 and 2048 bits both fit without cutting.',
      'The mail server in Custom MX can have 60 characters, and its priority ends at 255.',
      'TTL can stay on Automatic. The other choices run from 1 minute to 60.',
    ],
    quirks: [
      docsText(
        'MX is where people get stuck, because it is not among the Host Records. Mail Settings decides it, and that menu has one answer for the whole domain: No Email Service, Email Forwarding, MXE, Private Email, or Custom MX for every other service.',
      ),
      docsText(
        'So a Custom MX row for `mail.example.com` also ends what was set for `example.com`. If Private Email receives your mail today, type its servers into the same place first: `mx1.privateemail.com` and `mx2.privateemail.com`, both with Host `@` and priority 10.',
      ),
      docsText(
        'Mail Settings writes SPF as well, and that is how a domain gets two. With Private Email, the SPF record is in force but missing from your list. For a second sender Namecheap wants one new TXT record that names both:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:spf.privateemail.com include:spf.example.net ~all'),
      docsText(
        'With Email Forwarding, the SPF record is in the list and cannot be deleted. Namecheap adds that forwarding does not work beside any other email service. TXT records for a subdomain do not touch it, so let your sending service use `mail.example.com`. If it must be the domain itself, the forwarding has to go.',
      ),
      docsText(
        'Host Records can be edited only with Namecheap BasicDNS, PremiumDNS or FreeDNS. A domain on `dns1.namecheaphosting.com` has its records in cPanel (<cpanelDns>our guide to cPanel</cpanelDns>). And a change of name servers takes none of your records along.',
      ),
    ],
    trouble: [
      {
        sign: 'You find no Host Records to edit',
        fix: 'The domain uses other name servers. Choose Namecheap BasicDNS in the Nameservers section, or edit the records where they are now.',
      },
      {
        sign: 'SPF fails, and your list has only one SPF record',
        fix: 'Run `dig +short TXT example.com`. The one you do not see in the list comes from Private Email.',
      },
      {
        sign: '`dig` finds nothing, and Host contains your domain',
        fix: 'Then the record sits under a name that has the domain twice. Cut Host down to the part before it and save again.',
      },
      {
        sign: 'The record is saved, and your service says it does not exist',
        fix: 'Namecheap needs about 30 minutes for a new record. If your service asked before that, it can go on hearing "does not exist" for an hour. <dns>Why a missing record is remembered</dns>.',
      },
    ],
    sources: [
      '<ncTxt>How do I add TXT/SPF/DKIM/DMARC records</ncTxt> and <ncLimits>Namecheap DNS limits</ncLimits>',
      '<ncMx>How can I set up MX records</ncMx>: the choices in Mail Settings',
      '<ncPrivate>Private Email DNS records</ncPrivate> and <ncMerge>consolidating several SPF records</ncMerge>',
      '<ncForward>How to set up free email forwarding</ncForward>',
      '<ncHost>Why can\'t I modify host records</ncHost>, <ncServers>How to change DNS for a domain</ncServers> and <ncBasic>What is your BasicDNS</ncBasic>',
      'The hour for a missing record: what the name servers of Namecheap answered on 1 January 2027',
    ],
    links: {
      ncTxt: DNS_NAMECHEAP.source,
      ncLimits:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/10058/10/namecheap-dns-limits/',
      ncMx: 'https://www.namecheap.com/support/knowledgebase/article.aspx/322/2237/how-can-i-set-up-mx-records-required-for-mail-service/',
      ncPrivate:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/1338/2176/how-to-set-up-namecheap-private-email-dns-records-for-domains-on-namecheap-basicpremium-nameservers/',
      ncMerge:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/9736/2237/consolidating-several-spf-records-into-one/',
      ncForward:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/308/2214/how-to-set-up-free-email-forwarding/',
      ncHost:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/323/46/why-cant-i-modify-email-domain-redirect-and-host-records-in-my-namecheap-account/',
      ncServers:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/767/10/how-to-change-dns-for-a-domain/',
      ncBasic:
        'https://www.namecheap.com/support/knowledgebase/article.aspx/923/10/what-is-your-basicdns/',
    },
  },
)
