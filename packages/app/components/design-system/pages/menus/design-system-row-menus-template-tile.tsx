import type { DesignSystemRowMenusTemplateTileProps } from '@/types/interfaces/design-system-row-menus'
import { Copy, DotsThreeVertical, PaperPlaneTilt, PencilSimple } from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import { DropdownMenuContent, DropdownMenuItem } from '@repo/ui/components/dropdown-menu'
import { IconTile } from '@repo/ui/components/icon-tile'
import { RowDropdownMenu, RowDropdownTrigger } from '@repo/ui/components/row-menu'
import { toast } from '@repo/ui/lib/toast'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function DesignSystemRowMenusTemplateTile({
  template,
}: DesignSystemRowMenusTemplateTileProps) {
  const [open, setOpen] = useState(false)

  return (
    <div
      data-row-menu=""
      data-demo="row-menu"
      className={cn(
        'group/row bg-background flex min-w-0 items-center gap-3 rounded-lg border p-3 transition-hover',
        open && 'border-foreground/30',
      )}
    >
      <IconTile icon={template.icon} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{template.name}</p>
        <p className="text-muted-foreground truncate text-support leading-5">{template.detail}</p>
      </div>
      <RowDropdownMenu open={open} onOpenChange={setOpen}>
        <RowDropdownTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="iconCompact"
            aria-label={`Options for ${template.name}`}
            className="text-muted-foreground hover:text-foreground data-[state=open]:text-foreground shrink-0"
          >
            <DotsThreeVertical />
          </Button>
        </RowDropdownTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem
            className="text-sm"
            onSelect={() =>
              toast.info('Opened in the editor', { description: template.name })
            }
          >
            <PencilSimple className="size-3.5" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-sm"
            onSelect={() =>
              toast.success('Template duplicated', {
                description: `Copy of ${template.name} is in your drafts.`,
              })
            }
          >
            <Copy className="size-3.5" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-sm"
            onSelect={() =>
              toast.success('Test sent', {
                description: `${template.name} is on its way to ada@example.com.`,
              })
            }
          >
            <PaperPlaneTilt className="size-3.5" />
            Send a test
          </DropdownMenuItem>
          
        </DropdownMenuContent>
      </RowDropdownMenu>
    </div>
  )
}
