import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DNS_GOOGLE_CLOUD } from '@/constants/dns-providers-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_GOOGLE_CLOUD: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS['google-cloud'],
  DNS_GOOGLE_CLOUD,
  {
    open: [
      'Go to the Cloud DNS zones page of the Google Cloud console and click the name of your zone.',
      'On the Zone details page, click Add standard.',
      'On the Create record set page, enter the DNS name and select the Resource record type.',
      'Enter `5` as the TTL with `minutes` as the TTL unit, then the value, and click Create.',
    ],
    opened: [
      docsText(
        'Zones do not share name servers. Registrar setup, at the top right of Zone details, lists the ones of yours.',
      ),
      docsText(
        'In Cloud Shell or a terminal, `--zone` takes the name you gave the zone, which `managed-zones list` prints, and not the domain:',
      ),
      docsCode(
        DOCS_BASH,
        `gcloud dns managed-zones list
gcloud dns record-sets create key1._domainkey.mail.example.com. --zone=my-zone --type=TXT --ttl=300 --rrdatas='"p=MIGfMA0..."'
gcloud dns record-sets create mail.example.com. --zone=my-zone --type=MX --ttl=300 --rrdatas='10 mx.example.net.'`,
      ),
    ],
    typing: [
      'The domain itself is an empty DNS name. Google warns that an `@` makes the record fail.',
      'The rest of the name stands greyed out in the same field. Read both parts as one before you click Create.',
      'The field for the value comes after TTL unit, and its label depends on the type, such as Canonical name for a CNAME.',
      'The mail server must end with a dot. Its preference, which is what Google calls the priority, goes in front with one space.',
      'A TXT value with spaces in it, as SPF and DMARC have, needs quotation marks. A key over 255 characters is cut into strings with a pair of quotes each, and 1,000 characters are the limit.',
    ],
    quirks: [
      docsText(
        'Add standard always makes a new record set, and a name has one set for each type. So it fails as soon as the domain has any TXT record, even the one that proved your ownership to Google. Click Edit beside that set, then Add item, and put the new value into the new row. Do not do this with SPF, where <dns>two values break each other</dns>: lengthen the one you have.',
      ),
      docsText(
        'Do not take a shortcut through the A record of the same name. If you edit it and switch its Resource record type to TXT, the A record is gone, and the website with it.',
      ),
      docsText(
        'A zone file you import is read more strictly than the form. Every host in it without a final dot gets your domain behind it: `gmail-smtp-in.l.google.com` turns into `gmail-smtp-in.l.google.com.example.com`. Files from other providers often leave the dots out, so look through the MX lines first.',
      ),
      docsText(
        'Google promises no time for a change. It reaches the servers of Cloud DNS first and the resolvers of everybody else when their copy runs out. Many computers also remember for up to 15 minutes that a record was missing. If you asked too early, wait that long before you change anything.',
      ),
    ],
    trouble: [
      {
        sign: '`alreadyExists`',
        fix: 'The name has a set of this type. Edit that one and add an item.',
      },
      {
        sign: '`cnameResourceRecordSetConflict`',
        fix: 'A CNAME holds the name, and it must be alone there. Use a different subdomain for mail.',
      },
      {
        sign: 'Only the first 255 characters of the key are answered, or two values',
        fix: 'The strings were saved as items of their own. Put them into one item, with a space between the quoted parts.',
      },
      {
        sign: '`gcloud` on Windows reports invalid data for `rrdatas`',
        fix: 'Somebody on the forum of Google Cloud found that quotes inside quotes work on Linux and not in `cmd`. Run the line in Cloud Shell or use the console.',
      },
    ],
    sources: [
      '<gcpRecords>Add, update, and delete records</gcpRecords>: the form, `gcloud`, Add item and imports',
      '<gcpTypes>DNS records overview</gcpTypes>: MX and TXT values and their limits',
      '<gcpJson>Records format</gcpJson>: when a string needs quotation marks',
      '<gcpApex>Manage DNS authorizations</gcpApex>: the `@` and the greyed-out part',
      '<gcpServers>Update name servers</gcpServers> and <gcpTiming>how a change spreads</gcpTiming>',
      '<gcpErrors>Error messages</gcpErrors>, and the <gcpForum>forum thread on long keys</gcpForum>',
    ],
    links: {
      gcpRecords: DNS_GOOGLE_CLOUD.source,
      gcpTypes: 'https://docs.cloud.google.com/dns/docs/records-overview',
      gcpJson: 'https://docs.cloud.google.com/dns/docs/reference/json-record',
      gcpApex: 'https://docs.cloud.google.com/certificate-manager/docs/dns-authorizations',
      gcpServers: 'https://docs.cloud.google.com/dns/docs/update-name-servers',
      gcpTiming: 'https://docs.cloud.google.com/dns/docs/overview',
      gcpErrors: 'https://docs.cloud.google.com/dns/docs/error-messages',
      gcpForum:
        'https://discuss.google.dev/t/using-gcloud-to-create-a-dkim-record-thats-over-the-255-character-limit/135664',
    },
  },
)
