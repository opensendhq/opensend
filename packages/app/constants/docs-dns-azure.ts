import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import { DNS_AZURE } from '@/constants/dns-providers-clouds'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_AZURE: DocsPage = docsDnsGuide(DOCS_DNS_HEADS_CLOUDS.azure, DNS_AZURE, {
  open: [
    'Search for DNS zones in the Azure portal and open the zone of your domain.',
    'Select Record sets, then + Add.',
    'In Add a record set, type the Name and select the Type.',
    'Set TTL to `1` and TTL unit to Hours, enter the value and select Add.',
  ],
  opened: [
    docsText(
      'The Overview page of the zone shows its four name servers, for example `ns1-37.azure-dns.com`. Azure takes them from a pool, so the number in yours is likely another one.',
    ),
    docsText(
      'With the Azure CLI, `add-record` puts a value into the record set of that name, or makes the set if there is none:',
    ),
    docsCode(
      DOCS_BASH,
      `az network dns record-set txt add-record --resource-group dns --zone-name example.com --record-set-name key1._domainkey.mail --value "p=MIGfMA0..."
az network dns record-set mx add-record --resource-group dns --zone-name example.com --record-set-name mail --exchange mx.example.net --preference 10`,
    ),
  ],
  typing: [
    'The name leaves the zone out. For the domain itself it is `@`, and on the command line `"@"`, with the quotation marks.',
    'Enter a key as one string, whatever its length. The portal, PowerShell and the CLI cut it after 255 characters themselves. Only the REST API expects the parts.',
    'For MX, the tools of Microsoft say preference for the priority and exchange for the mail server.',
    'All TXT values of one name share 4,096 characters. A main domain with many proofs of ownership can run into that, a subdomain for mail hardly ever.',
  ],
  quirks: [
    docsText(
      'A zone in Azure can hold all the right records and still be out of use. You may create one for any domain, even for one you do not own, and it takes records at once. No mail server sees them until your registrar names the servers of this very zone. Ask who is in charge before you doubt a record: `nslookup -type=SOA example.com` should answer with a server of `azure-dns.com`. Right after the switch, give it ten minutes.',
    ),
    docsText(
      'Set all four servers at the registrar. Their endings differ, `.com`, `.net`, `.org` and `.info`, and none of them has to match your domain. Delete the zone and create it again, and it may get other servers: then the registrar needs the new ones too.',
    ),
    docsText(
      'Records live in sets. A second TXT value for a name is a new row in the existing set, not a new set: on the Recordsets page, select the edit icon beside it, add the value and select Apply. A set holds up to 20 records, but only one of them may be SPF. <dns>Email DNS records</dns> has an example of two made into one.',
    ),
    docsText(
      'A set may also be empty. The portal goes on showing the name after you cleared its last row, yet the name servers act as if it were not there.',
    ),
    docsText(
      'Microsoft says that a new record is on its name servers within 60 seconds. If it is not in the check below after that, the record is at fault and not the waiting time.',
    ),
  ],
  trouble: [
    {
      sign: 'The check above works, and your sending service still finds nothing',
      fix: 'The domain is not delegated to this zone. Compare the servers at your registrar with the Overview page.',
    },
    {
      sign: 'The new record set is refused',
      fix: 'A set of that name and type exists, or the name has a CNAME, which has to stand alone.',
    },
    {
      sign: 'A backslash is missing from the value',
      fix: 'Outside the portal it is an escape sign. Write `\\\\` for each one, or paste the value in the portal.',
    },
    {
      sign: 'A script should correct a value',
      fix: 'No command edits one in place. Run `add-record` with the right value, then `remove-record` with the wrong one.',
    },
  ],
  sources: [
    '<azPortal>Create a zone and a record</azPortal> and <azSets>manage record sets</azSets> in the portal',
    '<azCli>Manage records with the Azure CLI</azCli>',
    '<azZones>Zones and records overview</azZones>: long TXT values and their limit',
    '<azFaq>Azure DNS FAQ</azFaq>: 60 seconds, backslashes, zones of domains you do not own',
    '<azDelegate>Delegate a domain</azDelegate> and <azTrouble>troubleshooting</azTrouble>',
  ],
  links: {
    azPortal: DNS_AZURE.source,
    azSets: 'https://learn.microsoft.com/en-us/azure/dns/dns-operations-recordsets-portal',
    azCli: 'https://learn.microsoft.com/en-us/azure/dns/dns-operations-recordsets-cli',
    azZones: 'https://learn.microsoft.com/en-us/azure/dns/dns-zones-records',
    azFaq: 'https://learn.microsoft.com/en-us/azure/dns/dns-faq',
    azDelegate: 'https://learn.microsoft.com/en-us/azure/dns/dns-delegate-domain-azure-dns',
    azTrouble: 'https://learn.microsoft.com/en-us/troubleshoot/azure/dns/troubleshoot-dns',
  },
})
