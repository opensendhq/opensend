import type { DashboardSiteTemplates } from '@repo/api/types/interfaces/dashboard-site-templates'

export const SITE_TEMPLATES: DashboardSiteTemplates = {
  "looks": [
    "minimal",
    "modern",
    "bold",
    "classic",
    "dark",
    "soft"
  ],
  "categories": [
    "account",
    "commerce",
    "notify",
    "marketing",
    "events",
    "hospitality",
    "health",
    "education",
    "real-estate",
    "nonprofit",
    "travel",
    "recruiting",
    "community"
  ],
  "items": [
    {
      "id": "invite-teammate",
      "name": "Team invitation",
      "description": "An invitation that names the inviter and the role being offered.",
      "category": "account",
      "subject": "{{inviterName}} invited you to {{workspaceName}}",
      "preview": "{{inviterName}} invited you to {{workspaceName}}",
      "style": "minimal",
      "variables": [
        {
          "name": "inviterName",
          "label": "Inviter name",
          "kind": "text",
          "default": null
        },
        {
          "name": "inviterEmail",
          "label": "Inviter email",
          "kind": "text",
          "default": null
        },
        {
          "name": "workspaceName",
          "label": "Workspace name",
          "kind": "text",
          "default": null
        },
        {
          "name": "roleName",
          "label": "Role",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Accept link",
          "kind": "url",
          "default": null
        },
        {
          "name": "expiryDays",
          "label": "Expires in (days)",
          "kind": "text",
          "default": "7"
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because somebody invited you."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Join {{workspaceName}}\n\n{{inviterName}} ({{inviterEmail}}) invited you to join {{workspaceName}} as {{roleName}}.\n\nAccept invitation {{actionUrl}}\n\nThis invitation expires in 7 days. If you were not expecting it, you can ignore this. Nothing is shared with you until you accept.\n\nYou are receiving this because somebody invited you."
    },
    {
      "id": "welcome",
      "name": "Welcome",
      "description": "A signup welcome with a wordmark, short greeting, one primary call-to-action and a plain sign-off.",
      "category": "account",
      "subject": "Welcome to {{productName}}",
      "preview": "Your {{productName}} account is ready",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": "OpenSend"
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": "there"
        },
        {
          "name": "getStartedUrl",
          "label": "Get started link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "OpenSend\n\nWelcome to OpenSend\n\nHey there,\n\nYour account is set up. One step left: confirm this address, and your workspace is ready to use.\n\nGet started {{getStartedUrl}}\n\nOr paste this link into your browser: {{getStartedUrl}}\n\nIf you did not sign up, you can ignore this message and nothing further happens.\n\nThe OpenSend team\n\nYou are getting this because this address was used to create a OpenSend account."
    },
    {
      "id": "password-reset",
      "name": "Password reset",
      "description": "A plain, single-action security email with a reset button, a pasteable fallback link, and an explicit expiry-and-ignore line.",
      "category": "account",
      "subject": "Reset your {{productName}} password",
      "preview": "Reset your {{productName}} password",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": "OpenSend"
        },
        {
          "name": "resetUrl",
          "label": "Password reset link",
          "kind": "url",
          "default": null
        },
        {
          "name": "firstName",
          "label": "Recipient first name",
          "kind": "text",
          "default": "there"
        },
        {
          "name": "expiryMinutes",
          "label": "Minutes until the link expires",
          "kind": "text",
          "default": "60"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "OpenSend\n\nReset your password\n\nHi there,\n\nUse the button below to choose a new password for your OpenSend account.\n\nChoose a new password {{resetUrl}}\n\nOr paste this link into your browser: {{resetUrl}}\n\nThis link expires in 60 minutes and can be used once. If you did not ask to reset your password, ignore this email and nothing will change.\n\nSent because a password reset was requested for this address. Nobody at OpenSend will ever ask you for this link."
    },
    {
      "id": "welcome-card",
      "name": "Welcome card",
      "description": "A first message after signup, with one primary action.",
      "category": "account",
      "subject": "Welcome to {{productName}}",
      "preview": "Your {{productName}} account is ready",
      "style": "minimal",
      "variables": [
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": null
        },
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Button link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you created an account."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Welcome, {{firstName}}\n\nYour {{productName}} account is ready. There is nothing left to set up. Open it whenever you like and pick up where the tour left off.\n\nOpen {{productName}} {{actionUrl}}\n\nIf the button does not work, paste this into your browser: {{actionUrl}}\n\nYou are receiving this because you created an account."
    },
    {
      "id": "verify-code",
      "name": "Verification code",
      "description": "A one-time code, set large enough to read off a second screen.",
      "category": "account",
      "subject": "Your {{productName}} verification code",
      "preview": "Your {{productName}} verification code",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "code",
          "label": "The code",
          "kind": "text",
          "default": null
        },
        {
          "name": "expiryMinutes",
          "label": "Expires in (minutes)",
          "kind": "text",
          "default": "10"
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because somebody asked to sign in."
        }
      ],
      "kinds": [
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Confirm your email\n\nEnter this code to finish signing in to {{productName}}. It expires in 10 minutes.\n\n{{code}}\n\nIf you did not ask for this, nothing has happened yet and you can ignore this message, because the code is useless on its own.\n\nYou are receiving this because somebody asked to sign in."
    },
    {
      "id": "magic-link",
      "name": "Magic link",
      "description": "Passwordless sign-in, with the link printed as well as linked.",
      "category": "account",
      "subject": "Your sign-in link for {{productName}}",
      "preview": "Your sign-in link for {{productName}}",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Sign-in link",
          "kind": "url",
          "default": null
        },
        {
          "name": "expiryMinutes",
          "label": "Expires in (minutes)",
          "kind": "text",
          "default": "15"
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because somebody asked to sign in."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Sign in to {{productName}}\n\nUse the button below to sign in. The link works once and expires in 15 minutes.\n\nSign in {{actionUrl}}\n\nOr paste this into your browser: {{actionUrl}}\n\nIf you did not ask to sign in, you can ignore this. Nobody can use the link but you.\n\nYou are receiving this because somebody asked to sign in."
    },
    {
      "id": "reset-password",
      "name": "Password reset card",
      "description": "A reset link, and a plain statement that nothing has changed yet.",
      "category": "account",
      "subject": "Reset your {{productName}} password",
      "preview": "Reset your {{productName}} password",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "email",
          "label": "Account email",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Reset link",
          "kind": "url",
          "default": null
        },
        {
          "name": "expiryMinutes",
          "label": "Expires in (minutes)",
          "kind": "text",
          "default": "60"
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because a password reset was requested."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Reset your password\n\nSomeone asked to reset the password for {{email}}. Use the button below to choose a new one. It expires in 60 minutes.\n\nChoose a new password {{actionUrl}}\n\nOr paste this into your browser: {{actionUrl}}\n\nIf this was not you, your password has not changed and no action is needed. The link above is the only way to change it, and only you have it.\n\nYou are receiving this because a password reset was requested."
    },
    {
      "id": "security-alert",
      "name": "New sign-in",
      "description": "A sign-in notice with the detail needed to recognise yourself.",
      "category": "account",
      "subject": "New sign-in to your {{productName}} account",
      "preview": "New sign-in to your {{productName}} account",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "when",
          "label": "When",
          "kind": "text",
          "default": null
        },
        {
          "name": "device",
          "label": "Device",
          "kind": "text",
          "default": null
        },
        {
          "name": "location",
          "label": "Approximate place",
          "kind": "text",
          "default": "Unknown"
        },
        {
          "name": "actionUrl",
          "label": "Secure account link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because it affects your account security."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "New sign-in\n\nYour {{productName}} account was signed in to. If this was you, there is nothing to do.\n\nWhen\n\n{{when}}\n\nDevice\n\n{{device}}\n\nNear\n\nUnknown\n\nIf it was not you, secure the account now. This link signs out every other session.\n\nSecure my account {{actionUrl}}\n\nYou are receiving this because it affects your account security."
    },
    {
      "id": "order-shipped",
      "name": "Order shipped",
      "description": "A shipping notification with the order number, carrier and estimated delivery in a bordered details table, plus a tracking button.",
      "category": "commerce",
      "subject": "Your order {{orderId}} has shipped",
      "preview": "Order {{orderId}} has shipped. Track it any time.",
      "style": "minimal",
      "variables": [
        {
          "name": "storeName",
          "label": "Store name",
          "kind": "text",
          "default": "Northwind Supply"
        },
        {
          "name": "supportUrl",
          "label": "Delivery help page",
          "kind": "url",
          "default": "https://example.com/help/delivery"
        },
        {
          "name": "companyAddress",
          "label": "Postal address",
          "kind": "text",
          "default": "Northwind Supply, 128 Wharf Road, London N1 7GN"
        },
        {
          "name": "orderId",
          "label": "Order number",
          "kind": "text",
          "default": null
        },
        {
          "name": "trackingUrl",
          "label": "Tracking link",
          "kind": "url",
          "default": null
        },
        {
          "name": "carrier",
          "label": "Carrier name",
          "kind": "text",
          "default": "the carrier"
        },
        {
          "name": "eta",
          "label": "Estimated delivery",
          "kind": "text",
          "default": "3 to 5 business days"
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": "there"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Hr",
        "Link",
        "Row",
        "Text"
      ],
      "text": "Northwind Supply\n\nYour order is on the way\n\nHi there, order {{orderId}} has left the warehouse and is with the carrier. Everything you ordered is in this one shipment.\n\nOrdered\n\nShipped\n\nOut for delivery\n\nDelivered\n\nOrder number\n\n{{orderId}}\n\nCarrier\n\nthe carrier\n\nEstimated delivery\n\n3 to 5 business days\n\nTrack this shipment {{trackingUrl}}\n\n----------------------------------------\n\nTracking can take a few hours to update after the first scan. If the parcel has not arrived by 3 to 5 business days, or it turns up damaged, reply to this email and we will chase the carrier or send a replacement.\n\nDelivery and returns https://example.com/help/delivery\n\nNorthwind Supply, 128 Wharf Road, London N1 7GN"
    },
    {
      "id": "invoice-receipt",
      "name": "Receipt",
      "description": "A payment receipt with the amount charged, the line details, and a link to the full invoice.",
      "category": "commerce",
      "subject": "Your receipt from {{companyName}}: {{amount}}",
      "preview": "Receipt for {{amount}}: {{description}}",
      "style": "minimal",
      "variables": [
        {
          "name": "companyName",
          "label": "Company name",
          "kind": "text",
          "default": "OpenSend"
        },
        {
          "name": "companyAddress",
          "label": "Postal address",
          "kind": "text",
          "default": "548 Market Street, San Francisco, CA 94104"
        },
        {
          "name": "supportUrl",
          "label": "Billing support link",
          "kind": "url",
          "default": "mailto:billing@example.com"
        },
        {
          "name": "amount",
          "label": "Amount charged",
          "kind": "text",
          "default": null
        },
        {
          "name": "invoiceUrl",
          "label": "Invoice link",
          "kind": "url",
          "default": null
        },
        {
          "name": "description",
          "label": "What was billed",
          "kind": "text",
          "default": "Pro plan, monthly"
        },
        {
          "name": "chargedOn",
          "label": "Charge date",
          "kind": "text",
          "default": "Today"
        },
        {
          "name": "last4",
          "label": "Card last four digits",
          "kind": "text",
          "default": "0000"
        },
        {
          "name": "firstName",
          "label": "Recipient first name",
          "kind": "text",
          "default": "there"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Hr",
        "Link",
        "Row",
        "Text"
      ],
      "text": "OpenSend · Receipt\n\nPayment received\n\nHi there, we charged your card and your account is paid up. Nothing else is needed from you.\n\nPro plan, monthly\n\n{{amount}}\n\nAmount charged\n\n{{amount}}\n\nCharged on\n\nToday\n\nPayment method\n\nCard ending 0000\n\nView invoice {{invoiceUrl}}\n\nThe invoice link opens a full breakdown you can download for your records.\n\n----------------------------------------\n\nIf you do not recognise this charge, tell us and we will look into it the same day.\n\nContact billing support mailto:billing@example.com\n\nOpenSend · 548 Market Street, San Francisco, CA 94104"
    },
    {
      "id": "receipt",
      "name": "Order receipt",
      "description": "An order confirmation with up to three line items and a total.",
      "category": "commerce",
      "subject": "Your {{merchantName}} order {{orderNumber}}",
      "preview": "Your {{merchantName}} order {{orderNumber}}",
      "style": "minimal",
      "variables": [
        {
          "name": "merchantName",
          "label": "Store name",
          "kind": "text",
          "default": null
        },
        {
          "name": "orderNumber",
          "label": "Order number",
          "kind": "text",
          "default": null
        },
        {
          "name": "orderDate",
          "label": "Order date",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemName1",
          "label": "Item 1",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemPrice1",
          "label": "Price 1",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemName2",
          "label": "Item 2",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemPrice2",
          "label": "Price 2",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemName3",
          "label": "Item 3",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemPrice3",
          "label": "Price 3",
          "kind": "text",
          "default": null
        },
        {
          "name": "orderTotal",
          "label": "Total",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Order link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you placed an order."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Thanks for your order\n\nOrder {{orderNumber}}, placed {{orderDate}}. We will email again when it ships.\n\n{{itemName1}}\n\n{{itemPrice1}}\n\n{{itemName2}}\n\n{{itemPrice2}}\n\n{{itemName3}}\n\n{{itemPrice3}}\n\nTotal\n\n{{orderTotal}}\n\nView your order {{actionUrl}}\n\nYou are receiving this because you placed an order."
    },
    {
      "id": "invoice",
      "name": "Invoice",
      "description": "An invoice notice with the amount and due date in the body.",
      "category": "commerce",
      "subject": "Invoice {{invoiceNumber}} from {{merchantName}}",
      "preview": "Invoice {{invoiceNumber}} from {{merchantName}}",
      "style": "minimal",
      "variables": [
        {
          "name": "merchantName",
          "label": "Business name",
          "kind": "text",
          "default": null
        },
        {
          "name": "invoiceNumber",
          "label": "Invoice number",
          "kind": "text",
          "default": null
        },
        {
          "name": "issueDate",
          "label": "Issued",
          "kind": "text",
          "default": null
        },
        {
          "name": "dueDate",
          "label": "Due",
          "kind": "text",
          "default": null
        },
        {
          "name": "amountDue",
          "label": "Amount due",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "View and pay link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you have an account with us."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Invoice {{invoiceNumber}}\n\nFrom {{merchantName}}. Due {{dueDate}}.\n\nInvoice\n\n{{invoiceNumber}}\n\nIssued\n\n{{issueDate}}\n\nDue\n\n{{dueDate}}\n\nAmount due\n\n{{amountDue}}\n\nView and pay {{actionUrl}}\n\nAlready paid? Then this crossed with your payment and no action is needed.\n\nYou are receiving this because you have an account with us."
    },
    {
      "id": "shipping-update",
      "name": "Shipping update",
      "description": "A dispatch notice with the tracking number set in mono.",
      "category": "commerce",
      "subject": "Your {{merchantName}} order is on its way",
      "preview": "Your {{merchantName}} order is on its way",
      "style": "minimal",
      "variables": [
        {
          "name": "merchantName",
          "label": "Store name",
          "kind": "text",
          "default": null
        },
        {
          "name": "orderNumber",
          "label": "Order number",
          "kind": "text",
          "default": null
        },
        {
          "name": "carrierName",
          "label": "Carrier",
          "kind": "text",
          "default": null
        },
        {
          "name": "trackingNumber",
          "label": "Tracking number",
          "kind": "text",
          "default": null
        },
        {
          "name": "estimatedDelivery",
          "label": "Estimated delivery",
          "kind": "text",
          "default": "shortly"
        },
        {
          "name": "shipTo",
          "label": "Shipping to",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Tracking link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you placed an order."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "On its way\n\nOrder {{orderNumber}} has left us with {{carrierName}}. Expected around shortly. Carriers revise this, so treat it as a guide.\n\nOrdered\n\nShipped\n\nOut for delivery\n\nDelivered\n\nCarrier\n\n{{carrierName}}\n\nTracking\n\n{{trackingNumber}}\n\nGoing to\n\n{{shipTo}}\n\nTrack this parcel {{actionUrl}}\n\nYou are receiving this because you placed an order."
    },
    {
      "id": "trial-ending",
      "name": "Trial ending",
      "description": "A trial reminder that says what actually happens on the day.",
      "category": "commerce",
      "subject": "Your {{productName}} trial ends {{endDate}}",
      "preview": "Your {{productName}} trial ends {{endDate}}",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "endDate",
          "label": "End date",
          "kind": "text",
          "default": null
        },
        {
          "name": "daysLeft",
          "label": "Days left",
          "kind": "text",
          "default": "3"
        },
        {
          "name": "whatHappensNext",
          "label": "What happens on the day",
          "kind": "text",
          "default": "Your account stays open and your data is kept. You just lose the paid features until you choose a plan."
        },
        {
          "name": "actionUrl",
          "label": "Plans link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you started a trial."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Your trial ends {{endDate}}\n\nYou have 3 days left on your {{productName}} trial.\n\nYour account stays open and your data is kept. You just lose the paid features until you choose a plan.\n\nChoose a plan {{actionUrl}}\n\nNot the right time? Doing nothing is a valid answer. You can come back whenever.\n\nYou are receiving this because you started a trial."
    },
    {
      "id": "subscription-renewal",
      "name": "Renewal notice",
      "description": "Advance notice of a renewal, with the amount and the date.",
      "category": "commerce",
      "subject": "Your {{productName}} plan renews {{renewalDate}}",
      "preview": "Your {{productName}} plan renews {{renewalDate}}",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "planName",
          "label": "Plan",
          "kind": "text",
          "default": null
        },
        {
          "name": "renewalDate",
          "label": "Renewal date",
          "kind": "text",
          "default": null
        },
        {
          "name": "amount",
          "label": "Amount",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Manage subscription link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you have an active subscription."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Your plan renews soon\n\nYour {{productName}} subscription renews on {{renewalDate}}. Nothing is needed from you. This is a heads-up, not a bill.\n\nPlan\n\n{{planName}}\n\nRenews\n\n{{renewalDate}}\n\nAmount\n\n{{amount}}\n\nManage subscription {{actionUrl}}\n\nYou can change plan or cancel from that page at any point before {{renewalDate}}.\n\nYou are receiving this because you have an active subscription."
    },
    {
      "id": "payment-failed",
      "name": "Payment failed",
      "description": "A declined charge, with the retry date and the consequence.",
      "category": "commerce",
      "subject": "We could not charge your card for {{productName}}",
      "preview": "We could not charge your card for {{productName}}",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "amount",
          "label": "Amount",
          "kind": "text",
          "default": null
        },
        {
          "name": "cardLast4",
          "label": "Card last 4",
          "kind": "text",
          "default": "••••"
        },
        {
          "name": "retryDate",
          "label": "Retry date",
          "kind": "text",
          "default": null
        },
        {
          "name": "consequence",
          "label": "What happens if it fails again",
          "kind": "text",
          "default": "If it fails again your plan pauses, and nothing is deleted."
        },
        {
          "name": "actionUrl",
          "label": "Update payment link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you have an active subscription."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "Your payment did not go through\n\nWe tried to charge {{amount}} for {{productName}} and the card ending •••• was declined. This is usually an expired card or a bank blocking an unfamiliar charge rather than anything to do with your account.\n\nWe will try again on {{retryDate}}. If it fails again your plan pauses, and nothing is deleted.\n\nUpdate payment method {{actionUrl}}\n\nYou are receiving this because you have an active subscription."
    },
    {
      "id": "notification",
      "name": "Notification",
      "description": "The plain one: a headline, a line, an optional quote and a link.",
      "category": "notify",
      "subject": "{{headline}}",
      "preview": "{{headline}}",
      "style": "minimal",
      "variables": [
        {
          "name": "headline",
          "label": "Headline",
          "kind": "text",
          "default": null
        },
        {
          "name": "body",
          "label": "Body",
          "kind": "text",
          "default": null
        },
        {
          "name": "quoteAuthor",
          "label": "Quoted from",
          "kind": "text",
          "default": ""
        },
        {
          "name": "quoteBody",
          "label": "Quoted text",
          "kind": "text",
          "default": ""
        },
        {
          "name": "actionLabel",
          "label": "Button label",
          "kind": "text",
          "default": "Open"
        },
        {
          "name": "actionUrl",
          "label": "Button link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because of your notification settings."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{headline}}\n\n{{body}}\n\n\n\n\n\nOpen {{actionUrl}}\n\nYou are receiving this because of your notification settings."
    },
    {
      "id": "digest",
      "name": "Digest",
      "description": "A periodic summary of three things, with one link at the end.",
      "category": "notify",
      "subject": "{{periodLabel}} at {{productName}}",
      "preview": "{{periodLabel}} at {{productName}}",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "periodLabel",
          "label": "Period",
          "kind": "text",
          "default": null
        },
        {
          "name": "intro",
          "label": "Opening line",
          "kind": "text",
          "default": ""
        },
        {
          "name": "itemTitle1",
          "label": "Item 1 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemBody1",
          "label": "Item 1 body",
          "kind": "text",
          "default": ""
        },
        {
          "name": "itemTitle2",
          "label": "Item 2 title",
          "kind": "text",
          "default": ""
        },
        {
          "name": "itemBody2",
          "label": "Item 2 body",
          "kind": "text",
          "default": ""
        },
        {
          "name": "itemTitle3",
          "label": "Item 3 title",
          "kind": "text",
          "default": ""
        },
        {
          "name": "itemBody3",
          "label": "Item 3 body",
          "kind": "text",
          "default": ""
        },
        {
          "name": "actionLabel",
          "label": "Button label",
          "kind": "text",
          "default": "See everything"
        },
        {
          "name": "actionUrl",
          "label": "Button link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you subscribed to updates."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{productName}}\n\n{{periodLabel}}\n\n\n\n{{itemTitle1}}\n\n\n\n\n\n\n\n\n\n\n\nSee everything {{actionUrl}}\n\nYou are receiving this because you subscribed to updates."
    },
    {
      "id": "booking-confirmed",
      "name": "Booking confirmed",
      "description": "An appointment confirmation, with the time zone spelled out.",
      "category": "notify",
      "subject": "Confirmed: {{eventName}} on {{eventDate}}",
      "preview": "Confirmed: {{eventName}} on {{eventDate}}",
      "style": "minimal",
      "variables": [
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "timeZone",
          "label": "Time zone",
          "kind": "text",
          "default": null
        },
        {
          "name": "duration",
          "label": "Duration",
          "kind": "text",
          "default": "30 minutes"
        },
        {
          "name": "location",
          "label": "Where",
          "kind": "text",
          "default": "Online"
        },
        {
          "name": "actionUrl",
          "label": "Add to calendar link",
          "kind": "url",
          "default": null
        },
        {
          "name": "rescheduleUrl",
          "label": "Reschedule link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because you made a booking."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "You are booked in\n\n{{eventName}} with {{hostName}} is confirmed.\n\nWhen\n\n{{eventDate}}, {{eventTime}} ({{timeZone}})\n\nHow long\n\n30 minutes\n\nWhere\n\nOnline\n\nAdd to calendar {{actionUrl}}\n\nNeed to change it?\n\nReschedule or cancel {{rescheduleUrl}}\n\nPlease do it before {{eventDate}} if you can.\n\nYou are receiving this because you made a booking."
    },
    {
      "id": "feedback-request",
      "name": "Feedback request",
      "description": "Asks about one named interaction rather than in general.",
      "category": "notify",
      "subject": "How was {{subjectName}}?",
      "preview": "How was {{subjectName}}?",
      "style": "minimal",
      "variables": [
        {
          "name": "subjectName",
          "label": "What it is about",
          "kind": "text",
          "default": null
        },
        {
          "name": "interactionVerb",
          "label": "Verb",
          "kind": "text",
          "default": "ordered"
        },
        {
          "name": "interactionDate",
          "label": "When",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Feedback link",
          "kind": "url",
          "default": null
        },
        {
          "name": "footerNote",
          "label": "Footer note",
          "kind": "text",
          "default": "You are receiving this because of a recent interaction."
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "How did we do?\n\nYou ordered {{subjectName}} on {{interactionDate}}.\n\nIf you have two minutes, we would like to know how it went. It is read by a person, and it changes what we do next.\n\nLeave feedback {{actionUrl}}\n\nWould rather not? That is completely fine. This is the only time we will ask about this one.\n\nYou are receiving this because of a recent interaction."
    },
    {
      "id": "product-announcement",
      "name": "Product announcement",
      "description": "A changelog release note: cover image, headline and lead, three numbered changes, and a link to the full entry.",
      "category": "marketing",
      "subject": "{{releaseLabel}}: {{headline}}",
      "preview": "{{releaseLabel}}: {{headline}}",
      "style": "minimal",
      "variables": [
        {
          "name": "releaseLabel",
          "label": "Eyebrow above the headline",
          "kind": "text",
          "default": "Changelog, August 2026"
        },
        {
          "name": "headline",
          "label": "Release headline",
          "kind": "text",
          "default": "Faster search, shared labels, quieter notifications"
        },
        {
          "name": "lead",
          "label": "Lead paragraph",
          "kind": "text",
          "default": "Three changes shipped this week. Search got quicker, labels became something a team can hold together, and notifications stopped arriving one at a time."
        },
        {
          "name": "heroImage",
          "label": "Cover image (1200x600 or wider)",
          "kind": "image",
          "default": "https://placehold.co/1200x600/09090B/FAFAFA/png?text=Release+notes"
        },
        {
          "name": "preferencesUrl",
          "label": "Email preferences link",
          "kind": "url",
          "default": "https://example.com/email-preferences"
        },
        {
          "name": "readMoreUrl",
          "label": "Link to the full changelog entry",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Img",
        "Link",
        "Row",
        "Text"
      ],
      "text": "Changelog, August 2026\n\nFaster search, shared labels, quieter notifications\n\nThree changes shipped this week. Search got quicker, labels became something a team can hold together, and notifications stopped arriving one at a time.\n\n01\n\nSearch finishes while you type\n\nThreads are indexed as they arrive instead of on a schedule, so results appear as you type. from:, label: and has:attachment all read from the same index.\n\n02\n\nLabels can belong to a workspace\n\nA shared label shows the same threads to everyone who has access, and renaming it updates every mailbox at once. Personal labels are unchanged.\n\n03\n\nNotifications arrive grouped\n\nAlerts are batched by thread on a five-minute cadence. A reply to a message you sent still comes through straight away.\n\nRead the full changelog {{readMoreUrl}}\n\nYou are receiving this because your workspace is subscribed to release notes. Replies reach the team that wrote them.\n\nUpdate your email preferences https://example.com/email-preferences"
    },
    {
      "id": "announcement",
      "name": "Announcement",
      "description": "A note from the founder: your logo up top, a personal hello, one message and one call to action.",
      "category": "marketing",
      "subject": "{{headline}}",
      "preview": "{{headline}}",
      "style": "minimal",
      "variables": [
        {
          "name": "headline",
          "label": "Subject line",
          "kind": "text",
          "default": null
        },
        {
          "name": "logo",
          "label": "Logo or photo (square, 160x160 or larger)",
          "kind": "image",
          "default": "https://placehold.co/160x160/09090B/FAFAFA/png?text=Logo"
        },
        {
          "name": "senderName",
          "label": "Your name",
          "kind": "text",
          "default": null
        },
        {
          "name": "senderRole",
          "label": "Who you are, in one line",
          "kind": "text",
          "default": ""
        },
        {
          "name": "name",
          "label": "Recipient's name",
          "kind": "text",
          "default": "there"
        },
        {
          "name": "message",
          "label": "Your message",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionLabel",
          "label": "Button label",
          "kind": "text",
          "default": "Take a look"
        },
        {
          "name": "actionUrl",
          "label": "Button link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderAddress",
          "label": "Postal address",
          "kind": "text",
          "default": null
        },
        {
          "name": "unsubscribe_url",
          "label": "Unsubscribe link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Hr",
        "Img",
        "Link",
        "Row",
        "Text"
      ],
      "text": "Hello, I'm {{senderName}}\n\n\n\n----------------------------------------\n\nHi there,\n\n{{message}}\n\nTake a look {{actionUrl}}\n\nThanks for reading,\n{{senderName}}\n\nYou are receiving this because you subscribed to these updates.\n\n{{senderAddress}}\n\nUnsubscribe {{unsubscribe_url}}"
    },
    {
      "id": "waitlist-invite",
      "name": "Waitlist invitation",
      "description": "A place has opened up, and it expires on a stated date.",
      "category": "marketing",
      "subject": "Your {{productName}} invitation is ready",
      "preview": "Your {{productName}} invitation is ready",
      "style": "minimal",
      "variables": [
        {
          "name": "productName",
          "label": "Product name",
          "kind": "text",
          "default": null
        },
        {
          "name": "joinedDate",
          "label": "Joined the list on",
          "kind": "text",
          "default": "the waitlist"
        },
        {
          "name": "expiryDate",
          "label": "Claim by",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Claim link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderAddress",
          "label": "Postal address",
          "kind": "text",
          "default": null
        },
        {
          "name": "unsubscribe_url",
          "label": "Unsubscribe link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{productName}}\n\nYou are in\n\nYou joined the {{productName}} waitlist on the waitlist, and a place has opened up.\n\nClaim it by {{expiryDate}}. After that the place goes to the next person waiting.\n\nClaim your place {{actionUrl}}\n\nChanged your mind? Ignore this and the place is passed on. No need to reply.\n\nYou are receiving this because you joined the {{productName}} waitlist.\n\n{{senderAddress}}\n\nUnsubscribe {{unsubscribe_url}}"
    },
    {
      "id": "event-invitation",
      "name": "Event invitation",
      "description": "A formal invitation with the date, the place and a one-click reply to accept or decline.",
      "category": "events",
      "subject": "You are invited: {{eventName}}",
      "preview": "{{hostName}} would love you to join them on {{eventDate}}",
      "style": "classic",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueName",
          "label": "Venue",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueAddress",
          "label": "Venue address",
          "kind": "text",
          "default": null
        },
        {
          "name": "dressCode",
          "label": "Dress code",
          "kind": "text",
          "default": "Smart casual"
        },
        {
          "name": "acceptUrl",
          "label": "Accept link",
          "kind": "url",
          "default": null
        },
        {
          "name": "declineUrl",
          "label": "Decline link",
          "kind": "url",
          "default": null
        },
        {
          "name": "replyBy",
          "label": "Reply by",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\n{{eventName}}\n\n{{hostName}} would love you to join them. Here is everything you need, and one click to let them know.\n\nWhen\n\n{{eventDate}}, {{eventTime}}\n\nWhere\n\n{{venueName}}, {{venueAddress}}\n\nDress\n\nSmart casual\n\nI will be there {{acceptUrl}}\n\nI cannot make it {{declineUrl}}\n\nPlease reply by {{replyBy}} so {{hostName}} can plan. You can change your answer from the same links later.\n\nYou are receiving this because {{hostName}} invited you."
    },
    {
      "id": "save-the-date",
      "name": "Save the date",
      "description": "An early notice that leads with the date and the place, with a link to add it to a calendar.",
      "category": "events",
      "subject": "Save the date: {{eventName}} on {{eventDate}}",
      "preview": "Please keep {{eventDate}} free. A formal invitation will follow {{invitationTiming}}.",
      "style": "classic",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventLocation",
          "label": "Where",
          "kind": "text",
          "default": null
        },
        {
          "name": "invitationTiming",
          "label": "When the invitation follows",
          "kind": "text",
          "default": "nearer the time"
        },
        {
          "name": "calendarUrl",
          "label": "Add to calendar link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\n{{eventName}}\n\n{{eventMonth}}\n\n{{eventDay}}\n\n{{eventDate}}\n\n{{eventLocation}}\n\nPlease save the date. {{hostName}} wanted you to know early, so you can plan around it.\n\nA formal invitation with the full details and a way to reply will follow nearer the time.\n\nAdd to calendar {{calendarUrl}}\n\nThere is nothing to reply to yet. You can answer once the invitation arrives.\n\nYou are receiving this because you are on the guest list for {{eventName}}."
    },
    {
      "id": "rsvp-confirmed",
      "name": "RSVP confirmed",
      "description": "Confirms a reply to an invitation: the answer, the number of guests and a link to change it.",
      "category": "events",
      "subject": "Reply received: {{eventName}}",
      "preview": "Your answer: {{rsvpAnswer}}. You can change it until {{changeBy}}.",
      "style": "soft",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "guestName",
          "label": "Guest name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueName",
          "label": "Venue",
          "kind": "text",
          "default": null
        },
        {
          "name": "rsvpAnswer",
          "label": "Their answer",
          "kind": "text",
          "default": null
        },
        {
          "name": "guestCount",
          "label": "Number of guests",
          "kind": "text",
          "default": null
        },
        {
          "name": "changeUrl",
          "label": "Change reply link",
          "kind": "url",
          "default": null
        },
        {
          "name": "changeBy",
          "label": "Changes allowed until",
          "kind": "text",
          "default": "the day before the event"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\nThanks, {{guestName}}\n\nYour reply for {{eventName}} has gone to {{hostName}}. Here is what you sent.\n\nYour answer\n\n{{rsvpAnswer}}\n\nGuests\n\n{{guestCount}}\n\n{{eventMonth}}\n\n{{eventDay}}\n\n{{eventName}}\n\n{{eventTime}}, {{venueName}}\n\nChange your reply {{changeUrl}}\n\nYou can change your answer or the number of guests until the day before the event. After that, please write to {{hostName}} directly.\n\nYou are receiving this because you replied to an invitation from {{hostName}}."
    },
    {
      "id": "event-reminder",
      "name": "Event reminder",
      "description": "A reminder before the day with the time, the place and directions, and a link for anyone who cannot come.",
      "category": "events",
      "subject": "Reminder: {{eventName}} on {{eventDate}}",
      "preview": "{{venueName}}, {{eventTime}}. Here is how to get there.",
      "style": "modern",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventTime",
          "label": "Start time",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueName",
          "label": "Venue",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueAddress",
          "label": "Venue address",
          "kind": "text",
          "default": null
        },
        {
          "name": "directions",
          "label": "Getting there",
          "kind": "text",
          "default": null
        },
        {
          "name": "directionsUrl",
          "label": "Map link",
          "kind": "url",
          "default": null
        },
        {
          "name": "cancelUrl",
          "label": "Cancel link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\nSee you on {{eventDate}}\n\nYour place is confirmed. The time, the place and directions are below.\n\n{{eventMonth}}\n\n{{eventDay}}\n\n{{eventName}}\n\nStarts at {{eventTime}}\n\nWhere\n\n{{venueName}}, {{venueAddress}}\n\nGetting there\n\n{{directions}}\n\nGet directions {{directionsUrl}}\n\nI can no longer come {{cancelUrl}}\n\nIf your plans change, please use the link above so your place can go to someone else.\n\nYou are receiving this because you have a place at {{eventName}}."
    },
    {
      "id": "invitation-request-received",
      "name": "Invitation request received",
      "description": "Confirms a request for an invitation, shows where it stands and says when the answer will come.",
      "category": "events",
      "subject": "Request received: {{eventName}}",
      "preview": "You will hear from {{hostName}} by {{decisionBy}}.",
      "style": "dark",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "decisionBy",
          "label": "Answer by",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\nYour request is in\n\nThanks for asking to join {{eventName}} on {{eventDate}}. Places are limited, so every request is read before invitations go out.\n\nReceived\n\nIn review\n\nAnswer\n\nYou will hear from {{hostName}} by {{decisionBy}}, whether or not there is a place for you.\n\nThere is nothing else you need to do in the meantime.\n\nYou are receiving this because you asked {{hostName}} for an invitation."
    },
    {
      "id": "invitation-request-approved",
      "name": "Invitation request approved",
      "description": "Says yes to a request for an invitation, with a personal access code and a date to confirm by.",
      "category": "events",
      "subject": "Approved: your place at {{eventName}}",
      "preview": "Here is your personal access code. Please confirm by {{confirmBy}}.",
      "style": "bold",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueName",
          "label": "Venue",
          "kind": "text",
          "default": null
        },
        {
          "name": "accessCode",
          "label": "Access code",
          "kind": "text",
          "default": null
        },
        {
          "name": "confirmUrl",
          "label": "Confirm link",
          "kind": "url",
          "default": null
        },
        {
          "name": "confirmBy",
          "label": "Confirm by",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\nThere is a place for you\n\nYour request to join {{eventName}} has been approved. Confirm your place by {{confirmBy}} with the personal access code below.\n\n{{accessCode}}\n\n{{eventMonth}}\n\n{{eventDay}}\n\n{{eventName}}\n\n{{eventTime}}, {{venueName}}\n\nConfirm your place {{confirmUrl}}\n\nThe code works once and only for you, so please do not share it. A place not confirmed by {{confirmBy}} goes to the next person waiting.\n\nYou are receiving this because you asked {{hostName}} for an invitation."
    },
    {
      "id": "invitation-request-declined",
      "name": "Invitation request declined",
      "description": "A kind no to a request for an invitation, with the option to join the waitlist.",
      "category": "events",
      "subject": "Your request for {{eventName}}",
      "preview": "The guest list is full this time, but you can join the waitlist.",
      "style": "minimal",
      "variables": [
        {
          "name": "hostName",
          "label": "Host",
          "kind": "text",
          "default": null
        },
        {
          "name": "eventName",
          "label": "Event name",
          "kind": "text",
          "default": null
        },
        {
          "name": "waitlistUrl",
          "label": "Waitlist link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hostName}}\n\nThank you for asking\n\nThere were more requests for {{eventName}} than places, and {{hostName}} cannot offer you one this time.\n\nPlaces sometimes open up when plans change. If one does, people on the waitlist hear first, in the order they joined.\n\nJoin the waitlist {{waitlistUrl}}\n\nIf you would rather not, there is nothing you need to do. {{hostName}} would be glad to see you at a future event.\n\nYou are receiving this because you asked {{hostName}} for an invitation."
    },
    {
      "id": "table-reservation",
      "name": "Table reservation",
      "description": "Confirms a table booking with the party size, the time and the cancellation terms.",
      "category": "hospitality",
      "subject": "Your table at {{restaurantName}} on {{reservationDate}}",
      "preview": "A table for {{partySize}} at {{reservationTime}}, under the name {{guestName}}.",
      "style": "dark",
      "variables": [
        {
          "name": "restaurantName",
          "label": "Restaurant",
          "kind": "text",
          "default": null
        },
        {
          "name": "guestName",
          "label": "Name on the booking",
          "kind": "text",
          "default": null
        },
        {
          "name": "partySize",
          "label": "Party size",
          "kind": "text",
          "default": null
        },
        {
          "name": "reservationDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "reservationMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "reservationDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "reservationTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "restaurantAddress",
          "label": "Restaurant address",
          "kind": "text",
          "default": null
        },
        {
          "name": "reservationRef",
          "label": "Booking reference",
          "kind": "text",
          "default": null
        },
        {
          "name": "cancellationTerms",
          "label": "Cancellation terms",
          "kind": "text",
          "default": "Free until 24 hours before your booking"
        },
        {
          "name": "manageUrl",
          "label": "Change or cancel link",
          "kind": "url",
          "default": null
        },
        {
          "name": "restaurantPhone",
          "label": "Restaurant phone",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{restaurantName}}\n\nYour table is booked\n\nThe booking is under the name {{guestName}}. Give it when you arrive and we will show you to your table.\n\n{{reservationMonth}}\n\n{{reservationDay}}\n\n{{reservationDate}} at {{reservationTime}}\n\n{{restaurantAddress}}\n\nParty size\n\n{{partySize}}\n\nReference\n\n{{reservationRef}}\n\nCancellation\n\nFree until 24 hours before your booking\n\nChange or cancel {{manageUrl}}\n\nRunning late? Call us on {{restaurantPhone}} and we will do our best to keep your table.\n\nYou are receiving this because you booked a table at {{restaurantName}}."
    },
    {
      "id": "stay-confirmed",
      "name": "Stay confirmed",
      "description": "A hotel booking confirmation with the dates, the room and the confirmation number.",
      "category": "hospitality",
      "subject": "Your stay at {{hotelName}} is confirmed",
      "preview": "{{checkInDate}} to {{checkOutDate}}. Confirmation number {{confirmationNumber}}.",
      "style": "classic",
      "variables": [
        {
          "name": "hotelName",
          "label": "Hotel name",
          "kind": "text",
          "default": null
        },
        {
          "name": "guestName",
          "label": "Name on the booking",
          "kind": "text",
          "default": null
        },
        {
          "name": "confirmationNumber",
          "label": "Confirmation number",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkInDate",
          "label": "Check-in date",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkInTime",
          "label": "Check-in from",
          "kind": "text",
          "default": "3:00 pm"
        },
        {
          "name": "checkOutDate",
          "label": "Check-out date",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkOutTime",
          "label": "Check-out by",
          "kind": "text",
          "default": "11:00 am"
        },
        {
          "name": "roomType",
          "label": "Room",
          "kind": "text",
          "default": null
        },
        {
          "name": "guestCount",
          "label": "Guests (2 adults)",
          "kind": "text",
          "default": null
        },
        {
          "name": "manageUrl",
          "label": "Manage booking link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hotelName}}\n\nYour room is reserved\n\nThank you for booking with us, {{guestName}}. Keep this email: the confirmation number is all we need at the desk.\n\nConfirmation number\n\n{{confirmationNumber}}\n\nCheck-in\n\n{{checkInDate}}, from 3:00 pm\n\nCheck-out\n\n{{checkOutDate}}, by 11:00 am\n\nRoom\n\n{{roomType}}\n\nGuests\n\n{{guestCount}}\n\nManage your booking {{manageUrl}}\n\nPlans changed? You can change or cancel from the link above, within the terms of the rate you booked.\n\nYou are receiving this because you booked a stay at {{hotelName}}."
    },
    {
      "id": "before-you-arrive",
      "name": "Before you arrive",
      "description": "A pre-arrival email with check-in and parking details, and a link to send special requests.",
      "category": "hospitality",
      "subject": "Before you arrive on {{checkInDate}}",
      "preview": "Your room is ready from {{checkInTime}}. Here is how to find us and where to park.",
      "style": "modern",
      "variables": [
        {
          "name": "hotelName",
          "label": "Hotel name",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkInDate",
          "label": "Check-in date",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkInTime",
          "label": "Check-in from",
          "kind": "text",
          "default": "3:00 pm"
        },
        {
          "name": "hotelAddress",
          "label": "Hotel address",
          "kind": "text",
          "default": null
        },
        {
          "name": "parkingNote",
          "label": "Parking",
          "kind": "text",
          "default": "Guests can park on site. Give your registration number at the front desk when you check in."
        },
        {
          "name": "checkInNote",
          "label": "How check-in works",
          "kind": "text",
          "default": "Come to the front desk with photo ID for each adult on the booking."
        },
        {
          "name": "directionsUrl",
          "label": "Directions link",
          "kind": "url",
          "default": null
        },
        {
          "name": "requestsUrl",
          "label": "Special requests link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{hotelName}}\n\nArriving {{checkInDate}}\n\nBefore you arrive\n\nYour room will be ready from 3:00 pm. Here is what to know before you set off.\n\nAddress\n\n{{hotelAddress}}\n\nParking\n\nGuests can park on site. Give your registration number at the front desk when you check in.\n\nChecking in\n\nCome to the front desk with photo ID for each adult on the booking.\n\nGet directions {{directionsUrl}}\n\nSpecial requests\n\nNeed an early check-in or a cot in the room? Tell us before you travel and we will do our best.\n\nSend a request {{requestsUrl}}\n\nQuestions before you travel? Reply to this email and the front desk will answer.\n\nYou are receiving this because you have a booking at {{hotelName}}."
    },
    {
      "id": "review-your-stay",
      "name": "Review your stay",
      "description": "A short request for a review after checkout, with one link to write it.",
      "category": "hospitality",
      "subject": "How was your stay at {{hotelName}}?",
      "preview": "A few words from you help the next guest decide.",
      "style": "soft",
      "variables": [
        {
          "name": "hotelName",
          "label": "Hotel name",
          "kind": "text",
          "default": null
        },
        {
          "name": "guestName",
          "label": "Guest first name",
          "kind": "text",
          "default": null
        },
        {
          "name": "stayDates",
          "label": "Stay dates (12 to 15 November)",
          "kind": "text",
          "default": null
        },
        {
          "name": "reviewUrl",
          "label": "Review link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{hotelName}}\n\n{{stayDates}}\n\nHow was your stay?\n\nThank you for staying with us, {{guestName}}. We read every review, and so do the guests deciding whether to book.\n\nTell us what worked and what did not. A few lines are as useful as a long review.\n\nWrite a review {{reviewUrl}}\n\nIf something was not right, reply to this email and we will look into it. This is the only time we will ask about this stay.\n\nYou are receiving this because you stayed at {{hotelName}}."
    },
    {
      "id": "appointment-confirmed",
      "name": "Appointment confirmed",
      "description": "Confirms an appointment with the clinician, the place or video link, and what to bring.",
      "category": "health",
      "subject": "Your appointment on {{appointmentDate}} is confirmed",
      "preview": "You are seeing {{clinicianName}} at {{appointmentTime}}.",
      "style": "soft",
      "variables": [
        {
          "name": "clinicName",
          "label": "Clinic name",
          "kind": "text",
          "default": null
        },
        {
          "name": "clinicianName",
          "label": "Clinician",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "location",
          "label": "Where: the address, or Video call",
          "kind": "text",
          "default": null
        },
        {
          "name": "whatToBring",
          "label": "What to bring",
          "kind": "text",
          "default": "Photo ID and any paperwork we sent you"
        },
        {
          "name": "arrivalNote",
          "label": "Arrival note, or how to join a video call",
          "kind": "text",
          "default": "Please arrive five minutes early so there is time to check in."
        },
        {
          "name": "appointmentUrl",
          "label": "Appointment link, with directions or the video call",
          "kind": "url",
          "default": null
        },
        {
          "name": "rescheduleUrl",
          "label": "Reschedule or cancel link",
          "kind": "url",
          "default": null
        },
        {
          "name": "noticeHours",
          "label": "Notice needed to cancel (hours)",
          "kind": "text",
          "default": "24"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{clinicName}}\n\nYou are booked in\n\nYour appointment with {{clinicianName}} is confirmed. Please keep this email for the day.\n\n{{appointmentMonth}}\n\n{{appointmentDay}}\n\n{{appointmentDate}} at {{appointmentTime}}\n\n{{location}}\n\nWhat to bring\n\nPhoto ID and any paperwork we sent you\n\nPlease arrive five minutes early so there is time to check in.\n\nView appointment {{appointmentUrl}}\n\nReschedule or cancel {{rescheduleUrl}}\n\nIf you cannot come, please tell us at least 24 hours before, so someone else can have the time.\n\nYou are receiving this because you booked an appointment with {{clinicName}}."
    },
    {
      "id": "appointment-reminder",
      "name": "Appointment reminder",
      "description": "A reminder of an upcoming appointment that asks the patient to confirm or reschedule.",
      "category": "health",
      "subject": "Your appointment on {{appointmentDate}} at {{appointmentTime}}",
      "preview": "Please confirm you can make it, or choose another time.",
      "style": "modern",
      "variables": [
        {
          "name": "clinicName",
          "label": "Clinic name",
          "kind": "text",
          "default": null
        },
        {
          "name": "clinicianName",
          "label": "Clinician",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "appointmentTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "location",
          "label": "Where: the address, or Video call",
          "kind": "text",
          "default": null
        },
        {
          "name": "confirmUrl",
          "label": "Confirm link",
          "kind": "url",
          "default": null
        },
        {
          "name": "rescheduleUrl",
          "label": "Reschedule link",
          "kind": "url",
          "default": null
        },
        {
          "name": "noticeHours",
          "label": "Notice needed to cancel (hours)",
          "kind": "text",
          "default": "24"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{clinicName}}\n\nCan you still make it?\n\nYour appointment with {{clinicianName}} is coming up. Please confirm it, or choose a new time if this one no longer works.\n\n{{appointmentMonth}}\n\n{{appointmentDay}}\n\n{{appointmentDate}} at {{appointmentTime}}\n\n{{location}}\n\nConfirm appointment {{confirmUrl}}\n\nChoose another time {{rescheduleUrl}}\n\nIf you cannot come, please tell us at least 24 hours before, so someone else can have the time.\n\nYou are receiving this because you have an appointment with {{clinicName}}."
    },
    {
      "id": "secure-message",
      "name": "Secure message",
      "description": "Tells a patient a message is waiting in their account, without putting it in email.",
      "category": "health",
      "subject": "You have a new message from {{clinicName}}",
      "preview": "Sign in to read it. For your privacy, it is not in this email.",
      "style": "minimal",
      "variables": [
        {
          "name": "clinicName",
          "label": "Clinic name",
          "kind": "text",
          "default": null
        },
        {
          "name": "senderName",
          "label": "Who sent it",
          "kind": "text",
          "default": "Your care team"
        },
        {
          "name": "signInUrl",
          "label": "Sign-in link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{clinicName}}\n\nYou have a new message\n\nYour care team sent you a message.\n\nFor your privacy, we do not put messages in email. Sign in to read it and reply.\n\nSign in to read {{signInUrl}}\n\nWe never ask for your password by email. If you are unsure about this email, sign in the way you usually do instead of using the button.\n\nYou are receiving this because you have an account with {{clinicName}}."
    },
    {
      "id": "prescription-ready",
      "name": "Prescription ready",
      "description": "Tells a patient a prescription is ready to collect, with a reference and pickup hours.",
      "category": "health",
      "subject": "Your prescription is ready to collect",
      "preview": "Collect it from {{pharmacyName}} with reference {{referenceNumber}}.",
      "style": "soft",
      "variables": [
        {
          "name": "pharmacyName",
          "label": "Pharmacy name",
          "kind": "text",
          "default": null
        },
        {
          "name": "referenceNumber",
          "label": "Reference number",
          "kind": "text",
          "default": null
        },
        {
          "name": "pharmacyAddress",
          "label": "Pharmacy address",
          "kind": "text",
          "default": null
        },
        {
          "name": "collectionHours",
          "label": "Collection hours",
          "kind": "text",
          "default": null
        },
        {
          "name": "directionsUrl",
          "label": "Directions link",
          "kind": "url",
          "default": null
        },
        {
          "name": "holdDays",
          "label": "Days a prescription is kept",
          "kind": "text",
          "default": "14"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{pharmacyName}}\n\nReady to collect\n\nYour prescription is ready at {{pharmacyName}}. Please give the reference below at the counter.\n\nReference\n\n{{referenceNumber}}\n\nAddress\n\n{{pharmacyAddress}}\n\nCollection hours\n\n{{collectionHours}}\n\nGet directions {{directionsUrl}}\n\nWe keep prescriptions for 14 days. After that, please get in touch and we will arrange it again.\n\nYou are receiving this because you asked {{pharmacyName}} to tell you when a prescription is ready."
    },
    {
      "id": "enrolment-confirmed",
      "name": "Enrolment confirmed",
      "description": "Confirms a place on a course, with the start date and the details of the first lesson.",
      "category": "education",
      "subject": "You are enrolled in {{courseName}}",
      "preview": "The course starts on {{startDate}}. Here are the details of your first lesson.",
      "style": "bold",
      "variables": [
        {
          "name": "schoolName",
          "label": "School name",
          "kind": "text",
          "default": null
        },
        {
          "name": "courseName",
          "label": "Course name",
          "kind": "text",
          "default": null
        },
        {
          "name": "startDate",
          "label": "Start date",
          "kind": "text",
          "default": null
        },
        {
          "name": "courseLength",
          "label": "Course length (eight weeks)",
          "kind": "text",
          "default": null
        },
        {
          "name": "startMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "startDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "startTime",
          "label": "First lesson time",
          "kind": "text",
          "default": null
        },
        {
          "name": "location",
          "label": "Where: the room and building, or Online",
          "kind": "text",
          "default": null
        },
        {
          "name": "instructorName",
          "label": "Instructor",
          "kind": "text",
          "default": null
        },
        {
          "name": "whatToBring",
          "label": "What to bring",
          "kind": "text",
          "default": "A notebook and a pen"
        },
        {
          "name": "courseUrl",
          "label": "Course page link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{schoolName}}\n\nWelcome to {{courseName}}\n\nYour place is confirmed. The course starts on {{startDate}} and runs for {{courseLength}}.\n\n{{startMonth}}\n\n{{startDay}}\n\nFirst lesson at {{startTime}}\n\n{{location}}\n\nInstructor\n\n{{instructorName}}\n\nWhat to bring\n\nA notebook and a pen\n\nGo to your course {{courseUrl}}\n\nCannot make the first lesson? Reply to this email and we will tell you how to catch up.\n\nYou are receiving this because you enrolled in a course with {{schoolName}}."
    },
    {
      "id": "class-starting-soon",
      "name": "Class starting soon",
      "description": "A reminder shortly before a live class, with the join link and what to prepare.",
      "category": "education",
      "subject": "{{className}} starts at {{classTime}}",
      "preview": "Your join link, and what to have ready before you start.",
      "style": "dark",
      "variables": [
        {
          "name": "schoolName",
          "label": "School name",
          "kind": "text",
          "default": null
        },
        {
          "name": "courseName",
          "label": "Course name",
          "kind": "text",
          "default": null
        },
        {
          "name": "className",
          "label": "Class name",
          "kind": "text",
          "default": null
        },
        {
          "name": "instructorName",
          "label": "Instructor",
          "kind": "text",
          "default": null
        },
        {
          "name": "classDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "classMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "classDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "classTime",
          "label": "Start time, with the time zone",
          "kind": "text",
          "default": null
        },
        {
          "name": "classLength",
          "label": "Length",
          "kind": "text",
          "default": "60 minutes"
        },
        {
          "name": "preparation",
          "label": "What to prepare",
          "kind": "text",
          "default": "Nothing to prepare. A quiet room and headphones help."
        },
        {
          "name": "joinUrl",
          "label": "Join link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{schoolName}}\n\n{{className}}\n\nYour {{courseName}} class with {{instructorName}} starts soon. Join a few minutes early to check your sound and camera.\n\n{{classMonth}}\n\n{{classDay}}\n\n{{classDate}} at {{classTime}}\n\nRuns for 60 minutes\n\nBefore you join\n\nNothing to prepare. A quiet room and headphones help.\n\nJoin the class {{joinUrl}}\n\nTrouble getting in? Reply to this email and we will help.\n\nYou are receiving this because you are enrolled in {{courseName}}."
    },
    {
      "id": "assignment-due",
      "name": "Assignment due",
      "description": "A reminder that an assignment is due, with the deadline and a link to submit it.",
      "category": "education",
      "subject": "{{assignmentName}} is due on {{dueDate}}",
      "preview": "Submit it by {{dueTime}} from your course page.",
      "style": "minimal",
      "variables": [
        {
          "name": "schoolName",
          "label": "School name",
          "kind": "text",
          "default": null
        },
        {
          "name": "courseName",
          "label": "Course name",
          "kind": "text",
          "default": null
        },
        {
          "name": "assignmentName",
          "label": "Assignment name",
          "kind": "text",
          "default": null
        },
        {
          "name": "dueDate",
          "label": "Due date",
          "kind": "text",
          "default": null
        },
        {
          "name": "dueMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "dueDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "dueTime",
          "label": "Due time, with the time zone",
          "kind": "text",
          "default": null
        },
        {
          "name": "instructorName",
          "label": "Instructor",
          "kind": "text",
          "default": null
        },
        {
          "name": "submitUrl",
          "label": "Submission link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{schoolName}}\n\n{{assignmentName}} is due soon\n\nSubmit your work for {{courseName}} before the deadline so it is marked on time. If you have already handed it in, there is nothing more to do.\n\n{{dueMonth}}\n\n{{dueDay}}\n\nDue by {{dueTime}}\n\n{{dueDate}}\n\nSubmit your work {{submitUrl}}\n\nNeed more time? Talk to {{instructorName}} before the deadline rather than after.\n\nYou are receiving this because you are enrolled in {{courseName}}."
    },
    {
      "id": "certificate-earned",
      "name": "Certificate earned",
      "description": "A centred certificate email for a finished course, with links to download and share it.",
      "category": "education",
      "subject": "Your certificate for {{courseName}}",
      "preview": "Well done on finishing. Download it, or share it with one link.",
      "style": "classic",
      "variables": [
        {
          "name": "schoolName",
          "label": "School name",
          "kind": "text",
          "default": null
        },
        {
          "name": "studentName",
          "label": "Student name",
          "kind": "text",
          "default": null
        },
        {
          "name": "courseName",
          "label": "Course name",
          "kind": "text",
          "default": null
        },
        {
          "name": "completionDate",
          "label": "Date awarded",
          "kind": "text",
          "default": null
        },
        {
          "name": "certificateNumber",
          "label": "Certificate number",
          "kind": "text",
          "default": null
        },
        {
          "name": "downloadUrl",
          "label": "Download link",
          "kind": "url",
          "default": null
        },
        {
          "name": "shareUrl",
          "label": "Share link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{schoolName}}\n\nAwarded {{completionDate}}\n\nYou have completed {{courseName}}\n\nWell done, {{studentName}}. Your certificate is ready to download and share.\n\nCertificate number\n\n{{certificateNumber}}\n\nDownload certificate {{downloadUrl}}\n\nShare your certificate {{shareUrl}}\n\nKeep the certificate number. You will need it if anyone asks us to confirm your certificate.\n\nYou are receiving this because you completed a course with {{schoolName}}."
    },
    {
      "id": "new-listing-match",
      "name": "New listing match",
      "description": "A new property that matches a saved search, with a photo, the price and the rooms.",
      "category": "real-estate",
      "subject": "New match for your search: {{listingAddress}}",
      "preview": "{{rooms}}, asking {{listingPrice}}.",
      "style": "modern",
      "variables": [
        {
          "name": "agencyName",
          "label": "Agency name",
          "kind": "text",
          "default": null
        },
        {
          "name": "searchName",
          "label": "Saved search name",
          "kind": "text",
          "default": null
        },
        {
          "name": "listingAddress",
          "label": "Property address",
          "kind": "text",
          "default": null
        },
        {
          "name": "listingPhoto",
          "label": "Listing photo (1200x800 or wider)",
          "kind": "image",
          "default": null
        },
        {
          "name": "listingSummary",
          "label": "One-line description",
          "kind": "text",
          "default": null
        },
        {
          "name": "listingPrice",
          "label": "Asking price",
          "kind": "text",
          "default": null
        },
        {
          "name": "rooms",
          "label": "Rooms (3 bedrooms, 2 bathrooms)",
          "kind": "text",
          "default": null
        },
        {
          "name": "listingUrl",
          "label": "Listing link",
          "kind": "url",
          "default": null
        },
        {
          "name": "viewingUrl",
          "label": "Book a viewing link",
          "kind": "url",
          "default": null
        },
        {
          "name": "searchUrl",
          "label": "Saved search link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderAddress",
          "label": "Postal address",
          "kind": "text",
          "default": null
        },
        {
          "name": "unsubscribe_url",
          "label": "Unsubscribe link, filled in by broadcasts and automations",
          "kind": "url",
          "default": ""
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Img",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{agencyName}}\n\n{{listingAddress}}\n\nA new listing matches your saved search: {{searchName}}.\n\n{{listingSummary}}\n\nAsking price\n\n{{listingPrice}}\n\nRooms\n\n{{rooms}}\n\nView the listing {{listingUrl}}\n\nBook a viewing {{viewingUrl}}\n\nWe send one of these each time a new home matches your search.\n\nYou are receiving this because you saved a search with {{agencyName}}.\n\nChange your saved search {{searchUrl}}\n\n{{senderAddress}}\n\nUnsubscribe "
    },
    {
      "id": "viewing-booked",
      "name": "Viewing booked",
      "description": "Confirms a property viewing with the address, the agent meeting you and a reschedule link.",
      "category": "real-estate",
      "subject": "Your viewing of {{propertyAddress}} on {{viewingDate}}",
      "preview": "{{agentName}} will meet you there at {{viewingTime}}.",
      "style": "classic",
      "variables": [
        {
          "name": "agencyName",
          "label": "Agency name",
          "kind": "text",
          "default": null
        },
        {
          "name": "agentName",
          "label": "Agent name",
          "kind": "text",
          "default": null
        },
        {
          "name": "propertyAddress",
          "label": "Property address",
          "kind": "text",
          "default": null
        },
        {
          "name": "viewingDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "viewingMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "viewingDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "viewingTime",
          "label": "Time",
          "kind": "text",
          "default": null
        },
        {
          "name": "calendarUrl",
          "label": "Add to calendar link",
          "kind": "url",
          "default": null
        },
        {
          "name": "rescheduleUrl",
          "label": "Reschedule link",
          "kind": "url",
          "default": null
        },
        {
          "name": "agentPhone",
          "label": "Agent phone",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{agencyName}}\n\nYour viewing is booked\n\n{{agentName}} will meet you at the property and show you around. Bring any questions about the home or the area.\n\n{{viewingMonth}}\n\n{{viewingDay}}\n\n{{viewingDate}} at {{viewingTime}}\n\n{{propertyAddress}}\n\nAdd to calendar {{calendarUrl}}\n\nReschedule {{rescheduleUrl}}\n\nRunning late or cannot make it? Call {{agentName}} on {{agentPhone}} so the owner is not kept waiting.\n\nYou are receiving this because you booked a viewing with {{agencyName}}."
    },
    {
      "id": "offer-update",
      "name": "Offer accepted",
      "description": "Tells a buyer their offer was accepted, with a progress track and the next steps.",
      "category": "real-estate",
      "subject": "Your offer on {{propertyAddress}} has been accepted",
      "preview": "The seller has agreed to {{offerAmount}}. Here is what happens next.",
      "style": "minimal",
      "variables": [
        {
          "name": "agencyName",
          "label": "Agency name",
          "kind": "text",
          "default": null
        },
        {
          "name": "propertyAddress",
          "label": "Property address",
          "kind": "text",
          "default": null
        },
        {
          "name": "offerAmount",
          "label": "Offer amount",
          "kind": "text",
          "default": null
        },
        {
          "name": "solicitorUrl",
          "label": "Solicitor details link",
          "kind": "url",
          "default": null
        },
        {
          "name": "agentName",
          "label": "Agent name",
          "kind": "text",
          "default": null
        },
        {
          "name": "agentPhone",
          "label": "Agent phone",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{agencyName}}\n\nYour offer has been accepted\n\nThe seller of {{propertyAddress}} has agreed to your offer of {{offerAmount}}.\n\nOffer made\n\nAccepted\n\nLegal work\n\nMoving day\n\nThe legal work comes next. Two things help it start quickly.\n\n01\n\nChoose a solicitor or conveyancer\n\nSend us their details and we will pass on everything they need.\n\n02\n\nTell your lender\n\nIf you are buying with a mortgage, let them know the offer was accepted so they can arrange a valuation.\n\nSend solicitor details {{solicitorUrl}}\n\nQuestions about what happens next? Call {{agentName}} on {{agentPhone}}.\n\nYou are receiving this because you made an offer through {{agencyName}}."
    },
    {
      "id": "open-house-invitation",
      "name": "Open house invitation",
      "description": "Invites buyers to an open house, with the time window, the address and a reply link.",
      "category": "real-estate",
      "subject": "Open house on {{openHouseDate}}: {{propertyAddress}}",
      "preview": "Drop in any time between {{startTime}} and {{endTime}}.",
      "style": "bold",
      "variables": [
        {
          "name": "agencyName",
          "label": "Agency name",
          "kind": "text",
          "default": null
        },
        {
          "name": "propertyAddress",
          "label": "Property address",
          "kind": "text",
          "default": null
        },
        {
          "name": "propertySummary",
          "label": "One-line description",
          "kind": "text",
          "default": null
        },
        {
          "name": "openHouseDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "openHouseMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "openHouseDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "startTime",
          "label": "Opens at",
          "kind": "text",
          "default": null
        },
        {
          "name": "endTime",
          "label": "Closes at",
          "kind": "text",
          "default": null
        },
        {
          "name": "listingPrice",
          "label": "Asking price",
          "kind": "text",
          "default": null
        },
        {
          "name": "agentName",
          "label": "Agent hosting it",
          "kind": "text",
          "default": null
        },
        {
          "name": "replyUrl",
          "label": "Reply link",
          "kind": "url",
          "default": null
        },
        {
          "name": "listingUrl",
          "label": "Listing link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderAddress",
          "label": "Postal address",
          "kind": "text",
          "default": null
        },
        {
          "name": "unsubscribe_url",
          "label": "Unsubscribe link, filled in by broadcasts and automations",
          "kind": "url",
          "default": ""
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{agencyName}}\n\nOpen house at {{propertyAddress}}\n\n{{propertySummary}}\n\n{{openHouseMonth}}\n\n{{openHouseDay}}\n\n{{startTime}} to {{endTime}}\n\n{{openHouseDate}}\n\nAsking price\n\n{{listingPrice}}\n\nCome and look around, no appointment needed. {{agentName}} will be there to show you the home and answer questions.\n\nI will be there {{replyUrl}}\n\nSee the full listing {{listingUrl}}\n\nCannot make it? Reply to this email and we will arrange a private viewing at a time that suits you.\n\nYou are receiving this because you asked {{agencyName}} to tell you about homes for sale.\n\n{{senderAddress}}\n\nUnsubscribe "
    },
    {
      "id": "donation-receipt",
      "name": "Donation receipt",
      "description": "A receipt for one gift, with the amount, the date and the tax statement a donor keeps.",
      "category": "nonprofit",
      "subject": "Receipt for your gift to {{charityName}}",
      "preview": "We received {{amount}} from you on {{donationDate}}. Keep this receipt for your tax records.",
      "style": "minimal",
      "variables": [
        {
          "name": "charityName",
          "label": "Charity name",
          "kind": "text",
          "default": null
        },
        {
          "name": "receiptNumber",
          "label": "Receipt number",
          "kind": "text",
          "default": null
        },
        {
          "name": "donorName",
          "label": "Donor name",
          "kind": "text",
          "default": null
        },
        {
          "name": "amount",
          "label": "Amount",
          "kind": "text",
          "default": null
        },
        {
          "name": "donationDate",
          "label": "Date received",
          "kind": "text",
          "default": null
        },
        {
          "name": "fundName",
          "label": "Designated for",
          "kind": "text",
          "default": "Where it is needed most"
        },
        {
          "name": "receiptUrl",
          "label": "PDF receipt link",
          "kind": "url",
          "default": null
        },
        {
          "name": "charityNumber",
          "label": "Registered charity number",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{charityName}}\n\nThank you for your gift\n\nWe received your gift of {{amount}} on {{donationDate}}. This email is your official receipt.\n\nReceipt number\n\n{{receiptNumber}}\n\nDonor\n\n{{donorName}}\n\nAmount\n\n{{amount}}\n\nDate received\n\n{{donationDate}}\n\nDesignated for\n\nWhere it is needed most\n\nDownload PDF receipt {{receiptUrl}}\n\nNo goods or services were provided in exchange for this gift. {{charityName}} is a registered charity, number {{charityNumber}}. Please keep this receipt with your tax records.\n\nYou are receiving this because you made a gift to {{charityName}}."
    },
    {
      "id": "monthly-gift-welcome",
      "name": "Monthly gift welcome",
      "description": "A welcome for a new monthly donor, with the amount, the first payment and what regular gifts pay for.",
      "category": "nonprofit",
      "subject": "Your monthly gift to {{charityName}} is set up",
      "preview": "{{amount}} a month, starting {{firstPaymentDate}}. Here is the work regular gifts pay for.",
      "style": "soft",
      "variables": [
        {
          "name": "impactTitle1",
          "label": "Impact 1 title",
          "kind": "text",
          "default": "Food parcels every week"
        },
        {
          "name": "impactText1",
          "label": "Impact 1 line",
          "kind": "text",
          "default": "Packed by volunteers and delivered to families across the area."
        },
        {
          "name": "impactTitle2",
          "label": "Impact 2 title",
          "kind": "text",
          "default": "Advice that keeps people afloat"
        },
        {
          "name": "impactText2",
          "label": "Impact 2 line",
          "kind": "text",
          "default": "Free, confidential help with debt and housing."
        },
        {
          "name": "charityName",
          "label": "Charity name",
          "kind": "text",
          "default": null
        },
        {
          "name": "amount",
          "label": "Monthly amount",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstPaymentDate",
          "label": "First payment date",
          "kind": "text",
          "default": null
        },
        {
          "name": "manageUrl",
          "label": "Manage gift link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{charityName}}\n\nThank you for giving every month\n\nYour monthly gift is set up. Because it arrives every month, we can plan our work around it, and that makes it go further.\n\nMonthly gift\n\n{{amount}}\n\nFirst payment\n\n{{firstPaymentDate}}\n\nHere is some of the work regular gifts like yours pay for.\n\nFood parcels every week\n\nPacked by volunteers and delivered to families across the area.\n\nAdvice that keeps people afloat\n\nFree, confidential help with debt and housing.\n\nManage your gift {{manageUrl}}\n\nYou can change or stop your gift from that page whenever you like.\n\nWith thanks from everyone at {{charityName}}\n\nYou are receiving this because you set up a monthly gift to {{charityName}}."
    },
    {
      "id": "volunteer-shift-confirmed",
      "name": "Volunteer shift confirmed",
      "description": "A shift confirmation with the role, the time and place, who to ask for and what to bring.",
      "category": "nonprofit",
      "subject": "Confirmed: {{roleName}} on {{shiftDate}}",
      "preview": "{{shiftTime}} at {{locationName}}. Ask for {{coordinatorName}} when you arrive.",
      "style": "soft",
      "variables": [
        {
          "name": "charityName",
          "label": "Charity name",
          "kind": "text",
          "default": null
        },
        {
          "name": "roleName",
          "label": "Volunteer role",
          "kind": "text",
          "default": null
        },
        {
          "name": "shiftDate",
          "label": "Shift date",
          "kind": "text",
          "default": null
        },
        {
          "name": "shiftMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "shiftDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "shiftTime",
          "label": "Start and finish time",
          "kind": "text",
          "default": null
        },
        {
          "name": "locationName",
          "label": "Place",
          "kind": "text",
          "default": null
        },
        {
          "name": "locationAddress",
          "label": "Address",
          "kind": "text",
          "default": null
        },
        {
          "name": "coordinatorName",
          "label": "Who to ask for",
          "kind": "text",
          "default": null
        },
        {
          "name": "whatToBring",
          "label": "What to bring",
          "kind": "text",
          "default": "Comfortable clothes, closed-toe shoes and a water bottle"
        },
        {
          "name": "calendarUrl",
          "label": "Add to calendar link",
          "kind": "url",
          "default": null
        },
        {
          "name": "cancelUrl",
          "label": "Cancel shift link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{charityName}}\n\nYour shift is confirmed\n\nThank you for giving your time. Here is everything you need for the day.\n\n{{shiftMonth}}\n\n{{shiftDay}}\n\n{{roleName}}\n\n{{shiftTime}}\n\nWhere\n\n{{locationName}}, {{locationAddress}}\n\nAsk for\n\n{{coordinatorName}}\n\nBring\n\nComfortable clothes, closed-toe shoes and a water bottle\n\nAdd to calendar {{calendarUrl}}\n\nI can no longer make it {{cancelUrl}}\n\nIf your plans change, let us know as early as you can so another volunteer can take the shift.\n\nYou are receiving this because you signed up to volunteer with {{charityName}}."
    },
    {
      "id": "fundraising-appeal",
      "name": "Fundraising appeal",
      "description": "An appeal told through one story, with progress towards the target and a button to give.",
      "category": "nonprofit",
      "subject": "{{appealHeadline}}",
      "preview": "{{raisedAmount}} raised of {{targetAmount}} so far. The appeal closes on {{closingDate}}.",
      "style": "bold",
      "variables": [
        {
          "name": "charityName",
          "label": "Charity name",
          "kind": "text",
          "default": null
        },
        {
          "name": "appealHeadline",
          "label": "Headline, also the subject line",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyOpening",
          "label": "The story, in a short paragraph",
          "kind": "text",
          "default": null
        },
        {
          "name": "quoteText",
          "label": "A quote from someone in the story",
          "kind": "text",
          "default": null
        },
        {
          "name": "quoteName",
          "label": "Who said it",
          "kind": "text",
          "default": null
        },
        {
          "name": "raisedAmount",
          "label": "Raised so far",
          "kind": "text",
          "default": null
        },
        {
          "name": "targetAmount",
          "label": "Target",
          "kind": "text",
          "default": null
        },
        {
          "name": "supporterCount",
          "label": "Number of supporters",
          "kind": "text",
          "default": null
        },
        {
          "name": "closingDate",
          "label": "Appeal closes",
          "kind": "text",
          "default": null
        },
        {
          "name": "askText",
          "label": "What a gift does, in a sentence or two",
          "kind": "text",
          "default": null
        },
        {
          "name": "donateUrl",
          "label": "Donation link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderName",
          "label": "Signed by",
          "kind": "text",
          "default": null
        },
        {
          "name": "senderRole",
          "label": "Their role",
          "kind": "text",
          "default": null
        },
        {
          "name": "senderAddress",
          "label": "Postal address",
          "kind": "text",
          "default": null
        },
        {
          "name": "unsubscribe_url",
          "label": "Unsubscribe link, filled in by broadcasts and automations",
          "kind": "url",
          "default": ""
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{charityName}}\n\n{{appealHeadline}}\n\n{{storyOpening}}\n\n{{quoteText}}\n\n{{quoteName}}\n\nRaised so far\n\n{{raisedAmount}} of {{targetAmount}}\n\nSupporters\n\n{{supporterCount}}\n\nAppeal closes\n\n{{closingDate}}\n\n{{askText}}\n\nGive to the appeal {{donateUrl}}\n\n{{senderName}}, {{senderRole}}\n\nIf you have already given to this appeal, thank you. There is nothing more you need to do.\n\nYou are receiving this because you support {{charityName}} and agreed to hear about our appeals.\n\n{{senderAddress}}\n\nUnsubscribe "
    },
    {
      "id": "trip-itinerary",
      "name": "Trip itinerary",
      "description": "Every leg of a trip in date order, with the times and references a traveller is asked for.",
      "category": "travel",
      "subject": "Your itinerary for {{destination}}",
      "preview": "{{tripDates}}, booking {{bookingReference}}. Every leg of your trip in one place.",
      "style": "modern",
      "variables": [
        {
          "name": "companyName",
          "label": "Travel company",
          "kind": "text",
          "default": null
        },
        {
          "name": "bookingReference",
          "label": "Booking reference",
          "kind": "text",
          "default": null
        },
        {
          "name": "destination",
          "label": "Destination",
          "kind": "text",
          "default": null
        },
        {
          "name": "tripDates",
          "label": "Trip dates",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg1Date",
          "label": "Leg 1 date",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg1Title",
          "label": "Leg 1 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg1Detail",
          "label": "Leg 1 details",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg2Date",
          "label": "Leg 2 date",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg2Title",
          "label": "Leg 2 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg2Detail",
          "label": "Leg 2 details",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg3Date",
          "label": "Leg 3 date",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg3Title",
          "label": "Leg 3 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg3Detail",
          "label": "Leg 3 details",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg4Date",
          "label": "Leg 4 date",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg4Title",
          "label": "Leg 4 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "leg4Detail",
          "label": "Leg 4 details",
          "kind": "text",
          "default": null
        },
        {
          "name": "tripUrl",
          "label": "Trip page link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nBooking {{bookingReference}}\n\nYour trip to {{destination}}\n\nHere is your trip from start to finish, {{tripDates}}. Each leg lists the times and references you may be asked for on the way.\n\n01\n\n{{leg1Date}}: {{leg1Title}}\n\n{{leg1Detail}}\n\n02\n\n{{leg2Date}}: {{leg2Title}}\n\n{{leg2Detail}}\n\n03\n\n{{leg3Date}}: {{leg3Title}}\n\n{{leg3Detail}}\n\n04\n\n{{leg4Date}}: {{leg4Title}}\n\n{{leg4Detail}}\n\nView your trip {{tripUrl}}\n\nAll times are local. If anything changes, we will email you and update your trip page.\n\nYou are receiving this because you booked a trip with {{companyName}}."
    },
    {
      "id": "check-in-open",
      "name": "Check-in open",
      "description": "Says online check-in is open, with the flight, the baggage allowance and the time check-in closes.",
      "category": "travel",
      "subject": "Check-in is open for your flight to {{arrivalCity}}",
      "preview": "Flight {{flightNumber}} on {{departureDate}}. Online check-in closes {{checkInCloses}}.",
      "style": "dark",
      "variables": [
        {
          "name": "airlineName",
          "label": "Airline",
          "kind": "text",
          "default": null
        },
        {
          "name": "bookingReference",
          "label": "Booking reference",
          "kind": "text",
          "default": null
        },
        {
          "name": "flightNumber",
          "label": "Flight number",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureCity",
          "label": "Departure airport",
          "kind": "text",
          "default": null
        },
        {
          "name": "arrivalCity",
          "label": "Destination",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureDate",
          "label": "Departure date",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureTime",
          "label": "Departure time",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkInCloses",
          "label": "Online check-in closes",
          "kind": "text",
          "default": null
        },
        {
          "name": "cabinBag",
          "label": "Cabin bag allowance",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkedBag",
          "label": "Checked bag allowance",
          "kind": "text",
          "default": null
        },
        {
          "name": "checkInUrl",
          "label": "Check-in link",
          "kind": "url",
          "default": null
        },
        {
          "name": "manageBookingUrl",
          "label": "Manage booking link",
          "kind": "url",
          "default": null
        },
        {
          "name": "bagDropCloses",
          "label": "Bag drop closes, before departure",
          "kind": "text",
          "default": "60 minutes"
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{airlineName}}\n\nCheck-in is open\n\nYou can now check in for your flight to {{arrivalCity}}. Choose your seat and get your boarding pass in one go.\n\nBooking reference\n\n{{bookingReference}}\n\nFlight\n\n{{flightNumber}}, {{departureCity}} to {{arrivalCity}}\n\nDeparts\n\n{{departureDate}} at {{departureTime}}\n\nCheck-in closes\n\n{{checkInCloses}}\n\nCabin bag\n\n{{cabinBag}}\n\nChecked bag\n\n{{checkedBag}}\n\nCheck in now {{checkInUrl}}\n\nAdd a bag {{manageBookingUrl}}\n\nBag drop closes 60 minutes before departure. Bring the passport or ID you booked with.\n\nYou are receiving this because you have a flight booked with {{airlineName}}."
    },
    {
      "id": "booking-changed",
      "name": "Booking changed",
      "description": "A schedule change with the original and new times, and a choice to accept or ask for another option.",
      "category": "travel",
      "subject": "Your {{journeyName}} has a new time",
      "preview": "Now {{newTime}}. Accept it or ask for a different option by {{respondBy}}.",
      "style": "minimal",
      "variables": [
        {
          "name": "companyName",
          "label": "Airline or travel company",
          "kind": "text",
          "default": null
        },
        {
          "name": "bookingReference",
          "label": "Booking reference",
          "kind": "text",
          "default": null
        },
        {
          "name": "journeyName",
          "label": "Journey, such as flight to Lisbon",
          "kind": "text",
          "default": null
        },
        {
          "name": "oldTime",
          "label": "Original date and time",
          "kind": "text",
          "default": null
        },
        {
          "name": "newTime",
          "label": "New date and time",
          "kind": "text",
          "default": null
        },
        {
          "name": "changeReason",
          "label": "Why it changed",
          "kind": "text",
          "default": "This is a timetable change, and it applies to everyone booked on this departure."
        },
        {
          "name": "acceptUrl",
          "label": "Accept change link",
          "kind": "url",
          "default": null
        },
        {
          "name": "changeUrl",
          "label": "Ask for a change link",
          "kind": "url",
          "default": null
        },
        {
          "name": "respondBy",
          "label": "Reply by",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nBooking {{bookingReference}}\n\nYour travel time has changed\n\nThe time of your {{journeyName}} has changed. Everything else on your booking stays as it was.\n\nOriginal time\n\n{{oldTime}}\n\nNew time\n\n{{newTime}}\n\nThis is a timetable change, and it applies to everyone booked on this departure.\n\nPlease reply by {{respondBy}}\n\nIf the new time does not suit you, ask for a different option and we will come back to you with alternatives.\n\nAccept the new time {{acceptUrl}}\n\nAsk for a different option {{changeUrl}}\n\nYou are receiving this because you have a booking with {{companyName}}."
    },
    {
      "id": "trip-starts-soon",
      "name": "Trip starts soon",
      "description": "A reminder before departure, with when and where the trip starts and a checklist of documents.",
      "category": "travel",
      "subject": "Before you leave for {{destination}}",
      "preview": "You leave on {{departureDate}}. Here are the documents to pack.",
      "style": "modern",
      "variables": [
        {
          "name": "companyName",
          "label": "Travel company",
          "kind": "text",
          "default": null
        },
        {
          "name": "destination",
          "label": "Destination",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureDate",
          "label": "Departure date",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "departureTime",
          "label": "Departure time",
          "kind": "text",
          "default": null
        },
        {
          "name": "departurePlace",
          "label": "Departure airport or station",
          "kind": "text",
          "default": null
        },
        {
          "name": "bookingReference",
          "label": "Booking reference",
          "kind": "text",
          "default": null
        },
        {
          "name": "tripUrl",
          "label": "Trip page link",
          "kind": "url",
          "default": null
        },
        {
          "name": "emergencyPhone",
          "label": "Phone number while away",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nNearly time to go\n\nYour trip to {{destination}} starts soon. Here is when and where it begins.\n\n{{departureMonth}}\n\n{{departureDay}}\n\nDeparts {{departureTime}}\n\n{{departurePlace}}\n\nBefore you leave, check you have these with you. A missing document is far easier to sort out now than at the airport.\n\nPassport or ID card\n\nIt must be valid for the whole trip, and some countries want six months left on it when you arrive.\n\nVisa or entry permit\n\nCheck the entry rules for your destination and nationality before you go.\n\nTravel insurance\n\nYour policy number and the emergency phone line, saved on your phone.\n\nBooking confirmations\n\nYour booking reference is {{bookingReference}}. Keep it to hand for check-in and the hotel.\n\nView your trip {{tripUrl}}\n\nWhile you are away\n\nIf anything goes wrong on the trip, call us on {{emergencyPhone}}. Until then, reply to this email with any questions.\n\nYou are receiving this because you have a trip booked with {{companyName}}."
    },
    {
      "id": "application-received",
      "name": "Application received",
      "description": "Confirms an application arrived, with a status track and each next step and roughly when it happens.",
      "category": "recruiting",
      "subject": "We received your application for {{jobTitle}}",
      "preview": "Here is what happens next, and when you will hear from us.",
      "style": "minimal",
      "variables": [
        {
          "name": "companyName",
          "label": "Company name",
          "kind": "text",
          "default": null
        },
        {
          "name": "jobTitle",
          "label": "Job title",
          "kind": "text",
          "default": null
        },
        {
          "name": "receivedDate",
          "label": "Date received",
          "kind": "text",
          "default": null
        },
        {
          "name": "reviewPeriod",
          "label": "How long the review takes",
          "kind": "text",
          "default": "two weeks"
        }
      ],
      "kinds": [
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nThank you for applying\n\nYour application for {{jobTitle}} reached us on {{receivedDate}}. Here is what happens next.\n\nReceived\n\nReview\n\nInterviews\n\nDecision\n\nReview\n\nSomeone on the hiring team reads every application. Expect to hear from us within two weeks.\n\nInterviews\n\nIf we would like to talk, we will email you a link to choose a time.\n\nDecision\n\nWe tell everyone how it went, including when the answer is no.\n\nQuestions in the meantime? Reply to this email and it will reach the hiring team.\n\nThe hiring team at {{companyName}}\n\nYou are receiving this because you applied for a role at {{companyName}}."
    },
    {
      "id": "interview-invitation",
      "name": "Interview invitation",
      "description": "Invites a candidate to interview, says what it involves and links to a page to choose a time.",
      "category": "recruiting",
      "subject": "Interview invitation: {{jobTitle}} at {{companyName}}",
      "preview": "Choose a time that suits you by {{chooseBy}}.",
      "style": "modern",
      "variables": [
        {
          "name": "companyName",
          "label": "Company name",
          "kind": "text",
          "default": null
        },
        {
          "name": "jobTitle",
          "label": "Job title",
          "kind": "text",
          "default": null
        },
        {
          "name": "interviewFormat",
          "label": "Format",
          "kind": "text",
          "default": "Video call"
        },
        {
          "name": "duration",
          "label": "Length",
          "kind": "text",
          "default": "45 minutes"
        },
        {
          "name": "interviewers",
          "label": "Who they will meet, with roles",
          "kind": "text",
          "default": null
        },
        {
          "name": "schedulingUrl",
          "label": "Scheduling link",
          "kind": "url",
          "default": null
        },
        {
          "name": "chooseBy",
          "label": "Choose a time by",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nWe would like to meet you\n\nThank you for applying for the {{jobTitle}} role. We would like to invite you to an interview.\n\nFormat\n\nVideo call\n\nLength\n\n45 minutes\n\nYou will meet\n\n{{interviewers}}\n\nWhat to expect\n\nA conversation about the role and your experience, with time at the end for your questions.\n\nChoose a time {{schedulingUrl}}\n\nPlease choose a time by {{chooseBy}}. If none of the slots suit you, reply to this email and we will offer others.\n\nYou are receiving this because you applied for a role at {{companyName}}."
    },
    {
      "id": "interview-confirmed",
      "name": "Interview confirmed",
      "description": "Confirms an interview with the date and time, the format, who the candidate will meet and a link to join.",
      "category": "recruiting",
      "subject": "Your interview on {{interviewDate}} is confirmed",
      "preview": "{{interviewTime}}, {{timeZone}}. You will meet {{interviewers}}.",
      "style": "modern",
      "variables": [
        {
          "name": "companyName",
          "label": "Company name",
          "kind": "text",
          "default": null
        },
        {
          "name": "jobTitle",
          "label": "Job title",
          "kind": "text",
          "default": null
        },
        {
          "name": "interviewDate",
          "label": "Interview date",
          "kind": "text",
          "default": null
        },
        {
          "name": "interviewMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "interviewDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "interviewTime",
          "label": "Start time",
          "kind": "text",
          "default": null
        },
        {
          "name": "timeZone",
          "label": "Time zone",
          "kind": "text",
          "default": null
        },
        {
          "name": "interviewFormat",
          "label": "Format",
          "kind": "text",
          "default": "Video call"
        },
        {
          "name": "duration",
          "label": "Length",
          "kind": "text",
          "default": "45 minutes"
        },
        {
          "name": "interviewers",
          "label": "Who they will meet, with roles",
          "kind": "text",
          "default": null
        },
        {
          "name": "joinUrl",
          "label": "Join link",
          "kind": "url",
          "default": null
        },
        {
          "name": "rescheduleUrl",
          "label": "Reschedule link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nYour interview is confirmed\n\nThank you for choosing a time. Here is everything you need for your {{jobTitle}} interview.\n\n{{interviewMonth}}\n\n{{interviewDay}}\n\n{{interviewTime}}, {{timeZone}}\n\nVideo call, 45 minutes\n\nYou will meet {{interviewers}}. Use the button below to join a few minutes before the start.\n\nJoin the interview {{joinUrl}}\n\nNeed to reschedule? {{rescheduleUrl}}\n\nIf you need any adjustments to take part, such as captions or extra time, reply to this email and we will arrange them.\n\nYou are receiving this because you have an interview with {{companyName}}."
    },
    {
      "id": "application-update",
      "name": "Application update",
      "description": "A respectful decline that thanks the candidate, gives the decision plainly and offers feedback.",
      "category": "recruiting",
      "subject": "Your application for {{jobTitle}} at {{companyName}}",
      "preview": "Thank you for your time and your interest in {{companyName}}.",
      "style": "minimal",
      "variables": [
        {
          "name": "companyName",
          "label": "Company name",
          "kind": "text",
          "default": null
        },
        {
          "name": "jobTitle",
          "label": "Job title",
          "kind": "text",
          "default": null
        },
        {
          "name": "recruiterName",
          "label": "Recruiter name",
          "kind": "text",
          "default": null
        },
        {
          "name": "retentionPeriod",
          "label": "How long you keep their details",
          "kind": "text",
          "default": "12 months"
        }
      ],
      "kinds": [
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nAn update on your application\n\nThank you for applying for the {{jobTitle}} role, and for the time you put into it.\n\nWe have decided not to move forward with your application. We know this is not the answer you hoped for, and we wanted to tell you clearly rather than leave you waiting.\n\nIf you would like feedback, reply to this email and we will share what we can.\n\nWith best wishes,\n\n{{recruiterName}}\n\nWe would like to keep your details for 12 months in case a role comes up that suits you better. If you would rather we deleted them now, reply and say so.\n\nYou are receiving this because you applied for a role at {{companyName}}."
    },
    {
      "id": "offer-ready",
      "name": "Offer ready to sign",
      "description": "An offer ready to review and sign, with the start date, the manager and the date to sign by.",
      "category": "recruiting",
      "subject": "Your offer from {{companyName}}",
      "preview": "Read your offer for {{jobTitle}} and sign it by {{signBy}}.",
      "style": "classic",
      "variables": [
        {
          "name": "companyName",
          "label": "Company name",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": null
        },
        {
          "name": "jobTitle",
          "label": "Job title",
          "kind": "text",
          "default": null
        },
        {
          "name": "startDate",
          "label": "Start date",
          "kind": "text",
          "default": null
        },
        {
          "name": "managerName",
          "label": "Manager, with their role",
          "kind": "text",
          "default": null
        },
        {
          "name": "signBy",
          "label": "Sign by",
          "kind": "text",
          "default": null
        },
        {
          "name": "offerUrl",
          "label": "Offer link",
          "kind": "url",
          "default": null
        },
        {
          "name": "recruiterName",
          "label": "Recruiter name",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{companyName}}\n\nCongratulations, {{firstName}}\n\nWe are pleased to offer you the role of {{jobTitle}}. Your offer letter and contract are ready for you to read and sign.\n\nStart date\n\n{{startDate}}\n\nReporting to\n\n{{managerName}}\n\nSign by\n\n{{signBy}}\n\nReview and sign {{offerUrl}}\n\nTake the time you need to read it. If anything is unclear, reply to this email and {{recruiterName}} will talk it through with you.\n\nThe offer stays open until {{signBy}}. If you need more time, tell us before then.\n\nYou are receiving this because {{companyName}} has made you an offer."
    },
    {
      "id": "community-welcome",
      "name": "Community welcome",
      "description": "A welcome for a new member, with the guidelines in short and two first steps.",
      "category": "community",
      "subject": "Welcome to {{communityName}}",
      "preview": "The guidelines in short, and two good ways to start.",
      "style": "soft",
      "variables": [
        {
          "name": "communityName",
          "label": "Community name",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": null
        },
        {
          "name": "introductionsUrl",
          "label": "Introductions link",
          "kind": "url",
          "default": null
        },
        {
          "name": "guidelinesUrl",
          "label": "Guidelines link",
          "kind": "url",
          "default": null
        },
        {
          "name": "hostName",
          "label": "Signed by, name and role",
          "kind": "text",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{communityName}}\n\nWelcome, {{firstName}}\n\nYou are now a member of {{communityName}}. Here is how we look after each other, and a good way to start.\n\nOur guidelines, in short:\n\nBe kind, and assume good intent\n\nDisagree with ideas, not with people.\n\nShare, do not sell\n\nPost your own work when it adds to a conversation, not as an advert.\n\nRead the full guidelines {{guidelinesUrl}}\n\nGood first steps:\n\n01\n\nIntroduce yourself\n\nTell us who you are and what brought you here.\n\n02\n\nComplete your profile\n\nA photo and a line about you help other members recognise you.\n\nIntroduce yourself {{introductionsUrl}}\n\nSee you soon,\n\n{{hostName}}\n\nYou are receiving this because you joined {{communityName}}."
    },
    {
      "id": "meetup-announcement",
      "name": "Meetup announcement",
      "description": "A meetup announcement for your list, with the date and place, what is on and a link to book a seat.",
      "category": "community",
      "subject": "{{meetupName}} on {{meetupDate}}",
      "preview": "{{meetupTime}} at {{venueName}}. Here is what is on, and how to book a seat.",
      "style": "bold",
      "variables": [
        {
          "name": "communityName",
          "label": "Community name",
          "kind": "text",
          "default": null
        },
        {
          "name": "meetupName",
          "label": "Meetup name, also the headline",
          "kind": "text",
          "default": null
        },
        {
          "name": "meetupIntro",
          "label": "Introduction, a sentence or two",
          "kind": "text",
          "default": null
        },
        {
          "name": "meetupDate",
          "label": "Date",
          "kind": "text",
          "default": null
        },
        {
          "name": "meetupMonth",
          "label": "Month on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "meetupDay",
          "label": "Day on the date tile",
          "kind": "text",
          "default": null
        },
        {
          "name": "meetupTime",
          "label": "Start and finish time",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueName",
          "label": "Venue",
          "kind": "text",
          "default": null
        },
        {
          "name": "venueAddress",
          "label": "Venue address",
          "kind": "text",
          "default": null
        },
        {
          "name": "programmeTitle1",
          "label": "Programme item 1",
          "kind": "text",
          "default": null
        },
        {
          "name": "programmeText1",
          "label": "Programme item 1 details",
          "kind": "text",
          "default": null
        },
        {
          "name": "programmeTitle2",
          "label": "Programme item 2",
          "kind": "text",
          "default": null
        },
        {
          "name": "programmeText2",
          "label": "Programme item 2 details",
          "kind": "text",
          "default": null
        },
        {
          "name": "bookingUrl",
          "label": "Booking link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderAddress",
          "label": "Postal address",
          "kind": "text",
          "default": null
        },
        {
          "name": "unsubscribe_url",
          "label": "Unsubscribe link, filled in by broadcasts and automations",
          "kind": "url",
          "default": ""
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{communityName}}\n\n{{meetupName}}\n\n{{meetupIntro}}\n\n{{meetupMonth}}\n\n{{meetupDay}}\n\n{{meetupTime}}\n\n{{venueName}}, {{venueAddress}}\n\nWhat is on:\n\n{{programmeTitle1}}\n\n{{programmeText1}}\n\n{{programmeTitle2}}\n\n{{programmeText2}}\n\nBook a seat {{bookingUrl}}\n\nSpace is limited. If you book and then cannot come, please cancel so the seat can go to someone on the waiting list.\n\nYou are receiving this because you joined the {{communityName}} mailing list.\n\n{{senderAddress}}\n\nUnsubscribe "
    },
    {
      "id": "community-digest",
      "name": "Community digest",
      "description": "A weekly round-up of the threads members replied to most, with one link back to the community.",
      "category": "community",
      "subject": "This week in {{communityName}}: {{threadTitle1}}",
      "preview": "The four threads members replied to most this week.",
      "style": "dark",
      "variables": [
        {
          "name": "communityName",
          "label": "Community name",
          "kind": "text",
          "default": null
        },
        {
          "name": "weekLabel",
          "label": "Week, such as Week of 26 October",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadTitle1",
          "label": "Thread 1 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadSummary1",
          "label": "Thread 1 line, such as who started it and how many replied",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadTitle2",
          "label": "Thread 2 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadSummary2",
          "label": "Thread 2 line",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadTitle3",
          "label": "Thread 3 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadSummary3",
          "label": "Thread 3 line",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadTitle4",
          "label": "Thread 4 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "threadSummary4",
          "label": "Thread 4 line",
          "kind": "text",
          "default": null
        },
        {
          "name": "communityUrl",
          "label": "Community link",
          "kind": "url",
          "default": null
        },
        {
          "name": "settingsUrl",
          "label": "Notification settings link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Link",
        "Row",
        "Text"
      ],
      "text": "{{communityName}}\n\n{{weekLabel}}\n\nTop threads this week\n\nThese are the conversations members replied to most since last week.\n\n01\n\n{{threadTitle1}}\n\n{{threadSummary1}}\n\n02\n\n{{threadTitle2}}\n\n{{threadSummary2}}\n\n03\n\n{{threadTitle3}}\n\n{{threadSummary3}}\n\n04\n\n{{threadTitle4}}\n\n{{threadSummary4}}\n\nRead the threads {{communityUrl}}\n\nYou get this digest once a week as a member of {{communityName}}.\n\nChange how often you get this {{settingsUrl}}"
    },
    {
      "id": "membership-renewal",
      "name": "Membership renewal",
      "description": "A reminder that a membership is ending, with the date, the renewal price and what it includes.",
      "category": "community",
      "subject": "Your {{communityName}} membership ends on {{expiryDate}}",
      "preview": "Renew for {{renewalPrice}} and everything carries on without a break.",
      "style": "soft",
      "variables": [
        {
          "name": "benefitTitle1",
          "label": "Benefit 1 title",
          "kind": "text",
          "default": "Every member event"
        },
        {
          "name": "benefitText1",
          "label": "Benefit 1 line",
          "kind": "text",
          "default": "Meetups and workshops, free or at the member price."
        },
        {
          "name": "benefitTitle2",
          "label": "Benefit 2 title",
          "kind": "text",
          "default": "The members-only forum"
        },
        {
          "name": "benefitText2",
          "label": "Benefit 2 line",
          "kind": "text",
          "default": "Ask questions and share your work with other members."
        },
        {
          "name": "benefitTitle3",
          "label": "Benefit 3 title",
          "kind": "text",
          "default": "A say in how we run"
        },
        {
          "name": "benefitText3",
          "label": "Benefit 3 line",
          "kind": "text",
          "default": "A vote at the annual meeting on plans for the year ahead."
        },
        {
          "name": "communityName",
          "label": "Community name",
          "kind": "text",
          "default": null
        },
        {
          "name": "membershipType",
          "label": "Membership type",
          "kind": "text",
          "default": null
        },
        {
          "name": "expiryDate",
          "label": "Membership end date",
          "kind": "text",
          "default": null
        },
        {
          "name": "renewalPrice",
          "label": "Renewal price",
          "kind": "text",
          "default": null
        },
        {
          "name": "renewUrl",
          "label": "Renewal link",
          "kind": "url",
          "default": null
        }
      ],
      "kinds": [
        "Button",
        "Column",
        "Container",
        "Heading",
        "Row",
        "Text"
      ],
      "text": "{{communityName}}\n\nYour membership ends soon\n\nRenew before it ends and everything carries on without a break.\n\nMembership\n\n{{membershipType}}\n\nEnds on\n\n{{expiryDate}}\n\nRenewal price\n\n{{renewalPrice}}\n\nYour membership includes:\n\nEvery member event\n\nMeetups and workshops, free or at the member price.\n\nThe members-only forum\n\nAsk questions and share your work with other members.\n\nA say in how we run\n\nA vote at the annual meeting on plans for the year ahead.\n\nRenew membership {{renewUrl}}\n\nIf you do not renew, your access stops when the membership ends. You are welcome to rejoin whenever you like.\n\nYou are receiving this because you are a member of {{communityName}}."
    }
  ]
}
