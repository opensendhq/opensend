import {
  siClaude,
  siClaudecode,
  siCloudflare,
  siGithub,
  siGithubcopilot,
  siGooglegemini,
  siModelcontextprotocol,
  siReplit,
  siV0,
  siX,
} from 'simple-icons'
import {
  BRAND_AMAZON_SES,
  BRAND_BOLT,
  BRAND_GROK,
  BRAND_LINKEDIN,
  BRAND_LOVABLE,
  BRAND_OPENAI,
  BRAND_REACT_EMAIL,
} from '#ui/constants/brand-art'
import {
  PRODUCT_MARK_COLOR,
  PRODUCT_MARK_PATH,
  PRODUCT_MARK_VIEWBOX,
} from '#ui/constants/product-logo'
import { PRODUCT_NAME, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import type { Brand } from '#ui/types/types/docs'
import { brandOf } from '#ui/lib/brand'

export const BRANDS: Record<string, Brand> = {
  [PRODUCT_SLUG]: {
    path: PRODUCT_MARK_PATH,
    title: PRODUCT_NAME,
    hex: PRODUCT_MARK_COLOR,
    dim: false,
    viewBox: PRODUCT_MARK_VIEWBOX,
  },
  mcp: brandOf(siModelcontextprotocol),
  github: brandOf(siGithub),
  x: brandOf(siX),
  linkedin: BRAND_LINKEDIN,
  'react-email': BRAND_REACT_EMAIL,
  claude: brandOf(siClaude),
  'claude-code': brandOf(siClaudecode),
  'grok-build': BRAND_GROK,
  codex: BRAND_OPENAI,
  chatgpt: BRAND_OPENAI,
  'github-copilot': brandOf(siGithubcopilot),
  'gemini-cli': brandOf(siGooglegemini),
  v0: brandOf(siV0),
  bolt: BRAND_BOLT,
  lovable: BRAND_LOVABLE,
  replit: brandOf(siReplit),
  cloudflare: brandOf(siCloudflare),
  'amazon-ses': BRAND_AMAZON_SES,
}
