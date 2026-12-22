import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { BLOG_TOPIC_IDS } from '@/constants/blog-topic-ids'
import {
  DESIGN_SYSTEM_DEFAULT_ALIGNMENT,
  DESIGN_SYSTEM_DEFAULT_FORMATS,
  DESIGN_SYSTEM_DEFAULT_FREQUENCY,
  DESIGN_SYSTEM_DEFAULT_REGION,
  DESIGN_SYSTEM_DEFAULT_TAGS,
  DESIGN_SYSTEM_FREQUENCIES,
  DESIGN_SYSTEM_REGIONS,
  DESIGN_SYSTEM_SLIDER_DEFAULT,
} from '@/constants/design-system'
import { SITE_CONTACT_FIRST_TOPIC, SITE_CONTACT_TOPICS } from '@/constants/site-contact-form'
import { blogTopicLinks, blogTopics } from '@/lib/blog'
import {
  TextAlignCenter,
  TextAlignLeft,
  TextAlignRight,
  TextB,
  TextItalic,
  TextUnderline,
} from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { Checkbox } from '@repo/ui/components/checkbox'
import { ChoiceChips } from '@repo/ui/components/choice-chips'
import { ChoiceLinks } from '@repo/ui/components/choice-links'
import { Label } from '@repo/ui/components/label'
import { RadioGroup, RadioGroupItem } from '@repo/ui/components/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/select'
import { Slider } from '@repo/ui/components/slider'
import { Switch } from '@repo/ui/components/switch'
import { SwitchField } from '@repo/ui/components/switch-field'
import { Toggle } from '@repo/ui/components/toggle'
import { ToggleGroup, ToggleGroupItem } from '@repo/ui/components/toggle-group'
import { useState } from 'react'

