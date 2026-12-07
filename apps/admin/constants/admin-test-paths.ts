import type { AdminTestPaths } from '@/types/interfaces/admin-test-paths'

export const ADMIN_TEST_PATHS: AdminTestPaths = {
  DEEP: '/users/u_1/audit',
  MISSING: '/nowhere',
  MISSING_DEEP: '/auth/more',
  SIGN_IN_SLASH: '/auth/',
  SCRIPT: '/assets/entry.client-abc.js',
  MISSING_SCRIPT: '/assets/gone.js',
}
