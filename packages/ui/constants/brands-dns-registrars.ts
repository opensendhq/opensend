import {
  siCpanel,
  siGandi,
  siGodaddy,
  siHostinger,
  siIonos,
  siNamecheap,
  siOvh,
  siPorkbun,
  siSpaceship,
  siSquarespace,
  siWix,
} from 'simple-icons'
import type { Brand } from '#ui/types/types/docs'
import { brandOf } from '#ui/lib/brand'

export const BRANDS_DNS_REGISTRARS: Record<string, Brand> = {
  godaddy: brandOf(siGodaddy),
  namecheap: brandOf(siNamecheap),
  squarespace: brandOf(siSquarespace),
  porkbun: brandOf(siPorkbun),
  hostinger: brandOf(siHostinger),
  ionos: brandOf(siIonos),
  ovh: brandOf(siOvh),
  gandi: brandOf(siGandi),
  wix: brandOf(siWix),
  spaceship: brandOf(siSpaceship),
  cpanel: brandOf(siCpanel),
}
