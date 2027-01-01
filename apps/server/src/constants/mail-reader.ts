import type { SimpleParserOptions } from 'mailparser'

export const MAIL_READER_PARSER: SimpleParserOptions = {
  skipHtmlToText: true,
  skipTextToHtml: false,
  skipTextLinks: true,
  skipImageLinks: true,
  keepCidLinks: true,
  ignoreEmbedded: true,
  keepDeliveryStatus: true,
  checksumAlgo: false,
}

export const MAIL_READER_INLINE: string = 'inline'

export const MAIL_READER_FILE_TYPE: string = 'application/octet-stream'
