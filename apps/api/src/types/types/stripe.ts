import type {
  StripeInvoiceStatuses,
  StripeStage,
  StripeTaxModes,
} from '#api/types/interfaces/stripe'
import type { Stripe } from 'stripe'

export type StripeClient = Stripe

export type StripeAccount = Stripe.Account

export type StripeSubscription = Stripe.Subscription

export type StripeSubscriptionItem = Stripe.SubscriptionItem

export type StripeSchedule = Stripe.SubscriptionSchedule

export type StripeSchedulePhase = Stripe.SubscriptionSchedule.Phase

export type StripeCustomer = Stripe.Customer

export type StripeCharge = Stripe.Charge

export type StripeInvoice = Stripe.Invoice

export type StripeInvoiceLine = Stripe.InvoiceLineItem

export type StripePaymentIntent = Stripe.PaymentIntent

export type StripeCard = Stripe.PaymentMethod

export type StripeInvoiceStatus = StripeInvoiceStatuses[keyof StripeInvoiceStatuses]

export type StripeCheckoutParams = Stripe.Checkout.SessionCreateParams

export type StripePaymentMethod = Stripe.Checkout.SessionCreateParams.AllowedPaymentMethodType

export type StripeLookParams = Stripe.Checkout.SessionCreateParams.BrandingSettings

export type StripePage = Stripe.Checkout.Session

export type StripeUpdateParams = Stripe.SubscriptionUpdateParams

export type StripeUpdateItem = Stripe.SubscriptionUpdateParams.Item

export type StripeCancelParams = Pick<Stripe.SubscriptionUpdateParams, 'cancel_at'>

export type StripePhaseParams = Stripe.SubscriptionScheduleUpdateParams.Phase

export type StripePhaseItem = Stripe.SubscriptionScheduleUpdateParams.Phase.Item

export type StripePhaseDiscount = Stripe.SubscriptionScheduleUpdateParams.Phase.Discount

export type StripeHeldDiscount = Stripe.SubscriptionSchedule.Phase.Discount

export type StripeScheduleParams = Stripe.SubscriptionScheduleUpdateParams

export type StripeStep = () => Promise<StripeInvoice | null>

export type StripeEndParams = Stripe.SubscriptionCancelParams

export type StripePriceParams = Stripe.PriceCreateParams

export type StripeProductParams = Stripe.ProductCreateParams

export type StripeMeterParams = Stripe.Billing.MeterCreateParams

export type StripePortalParams = Stripe.BillingPortal.ConfigurationCreateParams

export type StripeTaxMode = StripeTaxModes[keyof StripeTaxModes]

export type StripeRehearsalPlay = (stage: StripeStage) => Promise<void>
