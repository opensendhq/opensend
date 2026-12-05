export type PayAsYouGoSwitchResource = {
    object: 'pay_as_you_go_switch'
    enabled: boolean
    suspended: boolean
    activating: boolean
    checkoutUrl: string | null
}