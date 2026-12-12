export interface AppConfig {
  NAME: string
  SDK_NAME: string
  DOMAIN: string
  MAIL_DOMAIN: string
  KEY_PREFIX: string
}

export interface AppCopyPlaceholders {
  PRODUCT: 'product'
  PRODUCT_SLUG: 'productSlug'
  APP_DOMAIN: 'appDomain'
  MAIL_DOMAIN: 'mailDomain'
}
