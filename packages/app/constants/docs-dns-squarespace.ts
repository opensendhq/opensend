import { DNS_SQUARESPACE } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_SQUARESPACE: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.squarespace,
  DNS_SQUARESPACE,
  {
    open: [
      'Open your domains dashboard and click the domain.',
      'Click DNS, then DNS Settings.',
      'If you see a preset called Email Security, delete it with its trash can.',
      'Scroll to Custom Records and click Add record. Squarespace can ask for your password or a 2FA code here.',
      'Choose the Type, fill in the fields and click Save.',
    ],
    typing: [
      'The field for the value has three names: Text for TXT, Mail Server for MX and Data for CNAME.',
      'Gray text in a field is only an example. Until you type over it, the record does not save.',
      'Squarespace cannot save a value that ends with a period. Delete it, also when your service prints one behind the mail server.',
      'Paste a DKIM key of 2048 bits in one piece. Only TXT records that are neither SPF nor DKIM stop at 255 characters.',
      'Type no quotation marks. In the Text field they can keep an SPF record from working.',
    ],
    quirks: [
      docsText(
        'Look for a preset you never asked for. Squarespace puts Email Security on every domain that is registered there without an email service, and on one you connect through name servers. Its DKIM, SPF and DMARC records tell other mail servers to reject mail that claims to come from your domain. That suits a domain that never sends, and it stops yours on the day you begin.',
      ),
      docsText(
        'Squarespace takes the preset away when you add MX records. Somebody who only sends adds none, so check whether it is still there. You can delete a preset but not edit it, and the domain can have one DMARC record, so yours goes in afterwards. The preset cannot be put back by hand.',
      ),
      docsText(
        'With SPF, forget what other providers taught you. Here you add each service as an SPF record of its own, and Squarespace merges them into one. Refresh the page to see the result.',
      ),
      docsText(
        'DMARC is not merged. A rule for email forwarding adds a DMARC record, and the preset of Squarespace Email Campaigns has one in it. To write your own you delete that preset, and the DKIM of your campaigns goes with it. Put it back as a custom CNAME, with the Name `squarespace._domainkey` and this under Data:',
      ),
      docsCode(DOCS_TEXT, 'squarespace-domainkey.squarespace-mail.com'),
      docsText(
        'Domains from Google Domains are here too, since Squarespace took them over in 2023. Log in with the address you used at Google. Two other kinds are edited somewhere else: a domain bought through Google Workspace in the Google Admin console, and one you connected with DNS Connect at the company that sold it.',
      ),
    ],
    trouble: [
      {
        sign: '"Custom records not saved" for an SPF record',
        fix: 'Delete the SPF records that are there, then add all of them again.',
      },
      {
        sign: '"Enter valid data"',
        fix: 'The value is longer than 255 characters or has one character too many, such as a space you copied along.',
      },
      {
        sign: 'The preset is gone, and your mail is still rejected',
        fix: 'Other servers hold the old record for its TTL, 4 hours by default. Squarespace allows 48 hours for a change.',
      },
      {
        sign: 'Nothing you save shows up in `dig`',
        fix: 'Click DNS, then Domain Nameservers. Squarespace\'s own end in `squarespacedns.com`, `googledomains.com`, `nsone.net` or `systemdns.com`. Ask one from that list. If others are set, the records are at that company.',
      },
    ],
    sources: [
      '<sqMail>Add DNS records for email</sqMail>: the form, the presets, SPF and DMARC',
      '<sqTxt>Adding TXT records</sqTxt> and <sqPreset>Add a third-party email preset</sqPreset>',
      '<sqTrouble>Troubleshooting issues with DNS records</sqTrouble>: the error messages',
      '<sqServers>Review, change, or reset your domain\'s nameservers</sqServers> and <sqGoogle>About the Google Domains migration</sqGoogle>',
    ],
    links: {
      sqMail: DNS_SQUARESPACE.source,
      sqTxt: 'https://support.squarespace.com/hc/en-us/articles/31120980444429-Adding-TXT-records',
      sqPreset:
        'https://support.squarespace.com/hc/en-us/articles/205812348-Add-a-third-party-email-preset',
      sqTrouble:
        'https://support.squarespace.com/hc/en-us/articles/31110082258573-Troubleshooting-issues-with-DNS-records',
      sqServers:
        'https://support.squarespace.com/hc/en-us/articles/4404183898125-Review-change-or-reset-your-domain-s-nameservers',
      sqGoogle:
        'https://support.squarespace.com/hc/en-us/articles/17131164996365-About-the-Google-Domains-migration-to-Squarespace',
    },
  },
)
