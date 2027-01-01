import { DNS_NAME_FORMS, DNS_ROOT_HOST } from '@/constants/dns-names'
import type { DnsProvider } from '@/types/interfaces/docs-dns'

export const DNS_GODADDY: DnsProvider = {
  id: 'godaddy',
  name: 'GoDaddy',
  mark: 'godaddy',
  nameservers: ['domaincontrol.com'],
  nameserver: 'ns01.domaincontrol.com',
  fields: { type: 'Type', name: 'Name', value: 'Value', priority: 'Priority', ttl: 'TTL' },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '1 hour',
  source: 'https://www.godaddy.com/help/add-a-txt-record-19232',
}

export const DNS_NAMECHEAP: DnsProvider = {
  id: 'namecheap',
  name: 'Namecheap',
  mark: 'namecheap',
  nameservers: ['registrar-servers.com'],
  nameserver: 'dns1.registrar-servers.com',
  fields: { type: 'Type', name: 'Host', value: 'Value', priority: 'Priority', ttl: 'TTL' },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: 'Automatic',
  source:
    'https://www.namecheap.com/support/knowledgebase/article.aspx/317/2237/how-do-i-add-txtspfdkimdmarc-records-for-my-domain/',
}

export const DNS_SQUARESPACE: DnsProvider = {
  id: 'squarespace',
  name: 'Squarespace Domains',
  mark: 'squarespace',
  nameservers: ['squarespacedns.com', 'googledomains.com', 'nsone.net', 'systemdns.com'],
  nameserver: 'ns01.squarespacedns.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Text',
    mail: 'Mail Server',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '4 hours',
  source:
    'https://support.squarespace.com/hc/en-us/articles/31120985010957-Add-DNS-records-for-email',
}

export const DNS_PORKBUN: DnsProvider = {
  id: 'porkbun',
  name: 'Porkbun',
  mark: 'porkbun',
  nameservers: ['ns.porkbun.com'],
  nameserver: 'curitiba.ns.porkbun.com',
  fields: {
    type: 'Type',
    name: 'Host',
    value: 'Answer / Value',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '600',
  source: 'https://kb.porkbun.com/article/231-how-to-add-dns-records-on-porkbun',
}

export const DNS_HOSTINGER: DnsProvider = {
  id: 'hostinger',
  name: 'Hostinger',
  mark: 'hostinger',
  nameservers: ['dns-parking.com'],
  nameserver: 'ns1.dns-parking.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'TXT value',
    mail: 'Mail server',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '14400',
  source: 'https://www.hostinger.com/support/1583249-how-to-manage-dns-records-at-hostinger/',
}

export const DNS_IONOS: DnsProvider = {
  id: 'ionos',
  name: 'IONOS',
  mark: 'ionos',
  nameservers: ['ui-dns.com', 'ui-dns.org', 'ui-dns.de', 'ui-dns.biz'],
  nameserver: 'ns1045.ui-dns.com',
  fields: {
    type: 'Type',
    name: 'Host name',
    value: 'Value',
    mail: 'Points to',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '1 hour',
  source:
    'https://www.ionos.com/help/domains/configuring-txt-and-srv-records/managing-txt-records/',
}

export const DNS_OVHCLOUD: DnsProvider = {
  id: 'ovhcloud',
  name: 'OVHcloud',
  mark: 'ovh',
  nameservers: ['ovh.net', 'ovh.ca', 'anycast.me'],
  nameserver: 'dns102.ovh.net',
  fields: {
    type: 'Type',
    name: 'Subdomain',
    value: 'Value',
    mail: 'Target (mail server)',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: 'Default',
  source:
    'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-txt-record-creation',
}

export const DNS_GANDI: DnsProvider = {
  id: 'gandi',
  name: 'Gandi',
  mark: 'gandi',
  nameservers: ['gandi.net'],
  nameserver: 'ns-1-a.gandi.net',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Text value',
    mail: 'Hostname',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: true,
  quotes: false,
  pieces: true,
  gap: '',
  ttl: '10800',
  source:
    'https://helpdesk.gandi.net/hc/en-us/articles/31692027715484-Add-a-record-to-my-DNS-zone-LiveDns',
}

export const DNS_BLUEHOST: DnsProvider = {
  id: 'bluehost',
  name: 'Bluehost',
  nameservers: ['bluehost.com'],
  nameserver: 'ns1.bluehost.com',
  fields: {
    type: 'Type',
    name: 'Refers to',
    value: 'TXT Value',
    mail: 'Mail server',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '4 Hours',
  source:
    'https://www.bluehost.com/help/article/dm-guide-to-the-dns-tab-in-the-account-manager',
}

export const DNS_NAME_COM: DnsProvider = {
  id: 'name-com',
  name: 'name.com',
  nameservers: ['name.com'],
  nameserver: 'ns1.name.com',
  fields: { type: 'Type', name: 'Host', value: 'Answer', priority: 'Priority', ttl: 'TTL' },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '300',
  source: 'https://www.name.com/support/articles/115004972547-adding-a-txt-record',
}

export const DNS_WIX: DnsProvider = {
  id: 'wix',
  name: 'Wix',
  mark: 'wix',
  nameservers: ['wixdns.net'],
  nameserver: 'ns1.wixdns.net',
  fields: {
    type: 'Section',
    name: 'Host name',
    value: 'Value',
    mail: 'Points to',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: '',
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '1 Hour',
  source: 'https://support.wix.com/en/article/managing-dns-records-in-your-wix-account',
}

export const DNS_SPACESHIP: DnsProvider = {
  id: 'spaceship',
  name: 'Spaceship',
  mark: 'spaceship',
  nameservers: ['spaceship.net'],
  nameserver: 'launch1.spaceship.net',
  fields: { type: 'Type', name: 'Host', value: 'Value', priority: 'Priority', ttl: 'TTL' },
  form: DNS_NAME_FORMS.PART,
  root: DNS_ROOT_HOST,
  dot: false,
  quotes: false,
  pieces: false,
  ttl: '20 min',
  source: 'https://www.spaceship.com/knowledgebase/set-up-dmarc-record-spacemail/',
}

export const DNS_CPANEL: DnsProvider = {
  id: 'cpanel',
  name: 'cPanel',
  mark: 'cpanel',
  nameservers: [],
  nameserver: 'ns1.example.com',
  fields: {
    type: 'Type',
    name: 'Name',
    value: 'Record',
    mail: 'Destination',
    priority: 'Priority',
    ttl: 'TTL',
  },
  form: DNS_NAME_FORMS.PART,
  root: 'example.com.',
  dot: false,
  quotes: false,
  pieces: false,
  ttl: 'as preset',
  source: 'https://docs.cpanel.net/cpanel/domains/zone-editor/',
}

export const DNS_PROVIDERS_REGISTRARS: DnsProvider[] = [
  DNS_GODADDY,
  DNS_NAMECHEAP,
  DNS_SQUARESPACE,
  DNS_PORKBUN,
  DNS_HOSTINGER,
  DNS_IONOS,
  DNS_OVHCLOUD,
  DNS_GANDI,
  DNS_BLUEHOST,
  DNS_NAME_COM,
  DNS_WIX,
  DNS_SPACESHIP,
  DNS_CPANEL,
]
