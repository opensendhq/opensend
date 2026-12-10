import {
  DASHBOARD_SIGN_IN_INTERNAL,
  DASHBOARD_SIGN_IN_NEXT_PARAM,
} from '@/constants/dashboard-sign-in'
import {
  DASHBOARD_SURFACE_HOME,
  DASHBOARD_SURFACE_ORIGIN,
  DASHBOARD_SURFACE_PATHS,
  SITE_SURFACE_ORIGIN,
} from '@/constants/web-surfaces'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '@repo/api/constants/dashboard-auth'
import {
  ANIMATIONS_ATTRIBUTE,
  ANIMATIONS_KEY,
  ANIMATIONS_OFF,
  KEY_HINTS_ATTRIBUTE,
  KEY_HINTS_KEY,
  KEY_HINTS_OFF,
} from '@repo/ui/constants/generals'
import { THEME_CHOICE_ATTRIBUTE } from '@repo/ui/constants/theme-switch'
import { REDUCED_MOTION_QUERY } from '@repo/ui/constants/ui'

export const DASHBOARD_THEME_STORE: string = 'theme'

export const DASHBOARD_THEME_DARK_COLOR: string = '#0a0a0a'

export const DASHBOARD_THEME_LIGHT_COLOR: string = '#fafafa'

export const DASHBOARD_HYDRATED_ATTRIBUTE: string = 'data-hydrated'

export const DASHBOARD_SCRIPT_ATTRIBUTE: string = 'data-js'

export const DASHBOARD_NO_REDIRECT_PARAM: string = 'noredirect'

export const DASHBOARD_SITE_HREF: string = `${APP_PATHS.HOME}?${DASHBOARD_NO_REDIRECT_PARAM}=1`

export const DASHBOARD_BOOT_REDIRECT: string = [
  "try{var h=location.pathname.replace(/\\/+$/,''),",
  `k=/(^|;\\s*)${DASHBOARD_SIGNED_IN_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE}(;|$)/.test(document.cookie),`,
  "g=function(u){document.documentElement.style.visibility='hidden';location.replace(u)},",
  `n=new URLSearchParams(location.search).get('${DASHBOARD_SIGN_IN_NEXT_PARAM}')||'',`,
  `r=/[?&]${DASHBOARD_NO_REDIRECT_PARAM}(=|&|$)/.test(location.search),`,
  `A=${JSON.stringify(DASHBOARD_SURFACE_ORIGIN)},S=${JSON.stringify(SITE_SURFACE_ORIGIN)},`,
  `P=${JSON.stringify(DASHBOARD_SURFACE_PATHS)},d=false,i=0,`,
  'w=location.pathname+location.search+location.hash;',
  "for(;i<P.length;i++)if(h===P[i]||h.indexOf(P[i]+'/')===0)d=true;",
  'if(d&&A)g(A+w);',
  `else if(!d&&S)g(h===''&&!r?${JSON.stringify(DASHBOARD_SURFACE_HOME)}:S+w);`,
  `else if(h===''&&k&&!r)g(A+'${APP_PATHS.DASHBOARD}');`,
  `else if((h==='${APP_PATHS.DASHBOARD}'||h.indexOf('${APP_PATHS.DASHBOARD}/')===0)&&!k)`,
  `g('${APP_PATHS.DASHBOARD_SIGN_IN}?${DASHBOARD_SIGN_IN_NEXT_PARAM}='+encodeURIComponent(location.pathname+location.search));`,
  `else if(h==='${APP_PATHS.DASHBOARD_SIGN_IN}'&&k)`,
  `g(${DASHBOARD_SIGN_IN_INTERNAL.toString()}.test(n)?n:'${APP_PATHS.DASHBOARD}')`,
  '}catch(e){}',
].join('')

export const DASHBOARD_PREPAINT: string = [
  DASHBOARD_BOOT_REDIRECT,
  `try{var t=localStorage.getItem('${DASHBOARD_THEME_STORE}'),`,
  "s=matchMedia('(prefers-color-scheme:dark)').matches,",
  "d=t==='dark'||(t!=='light'&&s),r=document.documentElement;",
  "r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';",
  `r.setAttribute('${THEME_CHOICE_ATTRIBUTE}',t==='dark'||t==='light'?t:'system');`,
  `r.setAttribute('${DASHBOARD_SCRIPT_ATTRIBUTE}','');`,
  `if(localStorage.getItem('${ANIMATIONS_KEY}')==='${ANIMATIONS_OFF}'||matchMedia('${REDUCED_MOTION_QUERY}').matches)`,
  `r.setAttribute('${ANIMATIONS_ATTRIBUTE}','${ANIMATIONS_OFF}');`,
  `if(localStorage.getItem('${KEY_HINTS_KEY}')==='${KEY_HINTS_OFF}')`,
  `r.setAttribute('${KEY_HINTS_ATTRIBUTE}','${KEY_HINTS_OFF}')}catch(e){}`,
].join('')

export const DASHBOARD_TOOLTIP_SKIP_MS: number = 300

export const DASHBOARD_QUERY_STALE_MS: number = 30_000

export const DASHBOARD_QUERY_RETRIES: number = 1

export const DASHBOARD_SETTLED_CODES: string[] = [
  'UNAUTHORIZED',
  'FORBIDDEN',
  'NOT_FOUND',
  'BAD_REQUEST',
  'CONFLICT',
  'UNPROCESSABLE_CONTENT',
]
