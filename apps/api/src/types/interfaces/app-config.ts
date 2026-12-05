export interface AppSocialLinks {
  X: string
  INSTAGRAM: string
  THREADS: string
  LINKEDIN: string
  FACEBOOK: string
  GITHUB: string
}

export interface AppConfig {
  NAME: string
  LEGAL_NAME: string
  SDK_NAME: string
  DOMAIN: string
  MAIL_DOMAIN: string
  BUNDLE_ID: string
  MOBILE_SCHEME: string
  SOCIAL: AppSocialLinks
}

export interface AppCopyPlaceholders {
  PRODUCT: 'product'
  PRODUCT_SLUG: 'productSlug'
  APP_DOMAIN: 'appDomain'
  MAIL_DOMAIN: 'mailDomain'
}
