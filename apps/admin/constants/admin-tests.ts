import type { AdminTestAccount, AdminTestAnswer } from '@/types/interfaces/admin-tests'
import type { AdminHeaders } from '@/types/types/admin'
import { ADMIN_API_PATHS } from '@repo/api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'

export const ADMIN_TEST_ENV: string = 'VITE_PUBLIC_ADMIN_BACKEND_URL'

export const ADMIN_TEST_API: string = 'https://api-adm.example.test'

export const ADMIN_TEST_PANEL: string = 'https://adm.example.test'

export const ADMIN_TEST_CALL_URL: string = `${ADMIN_TEST_API}${ADMIN_API_PATHS.SESSION}`

export const ADMIN_TEST_SEARCH: string = '?range=week&q=a%20b&tags=x,y'

export const ADMIN_TEST_HASH: string = '#row-3'

export const ADMIN_TEST_HOUR_MS: number = 3_600_000

export const ADMIN_TEST_FLUSH_TURNS: number = 200

export const ADMIN_TEST_PENDING: symbol = Symbol('pending')

export const ADMIN_TEST_JSON: string = 'application/json'

export const ADMIN_TEST_HTML: string = 'text/html; charset=utf-8'

export const ADMIN_TEST_CONTENT_TYPE: string = 'content-type'

export const ADMIN_TEST_ACCESS_PAGE: string =
  '<html><body>Sign in with Cloudflare Access</body></html>'

export const ADMIN_TEST_RAW_MESSAGE: string = 'The Worker said this in its own words.'

export const ADMIN_TEST_PASSED: AdminHeaders = {
  [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.PASSED_VALUE,
}

export const ADMIN_TEST_JSON_PASSED: AdminHeaders = {
  [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON,
  [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.PASSED_VALUE,
}

export const ADMIN_TEST_MAYBE_MARK: string = 'maybe'

export const ADMIN_TEST_UNMARKED: AdminTestAnswer[] = [
  { body: '<html>Bad gateway</html>', status: 502, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML } },
  { body: '<html>Forbidden</html>', status: 403, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML } },
  { body: '<html>Welcome</html>', status: 200, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_HTML } },
  { body: '{"email":"ada@example.test"}', status: 200, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON } },
  { body: '{"error":{"code":"admin_not_found"}}', status: 404, headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON } },
  { body: null, status: 204, headers: {} },
  {
    body: '{}',
    status: 200,
    headers: { [ADMIN_TEST_CONTENT_TYPE]: ADMIN_TEST_JSON, [ADMIN_ACCESS.MARK_HEADER]: ADMIN_TEST_MAYBE_MARK },
  },
]

export const ADMIN_TEST_MARKED: AdminTestAnswer[] = [
  { body: null, status: 204, headers: ADMIN_TEST_PASSED },
  { body: 'ok', status: 200, headers: { 'content-type': 'text/plain', ...ADMIN_TEST_PASSED } },
  { body: '<html>Oops</html>', status: 500, headers: { 'content-type': 'text/html', ...ADMIN_TEST_PASSED } },
]

export const ADMIN_TEST_UNMARKED_401_MARKS: AdminHeaders[] = [
  {},
  { [ADMIN_ACCESS.MARK_HEADER]: ADMIN_TEST_MAYBE_MARK },
]

export const ADMIN_TEST_ADA: AdminTestAccount = { email: 'ada@example.test', name: 'Ada' }

export const ADMIN_TEST_TYPED_ADDRESS: string = '  Ada@Example.TEST '

export const ADMIN_TEST_BAD_ADDRESSES: string[] = ['', 'ada', 'ada@', 'ada@example', 'a b@example.test']

export const ADMIN_TEST_CODE: string = '123456'

export const ADMIN_TEST_UNKNOWN_KEY: string = 'errors.admin.notInTheCatalog'

export const ADMIN_TEST_SIGNED_OUT: string = ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT

export const ADMIN_TEST_SHELL: string = '<!DOCTYPE html><html><body>shell</body></html>'

export const ADMIN_TEST_SCRIPT: string = 'console.log(1)'

export const ADMIN_TEST_METHODS_REFUSED: string[] = ['POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH']
