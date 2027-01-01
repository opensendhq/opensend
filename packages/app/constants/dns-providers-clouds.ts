import { DNS_NAME_FORMS, DNS_ROOT_HOST } from '@/constants/dns-names'
import type { DnsProvider } from '@/types/interfaces/docs-dns'

export const DNS_CLOUDFLARE: DnsProvider = {
  id: 'cloudflare',
  name: 'Cloudflare',
  mark: 'cloudflare',
  nameservers: ['ns.cloudflare.com'],
  nameserver: 'ada.ns.cloudflare.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Content',
    mail: 'Mail server',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: 'Auto',
  source: 'https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/',
}

export const DNS_ROUTE_53: DnsProvider = {
  id: 'route-53',
  name: 'Amazon Route 53',
  nameservers: ['awsdns-NN.com', 'awsdns-NN.net', 'awsdns-NN.org', 'awsdns-NN.co.uk'],
  nameserver: 'ns-512.awsdns-00.net',
  fields: {
    type: 'Record type',
    name: 'Record name',
    value: 'Value',
    priority: null,
    ttl: 'TTL (seconds)',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: false,
  quotes: true,
  pieces: true,
  ttl: '300',
  source:
    'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-creating.html',
}

export const DNS_GOOGLE_CLOUD: DnsProvider = {
  id: 'google-cloud',
  name: 'Google Cloud DNS',
  mark: 'google-cloud',
  nameservers: ['googledomains.com'],
  nameserver: 'ns-cloud-a1.googledomains.com',
  fields: {
    type: 'Resource record type',
    name: 'DNS name',
    value: 'Value',
    priority: null,
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: true,
  quotes: true,
  pieces: true,
  ttl: '5 minutes',
  source: 'https://docs.cloud.google.com/dns/docs/records',
}

export const DNS_AZURE: DnsProvider = {
  id: 'azure',
  name: 'Azure DNS',
  nameservers: ['azure-dns.com', 'azure-dns.net', 'azure-dns.org', 'azure-dns.info'],
  nameserver: 'ns1-37.azure-dns.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Value',
    priority: 'Preference',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '1 hour',
  source: 'https://learn.microsoft.com/en-us/azure/dns/dns-getstarted-portal',
}

export const DNS_VERCEL: DnsProvider = {
  id: 'vercel',
  name: 'Vercel',
  mark: 'vercel',
  nameservers: ['vercel-dns.com'],
  nameserver: 'ns1.vercel-dns.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Value',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '60',
  source: 'https://vercel.com/docs/domains/managing-dns-records',
}

export const DNS_NETLIFY: DnsProvider = {
  id: 'netlify',
  name: 'Netlify',
  mark: 'netlify',
  nameservers: ['nsone.net'],
  nameserver: 'dns1.p01.nsone.net',
  fields: {
    type: 'Record type',
    name: 'Name',
    value: 'Value',
    priority: 'Priority',
    ttl: 'TTL in seconds',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '3600',
  source: 'https://docs.netlify.com/manage/domains/configure-domains/dns-records/',
}

export const DNS_DIGITALOCEAN: DnsProvider = {
  id: 'digitalocean',
  name: 'DigitalOcean',
  mark: 'digitalocean',
  nameservers: ['digitalocean.com'],
  nameserver: 'ns1.digitalocean.com',
  fields: {
    type: 'Type',
    name: 'Hostname',
    value: 'TXT Value',
    mail: 'Mail providers mail server',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: true,
  quotes: false,
  pieces: false,
  ttl: '3600',
  source: 'https://docs.digitalocean.com/products/networking/dns/how-to/manage-records/',
}

export const DNS_HETZNER: DnsProvider = {
  id: 'hetzner',
  name: 'Hetzner',
  mark: 'hetzner',
  nameservers: ['ns.hetzner.com', 'ns.hetzner.de'],
  nameserver: 'hydrogen.ns.hetzner.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Value',
    priority: null,
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: true,
  quotes: true,
  pieces: true,
  ttl: '',
  source: 'https://docs.hetzner.com/networking/dns/getting-started/adding-records/',
}

export const DNS_DNSIMPLE: DnsProvider = {
  id: 'dnsimple',
  name: 'DNSimple',
  nameservers: [
    'dnsimple-edge.com',
    'dnsimple-edge.net',
    'dnsimple-edge.io',
    'dnsimple-edge.org',
    'dnsimple.com',
  ],
  nameserver: 'ns1.dnsimple-edge.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Content',
    mail: 'Mail Server Host',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '3600',
  source: 'https://support.dnsimple.com/articles/record-editor/',
}

export const DNS_PROVIDERS_CLOUDS: DnsProvider[] = [
  DNS_CLOUDFLARE,
  DNS_ROUTE_53,
  DNS_GOOGLE_CLOUD,
  DNS_AZURE,
  DNS_VERCEL,
  DNS_NETLIFY,
  DNS_DIGITALOCEAN,
  DNS_HETZNER,
  DNS_DNSIMPLE,
]
