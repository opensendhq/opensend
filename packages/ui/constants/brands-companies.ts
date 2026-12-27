import {
  siDocker,
  siFacebook,
  siReact,
  siReddit,
  siResend,
  siWhatsapp,
  siYcombinator,
} from 'simple-icons'
import type { Brand } from '#ui/types/types/docs'
import { brandOf } from '#ui/lib/brand'

export const BRANDS_COMPANIES: Record<string, Brand> = {
  docker: brandOf(siDocker),
  facebook: brandOf(siFacebook),
  'hacker-news': brandOf(siYcombinator),
  react: brandOf(siReact),
  reddit: brandOf(siReddit),
  resend: brandOf(siResend),
  whatsapp: brandOf(siWhatsapp),
}
