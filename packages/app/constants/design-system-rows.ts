import { API_PATHS } from '@repo/api/constants/api-paths'
import { TOKEN_KINDS } from '@repo/ui/constants/docs'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export const DESIGN_SYSTEM_PROPERTY_ROWS: PropertyListItem[] = [
  {
    id: 'address',
    label: 'Server address',
    tokens: [
      { text: 'https://mail.example.com', kind: TOKEN_KINDS.STRING },
      { text: API_PATHS.DASHBOARD_MCP, kind: TOKEN_KINDS.PATH },
    ],
  },
  {
    id: 'value',
    label: 'Value',
    tokens: [
      { text: 'Bearer ', kind: TOKEN_KINDS.KEYWORD },
      { text: 'key_live_...', kind: TOKEN_KINDS.HOLE },
    ],
  },
  { id: 'region', label: 'Region', value: 'Falkenstein' },
]

export const DESIGN_SYSTEM_TILE_BRANDS: string[] = ['claude', 'replit', 'github']
