import { BRANDS_COMPANIES } from '#ui/constants/brands-companies'
import { brandIcon } from '#ui/lib/brand-icon'
import type { CompanyIcons } from '#ui/types/interfaces/docs'

export const COMPANY_ICONS: CompanyIcons = {
  DOCKER: brandIcon(BRANDS_COMPANIES, 'docker'),
  FACEBOOK: brandIcon(BRANDS_COMPANIES, 'facebook'),
  HACKER_NEWS: brandIcon(BRANDS_COMPANIES, 'hacker-news'),
  REACT: brandIcon(BRANDS_COMPANIES, 'react'),
  REDDIT: brandIcon(BRANDS_COMPANIES, 'reddit'),
  RESEND: brandIcon(BRANDS_COMPANIES, 'resend'),
  WHATSAPP: brandIcon(BRANDS_COMPANIES, 'whatsapp'),
}
