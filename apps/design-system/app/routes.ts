import { type RouteConfig, layout, route } from '@react-router/dev/routes'
import { DESIGN_SYSTEM_APP_PATHS } from '@repo/app/constants/design-system-app-paths'
import { DRAWING_SHEET_PATHS } from '@repo/app/constants/drawing-sheet-paths'

export default [
  route(DRAWING_SHEET_PATHS.BLOG_COVERS, 'cover-sheet.tsx', { id: 'cover-sheet' }),
  route(DRAWING_SHEET_PATHS.SHARE_PICTURES, 'share-sheet.tsx', { id: 'share-sheet' }),
  layout('layout.tsx', { id: 'design-system' }, [
    route(DESIGN_SYSTEM_APP_PATHS.HOME, 'home.tsx', { id: 'design-system-home' }),
    route(DESIGN_SYSTEM_APP_PATHS.PAGE, 'page.tsx', { id: 'design-system-page' }),
    route(DESIGN_SYSTEM_APP_PATHS.ANY, 'page.tsx', { id: 'design-system-not-found' }),
  ]),
] satisfies RouteConfig
