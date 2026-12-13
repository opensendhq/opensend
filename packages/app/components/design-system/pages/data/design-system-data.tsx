import { DesignSystemExample } from '@/components/design-system/design-system-example'
import {
  DESIGN_SYSTEM_CODE_SAMPLE,
  DESIGN_SYSTEM_EMAIL_COLUMNS,
  DESIGN_SYSTEM_EMAIL_ROWS,
  DESIGN_SYSTEM_LOG_LINES,
  DESIGN_SYSTEM_PEOPLE,
  DESIGN_SYSTEM_SHELL_SAMPLE,
} from '@/constants/design-system-data'
import { CaretUpDown } from '@phosphor-icons/react'
import { Avatar, AvatarFallback } from '@repo/ui/components/avatar'
import { Button } from '@repo/ui/components/button'
import { Calendar } from '@repo/ui/components/calendar'
import { CodeFigure } from '@repo/ui/components/code-figure'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@repo/ui/components/collapsible'
import { CopyButton } from '@repo/ui/components/copy-button'
import { DataTable } from '@repo/ui/components/data-table'
import { EntityAvatar } from '@repo/ui/components/entity-avatar'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@repo/ui/components/resizable'
import { ScrollArea } from '@repo/ui/components/scroll-area'
import { Separator } from '@repo/ui/components/separator'
import { CODE_LANGUAGES } from '@repo/ui/constants/docs'
import { useMemo, useState } from 'react'

export function DesignSystemData() {
  const designSystemEmailColumns = useMemo(() => DESIGN_SYSTEM_EMAIL_COLUMNS(), [])
  const [day, setDay] = useState<Date | undefined>(undefined)

  return (
    <>
      <DesignSystemExample
        title="Table" uses={['data-table']}
        className="bg-background"
        bodyClassName="block p-4"
      >
        <DataTable
          items={DESIGN_SYSTEM_EMAIL_ROWS}
          columns={designSystemEmailColumns}
          itemKey={(row) => row.id}
          empty={{ title: 'No emails yet' }}
        />
      </DesignSystemExample>
      
      <DesignSystemExample title="Avatar" uses={['avatar', 'entity-avatar']} note="<Avatar> <EntityAvatar kind>">
        <Avatar>
          <AvatarFallback className="text-sm font-medium">AL</AvatarFallback>
        </Avatar>
        <Avatar className="size-8 rounded-full">
          <AvatarFallback className="rounded-full text-support leading-5 font-medium">GH</AvatarFallback>
        </Avatar>
        {DESIGN_SYSTEM_PEOPLE.map((person) => (
          <EntityAvatar key={person.id} id={person.id} name={person.name} className="size-9" />
        ))}
        <EntityAvatar id="example.com" name="Example" kind="org" square className="size-9 rounded-lg" />
        <EntityAvatar id="example.org" name="Example" kind="org" square className="size-9 rounded-lg" />
      </DesignSystemExample>
      <DesignSystemExample
        title="Code" uses={['code-figure']}
        note="<CodeFigure language>"
        className="bg-background"
        bodyClassName="grid items-start gap-4 p-4 lg:grid-cols-2"
      >
        <CodeFigure
          code={DESIGN_SYSTEM_CODE_SAMPLE}
          language={CODE_LANGUAGES.TS}
          caption="send.ts"
          actions={<CopyButton value={DESIGN_SYSTEM_CODE_SAMPLE} reveal={false} />}
        />
        <CodeFigure
          code={DESIGN_SYSTEM_SHELL_SAMPLE}
          language={CODE_LANGUAGES.BASH}
          caption="Terminal"
          actions={<CopyButton value={DESIGN_SYSTEM_SHELL_SAMPLE} reveal={false} />}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Calendar and scroll area" uses={['calendar', 'scroll-area', 'separator']}
        bodyClassName="grid items-start gap-6 md:grid-cols-[auto_minmax(0,1fr)]"
      >
        <Calendar
          mode="single"
          selected={day}
          onSelect={setDay}
          className="bg-background rounded-lg border"
        />
        <div className="bg-background min-w-0 rounded-lg border">
          <p className="px-4 py-2.5 text-sm font-medium">Delivery log</p>
          <Separator />
          <ScrollArea className="h-[264px]">
            <ul className="divide-y">
              {DESIGN_SYSTEM_LOG_LINES.map((line) => (
                <li
                  key={line}
                  className="text-muted-foreground whitespace-pre px-4 py-2 font-mono text-xs"
                >
                  {line}
                </li>
              ))}
            </ul>
          </ScrollArea>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Collapsible and resizable" uses={['collapsible', 'resizable']}
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <Collapsible className="bg-background rounded-lg border">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <p className="text-sm font-medium">Advanced headers</p>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="iconCompact" aria-label="Show the advanced headers">
                <CaretUpDown />
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent>
            <div className="text-muted-foreground grid gap-1.5 border-t px-4 py-3 font-mono text-xs">
              <span>List-Unsubscribe: &lt;mailto:leave@example.com&gt;</span>
              <span>X-Entity-Ref-ID: 8f2c41d0</span>
              <span>Precedence: bulk</span>
            </div>
          </CollapsibleContent>
        </Collapsible>
        <div className="bg-background h-32 overflow-hidden rounded-lg border">
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize={40} minSize={20}>
              <div className="text-muted-foreground flex h-full items-center justify-center text-support leading-5">
                List
              </div>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize={60} minSize={30}>
              <div className="text-muted-foreground flex h-full items-center justify-center border-l text-support leading-5">
                Drag the divider
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </DesignSystemExample>
    </>
  )
}
