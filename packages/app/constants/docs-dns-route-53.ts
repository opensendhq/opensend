import { DOCS_BASH, DOCS_JSON, docsCode, docsText } from '@/constants/docs'
import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DNS_ROUTE_53 } from '@/constants/dns-providers-clouds'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_ROUTE_53: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS['route-53'],
  DNS_ROUTE_53,
  {
    open: [
      'In the Route 53 console, choose Hosted zones.',
      'Choose the name of the zone that holds your domain.',
      'Choose Create record and keep the Routing policy on Simple routing.',
      'Enter Record name, Record type, Value and TTL (seconds), then choose Create records.',
    ],
    opened: [
      docsText(
        'Every hosted zone has four name servers of its own. To read yours, select the radio button of the zone, choose View details and open Hosted zone details. Put one of them in place of `ns-512.awsdns-00.net` in the check below.',
      ),
      docsText(
        'The AWS CLI reads the change from a file, here `records.json`. Names in it are full names, and the quotation marks of a TXT value are part of the value:',
      ),
      docsCode(
        DOCS_JSON,
        `{
  "Changes": [
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "key1._domainkey.mail.example.com",
        "Type": "TXT",
        "TTL": 300,
        "ResourceRecords": [{ "Value": "\\"p=MIGfMA0...\\"" }]
      }
    },
    {
      "Action": "CREATE",
      "ResourceRecordSet": {
        "Name": "mail.example.com",
        "Type": "MX",
        "TTL": 300,
        "ResourceRecords": [{ "Value": "10 mx.example.net" }]
      }
    }
  ]
}`,
        'records.json',
      ),
      docsCode(
        DOCS_BASH,
        `aws route53 list-hosted-zones-by-name --dns-name example.com
aws route53 change-resource-record-sets --hosted-zone-id Z0123456789ABC --change-batch file://records.json`,
      ),
    ],
    typing: [
      'For the domain itself, leave Record name empty. AWS names `@` as the thing not to enter there.',
      'The box for the value is headed Value/Route traffic to in the help. Every TXT value in it stands in quotation marks. Type them if your service shows the text without.',
      'A key over 255 characters becomes quoted pieces on one line, as in `"first piece" "second piece"`, and the <dnsRecordHelper>DNS record helper</dnsRecordHelper> cuts yours that way. A line break between them would make two values.',
      'An MX value starts with the priority, then a space, then the mail server. A dot at the end is optional.',
    ],
    quirks: [
      docsText(
        'Route 53 refuses a second TXT record of the same name, and your domain may well have one already, for SPF or as a proof of ownership. All TXT values of a name live in one record. Select the one that exists, enter the new value on a line of its own in the Edit record pane and choose Save changes.',
      ),
      docsText(
        'SPF is the exception, because a name may publish one SPF text only. There you lengthen the line you have. <dns>Email DNS records</dns> shows how to merge the two.',
      ),
      docsText(
        'From a script, `UPSERT` is the dangerous word. It does not add to a record, it writes the record anew with what your file holds. A file with the new value alone deletes every other TXT value of that name. Read the record first and send all lines together.',
      ),
      docsText(
        'One account can hold two hosted zones of the same name, each with other name servers. Only the zone whose four servers are set at your registrar is ever asked. If a record is perfect and invisible, compare those four first.',
      ),
      docsText(
        'Route 53 has a change on all its servers within 60 seconds as a rule. To be sure, hand the ID from the answer to `aws route53 get-change --id` and wait for `INSYNC`. AWS suggests a TTL of 300 while you are still changing things. Lowering it after a mistake does not help, since resolvers keep the old answer for the old time.',
      ),
    ],
    trouble: [
      {
        sign: '`CharacterStringTooLong`',
        fix: 'One pair of quotes holds more than 255 characters. Close it, leave a space and open the next.',
      },
      {
        sign: '"Tried to create resource record set", "but it already exists"',
        fix: 'That name and type are taken. Edit the record and add a line.',
      },
      {
        sign: '"not permitted because a conflicting RRSet of type CNAME" exists',
        fix: 'A CNAME shares its name with no other type. Remove it, or send from another subdomain.',
      },
      {
        sign: 'You moved the domain to Route 53, and some resolvers still give the old records',
        fix: 'They keep the old name servers for up to two days. Leave the records at the old provider until then.',
      },
    ],
    sources: [
      '<awsCreate>Creating records</awsCreate> and <awsValues>the values you specify</awsValues>',
      '<awsTypes>Supported DNS record types</awsTypes>: TXT strings, MX priority',
      '<awsEdit>Editing records</awsEdit> and <awsServers>the name servers of a zone</awsServers>',
      '<awsLost>My new DNS settings are not in effect</awsLost>: two zones of one name, old caches',
      '<awsChange>ChangeResourceRecordSets</awsChange>: `CREATE` and `UPSERT`',
      '<awsScript>An example of the file</awsScript>, and the errors on <awsLong>long values</awsLong> and <awsErrors>taken names</awsErrors>, at AWS re:Post',
    ],
    links: {
      awsCreate: DNS_ROUTE_53.source,
      awsValues:
        'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-values-shared.html',
      awsTypes:
        'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/ResourceRecordTypes.html',
      awsEdit:
        'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-editing.html',
      awsServers:
        'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/GetInfoAboutHostedZone.html',
      awsLost:
        'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/troubleshooting-new-dns-settings-not-in-effect.html',
      awsChange:
        'https://docs.aws.amazon.com/Route53/latest/APIReference/API_ChangeResourceRecordSets.html',
      awsScript: 'https://repost.aws/knowledge-center/simple-resource-record-route53-cli',
      awsLong: 'https://repost.aws/knowledge-center/route53-resolve-dkim-text-record-error',
      awsErrors: 'https://repost.aws/knowledge-center/troubleshoot-route53-resource-record',
    },
  },
)
