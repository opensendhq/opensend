import { DesignSystemExample } from '@/components/design-system/design-system-example'
import { ProductLogo } from '@repo/ui/components/product-logo'
import { ProductMark } from '@repo/ui/components/product-mark'

export function DesignSystemProductLogo() {
  return (
    <>
      <DesignSystemExample
        title="Logo"
        uses={['product-logo']}
        note="letters follow the text colour · the mark is the blue tone · mono draws both in the text colour"
        className="bg-background"
        bodyClassName="grid gap-4 p-4 md:grid-cols-2"
      >
        <div className="flex h-40 items-center justify-center rounded-lg border bg-black text-white">
          <ProductLogo label="Product logo on black" className="h-9" />
        </div>
        <div className="flex h-40 items-center justify-center rounded-lg border bg-white text-black">
          <ProductLogo label="Product logo on white" className="h-9" />
        </div>
        <div className="bg-card flex flex-wrap items-end gap-x-10 gap-y-6 rounded-lg border p-6 md:col-span-2">
          <ProductLogo className="h-12" />
          <ProductLogo className="h-9" />
          <ProductLogo className="h-7" />
          <ProductLogo className="h-[22px]" />
          <ProductLogo mono className="text-muted-foreground h-[18px]" />
        </div>
      </DesignSystemExample>
      
      <DesignSystemExample
        title="Mark"
        uses={['product-mark']}
        note="for small spaces: a collapsed sidebar, a tab, an avatar"
        className="bg-background"
        bodyClassName="grid gap-4 p-4 md:grid-cols-2"
      >
        <div className="bg-card flex flex-wrap items-end gap-8 rounded-lg border p-6">
          <ProductMark label="Product mark" className="h-14" />
          <ProductMark className="h-10" />
          <ProductMark className="h-7" />
          <ProductMark className="h-5" />
          <ProductMark className="h-4" />
        </div>
        <div className="bg-card flex flex-wrap items-center gap-4 rounded-lg border p-6">
          <span className="bg-foreground text-background flex size-14 items-center justify-center rounded-2xl">
            <ProductMark mono className="h-7" />
          </span>
          <span className="bg-secondary text-foreground flex size-11 items-center justify-center rounded-xl border">
            <ProductMark className="h-5" />
          </span>
          <span className="bg-foreground text-background flex size-8 items-center justify-center rounded-lg">
            <ProductMark mono className="h-4" />
          </span>
          <span className="text-info-text border-info-border bg-info-surface flex size-11 items-center justify-center rounded-full border">
            <ProductMark mono className="h-5" />
          </span>
        </div>
      </DesignSystemExample>
    </>
  )
}
