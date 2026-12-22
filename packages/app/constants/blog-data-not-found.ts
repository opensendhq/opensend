import type { BlogDnsHost } from '@/types/interfaces/blog-data'

export const BLOG_NOT_FOUND_ON: string = '2026-12-22'

export const BLOG_NOT_FOUND_ZONES: number = 4206

export const BLOG_NOT_FOUND_HALF_HOUR: number = 2267

export const BLOG_NOT_FOUND_HOUR: number = 524

export const BLOG_NOT_FOUND_DAY: number = 15

export const BLOG_NOT_FOUND_SQUARE_MINUTES: number = 5

export const BLOG_NOT_FOUND_HOSTS: BlogDnsHost[] = [
  { id: 'google', name: 'Google Cloud DNS', minutes: 5, zones: 298 },
  { id: 'godaddy', name: 'GoDaddy', minutes: 10, zones: 468 },
  { id: 'vercel', name: 'Vercel', minutes: 10, zones: 182 },
  { id: 'route-53', name: 'Amazon Route 53', minutes: 15, zones: 808 },
  { id: 'cloudflare', name: 'Cloudflare', minutes: 30, zones: 1661 },
  { id: 'porkbun', name: 'Porkbun', minutes: 30, zones: 47 },
  { id: 'namecheap', name: 'Namecheap', minutes: 60, zones: 323 },
  { id: 'ns1', name: 'NS1 and Netlify', minutes: 60, zones: 64 },
  { id: 'wix', name: 'Wix', minutes: 60, zones: 32 },
  { id: 'gandi', name: 'Gandi', minutes: 180, zones: 15 },
]

export const BLOG_NOT_FOUND_ASK_THE_HOST: string = `dig +short NS example.com

dig +short @<one of those names> TXT resend._domainkey.example.com`

export const BLOG_NOT_FOUND_READ_THE_TIMER: string = `dig @<one of those names> TXT no-such-name.example.com

example.com. 1800 IN SOA ns.example.net. dns.example.net. 1 7200 900 1209600 1800`
