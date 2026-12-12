import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  ArrowSquareOut,
  CaretDown,
  Copy,
  FolderSimple,
  Info,
  PencilSimple,
  ShareNetwork,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@repo/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@repo/ui/components/dropdown-menu'
import { Hint } from '@repo/ui/components/hint'
import { Input } from '@repo/ui/components/input'
import { Label } from '@repo/ui/components/label'
import { MenuActionItem } from '@repo/ui/components/menu-action-item'
import { MoreMenu } from '@repo/ui/components/more-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/popover'
import { STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { POPOVER_ALIGNS, POPOVER_SURFACES } from '@repo/ui/constants/ui'
import { cn } from '@repo/ui/lib/utils'
import { useState } from 'react'

export function DesignSystemMenus() {
  const [tracked, setTracked] = useState(true)

  return (
    <>
      <DesignSystemExample title="Dropdown menu" uses={['dropdown-menu', 'more-menu', 'menu-action-item']}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" data-demo="dropdown">
              Options
              <CaretDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuLabel>mail.example.com</DropdownMenuLabel>
            <DropdownMenuItem>
              <PencilSimple />
              Rename
              <DropdownMenuShortcut keys={['mod', 'e']} />
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Copy />
              Duplicate
              <DropdownMenuShortcut keys={['mod', 'd']} />
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <FolderSimple />
                Move to
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                <DropdownMenuItem>Production</DropdownMenuItem>
                <DropdownMenuItem>Staging</DropdownMenuItem>
                <DropdownMenuItem>Archive</DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem checked={tracked} onCheckedChange={setTracked}>
              Open tracking
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash />
              Delete domain
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <MoreMenu>
          <MenuActionItem icon={ShareNetwork} label="Share" onSelect={() => undefined} />
          <MenuActionItem icon={ArrowSquareOut} label="Open in a new tab" onSelect={() => undefined} />
          <MenuActionItem
            icon={Trash}
            label="Delete"
            variant="destructive"
            reason="Only an owner can delete this."
            onSelect={() => undefined}
          />
        </MoreMenu>
        <MoreMenu iconOnly label="More actions">
          <MenuActionItem icon={Copy} label="Copy the ID" onSelect={() => undefined} />
          <MenuActionItem icon={PencilSimple} label="Rename" onSelect={() => undefined} />
        </MoreMenu>
      </DesignSystemExample>
      
      <DesignSystemExample title="Popover" uses={['popover']} note="<PopoverContent surface>">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" data-demo="popover">
              Edit the sender
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="grid w-72 gap-3">
            <div>
              <p className="text-sm font-medium">Sender name</p>
              <p className="text-muted-foreground mt-0.5 text-support leading-5">
                Shown beside the address in the inbox.
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="design-system-sender">Name</Label>
              <Input
                id="design-system-sender"
                size="sm"
                placeholder="Ada from Support"
                defaultValue="Ada from Support"
              />
            </div>
          </PopoverContent>
        </Popover>
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" data-demo="popover-edge">
              With a hard edge
            </Button>
          </PopoverTrigger>
          <PopoverContent
            surface={POPOVER_SURFACES.EDGE}
            align={POPOVER_ALIGNS.START}
            className="w-72"
          >
            <p className={cn(STRIP_LABEL_CLASS, 'flex min-h-10 items-center border-b px-4')}>
              On the site
            </p>
            <p className="text-muted-foreground px-4 py-3 text-support leading-5">
              The edge of a tag and a sticker, for what opens over a public page.
            </p>
          </PopoverContent>
        </Popover>
      </DesignSystemExample>
      <DesignSystemExample title="Tooltip" uses={['hint', 'tooltip']} note="<Hint label keys variant>">
        <Hint label="Copy the address">
          <Button variant="outline" size="icon" aria-label="Copy the address" data-demo="hint">
            <Copy />
          </Button>
        </Hint>
        <Hint label="Search" keys={['mod', 'k']}>
          <Button variant="outline">With a shortcut</Button>
        </Hint>
        <Hint
          variant="detail"
          side="right"
          label={
            <>
              <span className="font-medium">Soft bounce</span>
              <span className="opacity-80">The mailbox was full. We retry for 72 hours.</span>
            </>
          }
        >
          <Button variant="ghost">
            <Info />
            With detail
          </Button>
        </Hint>
      </DesignSystemExample>
    </>
  )
}
