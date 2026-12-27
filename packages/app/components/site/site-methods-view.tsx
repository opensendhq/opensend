import { HOMEPAGE_CODE_CHIP_CLASS } from '@/constants/homepage'
import { DOCS_FACES } from '@/constants/docs'
import { docsFaceMethodPath } from '@/constants/docs-faces'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { docsMethodPath, docsResourcePath } from '@/constants/docs-nav'
import { SITE_METHOD_CELL_CLASS, SITE_METHOD_HEAD_CLASS } from '@/constants/site'
import type { SiteMethodsProps } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { MethodTag } from '@repo/ui/components/method-tag'
import { MoreLink } from '@repo/ui/components/more-link'
import {
  TABLE_FRAME_CLASS,
  TABLE_HEAD_ROW_CLASS,
  TABLE_RAISED_CELL_CLASS,
  TABLE_ROW_CLASS,
  TABLE_ROW_LINKED_CLASS,
} from '@repo/ui/constants/tones'
import { DATA_TABLE_ROW_LINK_CLASS, EASED_UNDERLINE_CLASS } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { Link } from 'react-router'

export function SiteMethodsView({ resources, className }: SiteMethodsProps) {
  const listed = DOCS_RESOURCES.filter((resource) => resources.includes(resource.id))
  const first = listed[0]

  return (
    <div className={cn('grid min-w-0 gap-4', className)}>
      <div className={cn(TABLE_FRAME_CLASS, 'overflow-x-auto')}>
        <table
          aria-label={m['site.kit.methodsTable']()}
          className="w-full min-w-[44rem] border-collapse text-sm"
        >
          <thead>
            <tr className={TABLE_HEAD_ROW_CLASS}>
              <th scope="col" className={SITE_METHOD_HEAD_CLASS}>
                {m['site.kit.headMethod']()}
              </th>
              <th scope="col" className={SITE_METHOD_HEAD_CLASS}>
                {m['site.kit.headRest']()}
              </th>
              <th scope="col" className={SITE_METHOD_HEAD_CLASS}>
                {m['site.kit.headTool']()}
              </th>
              <th scope="col" className={SITE_METHOD_HEAD_CLASS}>
                {m['site.kit.headCommand']()}
              </th>
            </tr>
          </thead>
          <tbody>
            {listed.flatMap((resource) =>
              resource.methods.map((method) => (
                <tr key={method.name} className={cn(TABLE_ROW_CLASS, TABLE_ROW_LINKED_CLASS)}>
                  <td className={SITE_METHOD_CELL_CLASS}>
                    <Link
                      to={docsMethodPath(resource.id, method.call)}
                      className={cn(
                        'text-foreground font-medium',
                        EASED_UNDERLINE_CLASS,
                        DATA_TABLE_ROW_LINK_CLASS,
                      )}
                    >
                      {method.title}
                    </Link>
                  </td>
                  <td className={SITE_METHOD_CELL_CLASS}>
                    <span className="flex items-center gap-2 font-mono text-xs">
                      <MethodTag method={method.verb} size="bar" decorative={false} />{' '}
                      <span className="text-muted-foreground">{method.path}</span>
                    </span>
                  </td>
                  <td className={cn(SITE_METHOD_CELL_CLASS, TABLE_RAISED_CELL_CLASS)}>
                    {method.tool ? (
                      <Link
                        to={docsFaceMethodPath(DOCS_FACES.MCP, resource.id, method.call)}
                        className="no-underline"
                      >
                        <code className={cn(HOMEPAGE_CODE_CHIP_CLASS, 'hover:text-foreground')}>
                          {method.tool}
                        </code>
                      </Link>
                    ) : null}
                  </td>
                  <td className={cn(SITE_METHOD_CELL_CLASS, TABLE_RAISED_CELL_CLASS, 'font-mono text-xs')}>
                    {method.command ? (
                      <Link
                        to={docsFaceMethodPath(DOCS_FACES.CLI, resource.id, method.call)}
                        className="text-muted-foreground hover:text-foreground no-underline"
                      >
                        {method.command}
                      </Link>
                    ) : null}
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
      {first ? (
        <MoreLink to={docsResourcePath(first.id)} className="justify-self-start">
          {m['site.kit.openReference']()}
        </MoreLink>
      ) : null}
    </div>
  )
}
