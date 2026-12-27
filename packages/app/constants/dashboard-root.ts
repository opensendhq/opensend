import {
  DASHBOARD_HANDOVER_PATHS,
  DASHBOARD_SIGN_IN_SURFACE_PATHS,
  DASHBOARD_SURFACE_ORIGIN,
  DASHBOARD_SURFACE_PATHS,
  SITE_SURFACE_ORIGIN,
  SURFACE_LEADING_SLASHES,
} from '@/constants/web-surfaces'
import {
  ANIMATIONS_ATTRIBUTE,
  ANIMATIONS_KEY,
  ANIMATIONS_OFF,
  KEY_HINTS_ATTRIBUTE,
  KEY_HINTS_KEY,
  KEY_HINTS_OFF,
} from '@repo/ui/constants/generals'
import {
  DASHBOARD_SIGNED_IN_COOKIE,
  DASHBOARD_SIGNED_IN_VALUE,
} from '@repo/api/constants/dashboard-auth'
import { DASHBOARD_HOME_PATH, DASHBOARD_SIGN_IN_NEXT_PARAM } from '@/constants/dashboard-gate'
import { DASHBOARD_SIGN_IN_INTERNAL } from '@/constants/dashboard-sign-in'
import { THEME_CHOICE_ATTRIBUTE } from '@repo/ui/constants/theme-switch'
import { REDUCED_MOTION_QUERY } from '@repo/ui/constants/ui'
import { SERVES_DASHBOARD } from '@repo/ui/constants/urls'
import { APP_PATHS } from '@repo/api/constants/app-paths'

export const DASHBOARD_THEME_STORE: string = 'theme'

export const DASHBOARD_THEME_DARK_COLOR: string = '#0a0a0a'

export const DASHBOARD_THEME_LIGHT_COLOR: string = '#fafafa'

export const DASHBOARD_HYDRATED_ATTRIBUTE: string = 'data-hydrated'

export const DASHBOARD_SCRIPT_ATTRIBUTE: string = 'data-js'

export const DASHBOARD_NO_REDIRECT_PARAM: string = 'noredirect'

export const DASHBOARD_SITE_HREF: string = `${APP_PATHS.HOME}?${DASHBOARD_NO_REDIRECT_PARAM}=1`

export const DASHBOARD_PAYMENT_TOKEN_PARAM: string = 'customer_session_token'

export const DASHBOARD_BOOT_TOKEN_DROPPED: string = [
  `try{var T='${DASHBOARD_PAYMENT_TOKEN_PARAM}',u=new URL(location.href);`,
  "if(u.searchParams.has(T)){u.searchParams.delete(T);history.replaceState(history.state,'',u)}}catch(e){}",
].join('')

export const DASHBOARD_BOOT_REDIRECT: string = [
  "try{var h=location.pathname.replace(/\\/+$/,''),",
  `k=/(^|;\\s*)${DASHBOARD_SIGNED_IN_COOKIE}=${DASHBOARD_SIGNED_IN_VALUE}(;|$)/.test(document.cookie),`,
  "g=function(u){document.documentElement.style.visibility='hidden';location.replace(u)},",
  `n=new URLSearchParams(location.search).get('${DASHBOARD_SIGN_IN_NEXT_PARAM}')||'',`,
  `r=/[?&]${DASHBOARD_NO_REDIRECT_PARAM}(=|&|$)/.test(location.search),`,
  `D=${JSON.stringify(SERVES_DASHBOARD)},A=${JSON.stringify(DASHBOARD_SURFACE_ORIGIN)},`,
  `S=${JSON.stringify(SITE_SURFACE_ORIGIN)},L=${JSON.stringify(APP_PATHS.DASHBOARD_LEGACY)},`,
  `P=${JSON.stringify(DASHBOARD_SURFACE_PATHS)},O=${JSON.stringify(DASHBOARD_SIGN_IN_SURFACE_PATHS)},`,
  `H=${JSON.stringify(DASHBOARD_HANDOVER_PATHS)},q=location.search+location.hash,`,
  "m=function(l){for(var i=0;i<l.length;i++)if(h===l[i]||h.indexOf(l[i]+'/')===0)return true;return false};",
  `if(h===L||h.indexOf(L+'/')===0)g((D?'':A)+(h.slice(L.length).replace(${SURFACE_LEADING_SLASHES.toString()},'/')||'/')+q);`,
  "else if(D){if(h!==''&&!m(P)){if(S)g(S+location.pathname+q)}",
  `else if(!m(O)&&!k)g('${APP_PATHS.DASHBOARD_SIGN_IN}?${DASHBOARD_SIGN_IN_NEXT_PARAM}='+encodeURIComponent(location.pathname+location.search));`,
  `else if(h==='${APP_PATHS.DASHBOARD_SIGN_IN}'&&k)g(${DASHBOARD_SIGN_IN_INTERNAL.toString()}.test(n)?n:'${APP_PATHS.DASHBOARD}');`,
  `else if(h==='')history.replaceState(history.state,'','${DASHBOARD_HOME_PATH}'+q)}`,
  'else if(A&&m(H))g(A+location.pathname+q);',
  "else if(A&&h===''&&k&&!r)g(A+'/')",
  '}catch(e){}',
].join('')

export const DASHBOARD_PREPAINT: string = [
  DASHBOARD_BOOT_TOKEN_DROPPED,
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
