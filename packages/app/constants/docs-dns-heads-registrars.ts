import type { DocsDnsHead } from '@/types/interfaces/docs-dns'

export const DOCS_DNS_HEADS_REGISTRARS: Record<string, DocsDnsHead> = {
  godaddy: {
    slug: 'godaddy-dns',
    label: 'GoDaddy',
    mark: 'godaddy',
    title: 'Add email DNS records at GoDaddy',
    lede: 'Domains bought at GoDaddy since April 2025 come with a DMARC record that asks receivers to put mail that fails into the spam folder.',
    meta: {
      title: 'GoDaddy DKIM, SPF, DMARC and MX records',
      description:
        'Add DKIM, SPF, DMARC and MX records at GoDaddy: what goes into Name, the DMARC record GoDaddy adds by itself, and SPF beside a GoDaddy mailbox.',
    },
  },
  namecheap: {
    slug: 'namecheap-dns',
    label: 'Namecheap',
    mark: 'namecheap',
    title: 'Add email DNS records at Namecheap',
    lede: 'Namecheap keeps MX records apart from all others, in a menu called Mail Settings, and one choice there counts for the whole domain.',
    meta: {
      title: 'Namecheap SPF, DKIM, DMARC and MX records',
      description:
        'Add DKIM, SPF and DMARC under Host Records at Namecheap and MX under Mail Settings, and see what Email Forwarding and Private Email do to your SPF.',
    },
  },
  squarespace: {
    slug: 'squarespace-dns',
    label: 'Squarespace Domains',
    mark: 'squarespace',
    title: 'Add email DNS records at Squarespace Domains',
    lede: 'Squarespace gives a new domain without email a preset that tells mail servers to reject its mail, and you have to delete it first.',
    meta: {
      title: 'Squarespace DNS: DKIM, SPF, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records to a Squarespace domain: delete the Email Security preset, use Custom Records, and let it merge your SPF records.',
    },
  },
  porkbun: {
    slug: 'porkbun-dns',
    label: 'Porkbun',
    mark: 'porkbun',
    title: 'Add email DNS records at Porkbun',
    lede: 'On a parked Porkbun domain a wildcard answers for every name, so a DKIM record you have not added yet does not look missing, only wrong.',
    meta: {
      title: 'Porkbun DNS: add SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records at Porkbun: the empty Host field, the parking records on pixie.porkbun.com, and SPF beside email forwarding.',
    },
  },
  hostinger: {
    slug: 'hostinger-dns',
    label: 'Hostinger',
    mark: 'hostinger',
    title: 'Add email DNS records at Hostinger',
    lede: 'Hostinger lets you edit and save DNS records for a domain whose name servers are elsewhere, so a record can be in the list and not exist.',
    meta: {
      title: 'Hostinger SPF, DKIM, DMARC and MX records',
      description:
        'Add DKIM, SPF, DMARC and MX records at Hostinger: check the name servers first, merge the default SPF record, and know what Replace deletes.',
    },
  },
  ionos: {
    slug: 'ionos-dns',
    label: 'IONOS',
    mark: 'ionos',
    title: 'Add email DNS records at IONOS',
    lede: 'IONOS sets up SPF and DKIM for its own mail on every domain it hosts, so you add your sending service to records that are already there.',
    meta: {
      title: 'IONOS DNS: add SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records at IONOS: the SPF and DKIM records it sets by itself, the CNAME that can sit on _dmarc, and mail from elsewhere.',
    },
  },
  ovhcloud: {
    slug: 'ovhcloud-dns',
    label: 'OVHcloud',
    mark: 'ovh',
    title: 'Add email DNS records at OVHcloud',
    lede: 'OVHcloud has separate forms for SPF, DKIM and DMARC, but a value from your sending service belongs in none of them: it goes into the TXT form.',
    meta: {
      title: 'OVHcloud DNS zone: SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records to an OVHcloud DNS zone: why TXT beats the SPF form, where an old SPF record hides, and which servers count.',
    },
  },
  gandi: {
    slug: 'gandi-dns',
    label: 'Gandi',
    mark: 'gandi',
    title: 'Add email DNS records at Gandi',
    lede: 'At Gandi you cut a long DKIM key into two quoted strings by hand, a mail server ends with a dot, and a missing name is remembered for hours.',
    meta: {
      title: 'Gandi DNS: SPF, DKIM, DMARC and MX records',
      description:
        'Add DKIM, SPF, DMARC and MX records in Gandi LiveDNS: split a 2048-bit key, end a mail server with a dot, and create records before you check them.',
    },
  },
  bluehost: {
    slug: 'bluehost-dns',
    label: 'Bluehost',
    title: 'Add email DNS records at Bluehost',
    lede: 'Bluehost asks for the name in a menu called Refers to, and a DKIM or DMARC name fits in only after you choose Other Host there.',
    meta: {
      title: 'Bluehost SPF, DKIM, DMARC and MX records',
      description:
        'Add DKIM, SPF, DMARC and MX records at Bluehost: Refers to and Other Host in the portal, the default SPF record, and Email Routing in cPanel.',
    },
  },
  'name-com': {
    slug: 'name-com-dns',
    label: 'name.com',
    title: 'Add email DNS records at name.com',
    lede: 'At name.com an empty Host field stands for the domain itself, and two MX records from your mail service must not carry the same priority.',
    meta: {
      title: 'name.com DNS: SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records at name.com: the empty Host field, MX priorities that must differ, and the MX records email forwarding makes.',
    },
  },
  wix: {
    slug: 'wix-dns',
    label: 'Wix',
    mark: 'wix',
    title: 'Add email DNS records at Wix',
    lede: 'Wix keeps one mail provider for each domain, so connecting a second one deletes all MX records of the first, while your SPF value stays behind.',
    meta: {
      title: 'Wix DNS: add SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records to a Wix domain: a section for each type, MX records for a subdomain, and domains whose DNS is not at Wix.',
    },
  },
  spaceship: {
    slug: 'spaceship-dns',
    label: 'Spaceship',
    mark: 'spaceship',
    title: 'Add email DNS records at Spaceship',
    lede: 'At Spaceship a record you saved can stand under Inactive records, where it does nothing as long as the domain uses other name servers.',
    meta: {
      title: 'Spaceship DNS: SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records in Spaceship Advanced DNS: custom, product and inactive records, SPF beside Spacemail, and its MCP server.',
    },
  },
  cpanel: {
    slug: 'cpanel-dns',
    label: 'cPanel',
    mark: 'cpanel',
    title: 'Add email DNS records in cPanel',
    lede: 'The Zone Editor in cPanel completes your names for you, shows TXT only if your host allows it, and accepts values that are invalid.',
    meta: {
      title: 'cPanel Zone Editor: SPF, DKIM, DMARC, MX',
      description:
        'Add DKIM, SPF, DMARC and MX records in the cPanel Zone Editor: names it completes, a missing TXT type, Email Routing, and DNS hosted elsewhere.',
    },
  },
}
