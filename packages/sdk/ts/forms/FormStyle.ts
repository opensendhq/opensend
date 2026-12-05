import type { FormAlign } from '@/ts/forms/FormAlign'
import type { FormFont } from '@/ts/forms/FormFont'
import type { FormLayout } from '@/ts/forms/FormLayout'
import type { FormRadius } from '@/ts/forms/FormRadius'
import type { FormWidth } from '@/ts/forms/FormWidth'

export type FormStyle = {
    accent: string
    background: string
    surface: string
    text: string
    font: FormFont
    radius: FormRadius
    width: FormWidth
    layout: FormLayout
    align: FormAlign
    logoUrl: string | null
}