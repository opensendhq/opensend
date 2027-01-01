import type { DocsDnsHead } from '@/types/interfaces/docs-dns'

export const DOCS_DNS_HEADS_CLOUDS: Record<string, DocsDnsHead> = {
  cloudflare: {
    slug: 'cloudflare-dns',
    label: 'Cloudflare',
    mark: 'cloudflare',
    title: 'Add email DNS records at Cloudflare',
    lede: 'Three things at Cloudflare stop mail records: the proxy on a CNAME, the locked records of Email Routing, and a DMARC record it writes itself.',
    meta: {
      title: 'Cloudflare SPF, DKIM, DMARC and MX records',
      description:
        'Type DKIM, SPF, DMARC and MX records into Cloudflare: what goes into Name and Content, when the proxy must be off, and how to unlock Email Routing.',
    },
  },
  'route-53': {
    slug: 'route-53-dns',
    label: 'Amazon Route 53',
    title: 'Add email DNS records in Route 53',
    lede: 'Route 53 keeps one record for each name and type, so a second TXT value goes on a new line of the record that is there, in quotation marks.',
    meta: {
      title: 'Route 53 DKIM, SPF, DMARC and MX records',
      description:
        'Add DKIM, SPF, DMARC and MX records to a Route 53 hosted zone: the quotes, a key over 255 characters, two values in one TXT record, and the AWS CLI.',
    },
  },
  'google-cloud': {
    slug: 'google-cloud-dns',
    label: 'Google Cloud DNS',
    mark: 'google-cloud',
    title: 'Add email DNS records in Google Cloud DNS',
    lede: 'In Cloud DNS the domain itself is an empty field, never an @, a mail server ends with a dot, and a second TXT value joins the first.',
    meta: {
      title: 'Google Cloud DNS: SPF, DKIM, DMARC and MX',
      description:
        'Create DKIM, SPF, DMARC and MX record sets in Cloud DNS, in the console or with gcloud: the empty apex, the final dot, the quotes and alreadyExists.',
    },
  },
  azure: {
    slug: 'azure-dns',
    label: 'Azure DNS',
    title: 'Add email DNS records in Azure DNS',
    lede: 'Azure will host a zone for a domain that still lives elsewhere, so records can look right in the portal while no mail server ever asks for them.',
    meta: {
      title: 'Azure DNS: add SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX record sets to an Azure DNS zone in the portal or with the Azure CLI, and see whether the domain is delegated to Azure.',
    },
  },
  vercel: {
    slug: 'vercel-dns',
    label: 'Vercel',
    mark: 'vercel',
    title: 'Add email DNS records at Vercel',
    lede: 'Records at Vercel count only while the domain uses its name servers, ns1 and ns2.vercel-dns.com. A domain that is merely in a project may still have its DNS elsewhere.',
    meta: {
      title: 'Vercel DNS: MX, SPF, DKIM and DMARC records',
      description:
        'Where a domain on Vercel takes its MX, SPF, DKIM and DMARC records, how to type them or use vercel dns add, and why the Add record button can be missing.',
    },
  },
  netlify: {
    slug: 'netlify-dns',
    label: 'Netlify',
    mark: 'netlify',
    title: 'Add email DNS records at Netlify',
    lede: 'At Netlify a DNS record cannot be edited, a TXT record is said to hold up to 255 characters, and the zone needs a website of yours beside it.',
    meta: {
      title: 'Netlify DNS: MX, SPF, DKIM and DMARC records',
      description:
        'Add MX, SPF, DKIM and DMARC records to Netlify DNS: the form and its fields, how to replace a record that has no edit button, and the DNSSEC trap.',
    },
  },
  digitalocean: {
    slug: 'digitalocean-dns',
    label: 'DigitalOcean',
    mark: 'digitalocean',
    title: 'Add email DNS records at DigitalOcean',
    lede: 'DigitalOcean switches a wildcard off at any name that gets a record of its own, cannot import a zone and does not support a domain with DNSSEC.',
    meta: {
      title: 'DigitalOcean DNS: SPF, DKIM, DMARC and MX',
      description:
        'Create DKIM, SPF, DMARC and MX records in the DigitalOcean control panel or with doctl: each field, the final dot, and the wildcard that stops working.',
    },
  },
  hetzner: {
    slug: 'hetzner-dns',
    label: 'Hetzner',
    mark: 'hetzner',
    title: 'Add email DNS records at Hetzner',
    lede: 'In the Hetzner Console a TXT value goes into quotes, and a mail server without a final dot gets your domain behind it. The old DNS Console is gone.',
    meta: {
      title: 'Hetzner DNS: SPF, DKIM, DMARC and MX records',
      description:
        'Add DKIM, SPF, DMARC and MX records in the Hetzner Console or with hcloud: quotes, the final dot, old DNS Console tokens and zones deleted after 28 days.',
    },
  },
  dnsimple: {
    slug: 'dnsimple-dns',
    label: 'DNSimple',
    title: 'Add email DNS records at DNSimple',
    lede: 'DNSimple checks an SPF value before it saves it and refuses a second one, but it keeps a stray backslash and adds your domain to a full name.',
    meta: {
      title: 'DNSimple: add SPF, DKIM, DMARC and MX',
      description:
        'Add DKIM, SPF, DMARC and MX records in the DNSimple record editor or its CLI: what it fixes for you, what it keeps as typed, and what forwarding deletes.',
    },
  },
}
