import type { FormStarterSlug } from '@/ts/forms/FormStarterSlug'

export type FormStarterResource = {
    object: 'form_starter'
    slug: FormStarterSlug
    name: string
    description: string
}