export function DesignSystemSelection() {
  const [tracking, setTracking] = useState(true)
  const [digest, setDigest] = useState(false)
  const [volume, setVolume] = useState(DESIGN_SYSTEM_SLIDER_DEFAULT)
  const [topic, setTopic] = useState<string>(SITE_CONTACT_FIRST_TOPIC)

  return (
    <>
      <DesignSystemExample
        title="Checkbox" uses={['checkbox']}
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div className="flex flex-wrap items-center gap-5">
          <Checkbox aria-label="Unchecked" />
          <Checkbox defaultChecked aria-label="Checked" />
          <Checkbox checked="indeterminate" aria-label="Indeterminate" />
          <Checkbox disabled aria-label="Disabled" />
          <Checkbox disabled defaultChecked aria-label="Disabled and checked" />
        </div>
        
      </DesignSystemExample>
      <DesignSystemExample
        title="Radio group" uses={['radio-group']}
        bodyClassName="block max-w-md"
      >
        <RadioGroup defaultValue={DESIGN_SYSTEM_DEFAULT_FREQUENCY} className="gap-3">
          {DESIGN_SYSTEM_FREQUENCIES.map((frequency) => (
            <div key={frequency.value} className="flex items-start gap-2.5">
              <RadioGroupItem
                value={frequency.value}
                id={`design-system-frequency-${frequency.value}`}
                className="mt-0.5"
              />
              <Label
                htmlFor={`design-system-frequency-${frequency.value}`}
                className="grid gap-1 leading-none"
              >
                {frequency.label}
                <span className="text-muted-foreground text-support font-normal leading-4">
                  {frequency.description}
                </span>
              </Label>
            </div>
          ))}
        </RadioGroup>
      </DesignSystemExample>
      <DesignSystemExample
        title="Choice chips"
        uses={['choice-chips']}
        note="<ChoiceChips options value onValueChange> · a radio group as chips, for a form on a public page"
        bodyClassName="block max-w-xl"
      >
        <ChoiceChips
          aria-label="Topic"
          options={SITE_CONTACT_TOPICS.map((entry) => ({
            value: entry.value,
            label: entry.label(),
            icon: entry.icon,
          }))}
          value={topic}
          onValueChange={setTopic}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Choice links"
        uses={['choice-links']}
        note="<ChoiceLinks items value title rel> · the same chips as links, each to a page of its own, as the topics of the blog"
        bodyClassName="block max-w-xl"
      >
        <ChoiceLinks
          title={m['blog.topicsLabel']()}
          items={blogTopicLinks(blogTopics())}
          value={BLOG_TOPIC_IDS.GUIDES}
        />
      </DesignSystemExample>
      <DesignSystemExample
        title="Switch" uses={['switch', 'switch-field']}
        bodyClassName="grid items-start gap-6 md:grid-cols-2"
      >
        <div className="flex flex-wrap items-center gap-5">
          <Switch aria-label="Off" />
          <Switch defaultChecked aria-label="On" />
          <Switch disabled aria-label="Disabled" />
          <Switch disabled defaultChecked aria-label="Disabled and on" />
        </div>
        <div className="grid gap-4">
          <SwitchField
            label="Open tracking"
            hint="Adds a pixel to every message sent from this domain."
            checked={tracking}
            onCheckedChange={setTracking}
          />
          <SwitchField
            label="Weekly digest"
            hint="A summary of delivery every Monday."
            checked={digest}
            onCheckedChange={setDigest}
          />
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Select" uses={['select']}
        note="<Select> sm · md · lg"
        bodyClassName="grid items-end gap-4 md:grid-cols-3"
      >
        <div className="grid gap-2">
          <Label>Region</Label>
          <Select defaultValue={DESIGN_SYSTEM_DEFAULT_REGION}>
            <SelectTrigger size="sm" aria-label="Region">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DESIGN_SYSTEM_REGIONS.map((region) => (
                <SelectItem key={region.value} value={region.value}>
                  {region.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label>With descriptions</Label>
          <Select defaultValue={DESIGN_SYSTEM_DEFAULT_REGION}>
            <SelectTrigger aria-label="Region with descriptions">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DESIGN_SYSTEM_REGIONS.map((region) => (
                <SelectItem
                  key={region.value}
                  value={region.value}
                  description={region.description}
                >
                  {region.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label>Placeholder</Label>
          <Select>
            <SelectTrigger size="lg" aria-label="Pick a region">
              <SelectValue placeholder="Pick a region" />
            </SelectTrigger>
            <SelectContent>
              {DESIGN_SYSTEM_REGIONS.map((region) => (
                <SelectItem key={region.value} value={region.value}>
                  {region.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </DesignSystemExample>
      <DesignSystemExample
        title="Slider" uses={['slider']}
        bodyClassName="block max-w-md"
      >
        <div className="flex items-center gap-4">
          <Slider
            value={volume}
            onValueChange={setVolume}
            max={100}
            step={1}
            thumbLabel="Sampling rate"
          />
          <span className="text-muted-foreground w-10 shrink-0 text-right font-mono text-xs tabular-nums">
            {volume[0]}%
          </span>
        </div>
      </DesignSystemExample>
      <DesignSystemExample title="Toggle" uses={['toggle', 'toggle-group']}>
        <ToggleGroup
          type="multiple"
          defaultValue={DESIGN_SYSTEM_DEFAULT_FORMATS}
          aria-label="Text format"
        >
          <ToggleGroupItem value="bold" aria-label="Bold">
            <TextB />
          </ToggleGroupItem>
          <ToggleGroupItem value="italic" aria-label="Italic">
            <TextItalic />
          </ToggleGroupItem>
          <ToggleGroupItem value="underline" aria-label="Underline">
            <TextUnderline />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          type="single"
          variant="outline"
          defaultValue={DESIGN_SYSTEM_DEFAULT_ALIGNMENT}
          aria-label="Alignment"
        >
          <ToggleGroupItem value="left" aria-label="Align left">
            <TextAlignLeft />
          </ToggleGroupItem>
          <ToggleGroupItem value="center" aria-label="Align centre">
            <TextAlignCenter />
          </ToggleGroupItem>
          <ToggleGroupItem value="right" aria-label="Align right">
            <TextAlignRight />
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          type="multiple"
          variant="chip"
          size="chip"
          defaultValue={DESIGN_SYSTEM_DEFAULT_TAGS}
          aria-label="Events"
        >
          <ToggleGroupItem value="delivered">Delivered</ToggleGroupItem>
          <ToggleGroupItem value="opened">Opened</ToggleGroupItem>
          <ToggleGroupItem value="clicked">Clicked</ToggleGroupItem>
          <ToggleGroupItem value="bounced">Bounced</ToggleGroupItem>
        </ToggleGroup>
        <Toggle variant="outline" aria-label="Bold">
          <TextB />
          Bold
        </Toggle>
      </DesignSystemExample>
    </>
  )
}
