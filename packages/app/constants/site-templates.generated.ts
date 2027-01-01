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
      ]
    },
    {
      "id": "welcome",
      "name": "Welcome",
      "description": "Greets somebody who just signed up and asks them to confirm their address, with one button.",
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
      ]
    },
    {
      "id": "password-reset",
      "name": "Password reset",
      "description": "A password reset email with one button, the same link to paste, and when the link stops working.",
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
      ]
    },
    {
      "id": "welcome-card",
      "name": "Account created",
      "description": "Says a new account is ready, with one button to open it and the same link to paste.",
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
      ]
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
      ]
    },
    {
      "id": "magic-link",
      "name": "Magic link",
      "description": "Signs a person in without a password, with one button, the same link to paste and its expiry.",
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
      ]
    },
    {
      "id": "reset-password",
      "name": "Forgot password",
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
      ]
    },
    {
      "id": "security-alert",
      "name": "New sign-in alert",
      "description": "Tells a person about a new login to their account, with the time, the device and the place.",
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
      ]
    },
    {
      "id": "order-confirmation",
      "name": "Order confirmation",
      "description": "Confirms an order: the items with their prices, the delivery address and the day it should arrive.",
      "category": "commerce",
      "subject": "Your order {{orderNumber}} is confirmed",
      "preview": "What you ordered, what it cost and when it should arrive.",
      "style": "modern",
      "variables": [
        {
          "name": "merchantName",
          "label": "Store name",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": "there"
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
          "name": "estimatedDelivery",
          "label": "Estimated delivery",
          "kind": "text",
          "default": "3 to 5 business days"
        },
        {
          "name": "itemName1",
          "label": "Item 1",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemDetail1",
          "label": "Item 1, size or quantity",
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
          "name": "itemDetail2",
          "label": "Item 2, size or quantity",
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
          "name": "itemDetail3",
          "label": "Item 3, size or quantity",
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
          "name": "deliveryMethod",
          "label": "Delivery method",
          "kind": "text",
          "default": "Standard delivery"
        },
        {
          "name": "deliveryPrice",
          "label": "Delivery price",
          "kind": "text",
          "default": "Free"
        },
        {
          "name": "orderTotal",
          "label": "Total",
          "kind": "text",
          "default": null
        },
        {
          "name": "shipTo",
          "label": "Delivery name and address",
          "kind": "text",
          "default": null
        },
        {
          "name": "paymentMethod",
          "label": "Payment method",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Order link",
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
      ]
    },
    {
      "id": "order-shipped",
      "name": "Shipping confirmation",
      "description": "Says an order has shipped, with its number, the carrier, the delivery date and a tracking button.",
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
      ]
    },
    {
      "id": "invoice-receipt",
      "name": "Payment receipt",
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
      ]
    },
    {
      "id": "receipt",
      "name": "Order receipt",
      "description": "A receipt for an order: up to three items with their prices, the total and a link to the order.",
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
      ]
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
      ]
    },
    {
      "id": "payment-reminder",
      "name": "Payment reminder",
      "description": "A polite reminder of an unpaid invoice, with the amount, the day it was due and a button to pay it.",
      "category": "commerce",
      "subject": "Reminder: invoice {{invoiceNumber}} from {{merchantName}}",
      "preview": "{{amountDue}} was due on {{dueDate}}, and you can pay it online.",
      "style": "classic",
      "variables": [
        {
          "name": "merchantName",
          "label": "Business name",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": "there"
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
          "label": "Payment link",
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
      ]
    },
    {
      "id": "shipping-update",
      "name": "Shipping update",
      "description": "A dispatch notice with the tracking number and the day the parcel should arrive.",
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
          "default": "3 to 5 business days"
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
      ]
    },
    {
      "id": "thank-you-for-your-purchase",
      "name": "Thank you for your purchase",
      "description": "Thanks a customer after the order arrives, says how to get help or return it, and asks for a review.",
      "category": "commerce",
      "subject": "Thank you for your purchase",
      "preview": "A note from {{merchantName}}, with where to get help and how to send something back.",
      "style": "soft",
      "variables": [
        {
          "name": "merchantName",
          "label": "Store name",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": "there"
        },
        {
          "name": "itemName",
          "label": "What they bought, such as the canvas tote",
          "kind": "text",
          "default": "your order"
        },
        {
          "name": "orderNumber",
          "label": "Order number",
          "kind": "text",
          "default": null
        },
        {
          "name": "returnPeriod",
          "label": "Time to return it, such as 30 days",
          "kind": "text",
          "default": null
        },
        {
          "name": "reviewUrl",
          "label": "Review link",
          "kind": "url",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Order link",
          "kind": "url",
          "default": null
        },
        {
          "name": "senderName",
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
      ]
    },
    {
      "id": "trial-ending",
      "name": "Trial ending",
      "description": "Says when a trial ends, what happens on that day and where to choose a plan.",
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
      ]
    },
    {
      "id": "subscription-renewal",
      "name": "Subscription renewal",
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
      ]
    },
    {
      "id": "payment-failed",
      "name": "Payment failed",
      "description": "Says a card was declined, when the charge is tried again and what happens if that fails too.",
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
      ]
    },
    {
      "id": "notification",
      "name": "Notification",
      "description": "Tells a person about one event: a headline, a line, a quote if there is one, and a link.",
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
      ]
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
      ]
    },
    {
      "id": "booking-confirmed",
      "name": "Booking confirmation",
      "description": "Confirms a booking with the date, the length and the place, and the time zone spelled out.",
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
      ]
    },
    {
      "id": "feedback-request",
      "name": "Feedback request",
      "description": "Asks how one order, call or visit went, with a link to answer and an easy way to say no.",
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
      ]
    },
    {
      "id": "newsletter",
      "name": "Newsletter",
      "description": "One lead story with a picture, three short ones with a link each, and the unsubscribe link.",
      "category": "marketing",
      "subject": "{{headline}}",
      "preview": "Also in this issue: {{storyTitle1}}, {{storyTitle2}} and {{storyTitle3}}.",
      "style": "classic",
      "variables": [
        {
          "name": "newsletterName",
          "label": "Newsletter name",
          "kind": "text",
          "default": null
        },
        {
          "name": "issueLabel",
          "label": "Issue, such as Issue 12, May 2027",
          "kind": "text",
          "default": null
        },
        {
          "name": "headline",
          "label": "Headline of the lead story, also the subject",
          "kind": "text",
          "default": null
        },
        {
          "name": "heroImage",
          "label": "Picture of the lead story (1200x600 or wider)",
          "kind": "image",
          "default": null
        },
        {
          "name": "lead",
          "label": "First lines of the lead story",
          "kind": "text",
          "default": null
        },
        {
          "name": "readMoreUrl",
          "label": "Link to the lead story",
          "kind": "url",
          "default": null
        },
        {
          "name": "storyTitle1",
          "label": "Story 1 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyText1",
          "label": "Story 1 in a sentence",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyUrl1",
          "label": "Story 1 link",
          "kind": "url",
          "default": null
        },
        {
          "name": "storyTitle2",
          "label": "Story 2 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyText2",
          "label": "Story 2 in a sentence",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyUrl2",
          "label": "Story 2 link",
          "kind": "url",
          "default": null
        },
        {
          "name": "storyTitle3",
          "label": "Story 3 title",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyText3",
          "label": "Story 3 in a sentence",
          "kind": "text",
          "default": null
        },
        {
          "name": "storyUrl3",
          "label": "Story 3 link",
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
        "Img",
        "Link",
        "Row",
        "Text"
      ]
    },
    {
      "id": "product-announcement",
      "name": "Product announcement",
      "description": "A release note with a cover picture, a headline, three numbered changes and a link to the full entry.",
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
          "default": null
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
      ]
    },
    {
      "id": "abandoned-cart",
      "name": "Abandoned cart",
      "description": "Shows a shopper what is still in the cart, with the prices, the total and a button to finish.",
      "category": "marketing",
      "subject": "You left something in your cart",
      "preview": "Your cart at {{merchantName}} is saved, so you can pick up where you left off.",
      "style": "bold",
      "variables": [
        {
          "name": "merchantName",
          "label": "Store name",
          "kind": "text",
          "default": null
        },
        {
          "name": "firstName",
          "label": "First name",
          "kind": "text",
          "default": "there"
        },
        {
          "name": "itemName1",
          "label": "Item 1",
          "kind": "text",
          "default": null
        },
        {
          "name": "itemDetail1",
          "label": "Item 1, size or quantity",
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
          "name": "itemDetail2",
          "label": "Item 2, size or quantity",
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
          "name": "cartTotal",
          "label": "Total",
          "kind": "text",
          "default": null
        },
        {
          "name": "cartUrl",
          "label": "Cart link",
          "kind": "url",
          "default": null
        },
        {
          "name": "deliveryNote",
          "label": "Delivery and returns, in a sentence or two",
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
      ]
    },
    {
      "id": "win-back",
      "name": "Win-back",
      "description": "Writes to a customer who has not been back for a while: what is new, and a code with its last day.",
      "category": "marketing",
      "subject": "It has been a while",
      "preview": "What is new at {{companyName}}, and {{offer}} until {{expiryDate}}.",
      "style": "soft",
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
          "default": "there"
        },
        {
          "name": "lastVisit",
          "label": "Last visit, such as March",
          "kind": "text",
          "default": "your last visit"
        },
        {
          "name": "newsTitle1",
          "label": "First thing that is new",
          "kind": "text",
          "default": null
        },
        {
          "name": "newsText1",
          "label": "First thing, in a sentence",
          "kind": "text",
          "default": null
        },
        {
          "name": "newsTitle2",
          "label": "Second thing that is new",
          "kind": "text",
          "default": null
        },
        {
          "name": "newsText2",
          "label": "Second thing, in a sentence",
          "kind": "text",
          "default": null
        },
        {
          "name": "offer",
          "label": "Offer, such as 20% off your next order",
          "kind": "text",
          "default": null
        },
        {
          "name": "offerCode",
          "label": "Code for the offer",
          "kind": "text",
          "default": null
        },
        {
          "name": "expiryDate",
          "label": "Last day of the offer",
          "kind": "text",
          "default": null
        },
        {
          "name": "actionUrl",
          "label": "Link to your shop or app",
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
      ]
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
          "default": null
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
      ]
    },
    {
      "id": "waitlist-invite",
      "name": "Waitlist invitation",
      "description": "Tells somebody on a waitlist that a place is free, with one button and the last day to claim it.",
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
          "default": "an earlier date"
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
      ]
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
      ]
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
      ]
    },
    {
      "id": "rsvp-confirmed",
      "name": "RSVP confirmation",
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
      ]
    },
    {
      "id": "event-reminder",
      "name": "Event reminder",
      "description": "A reminder before the day with the time, the place, directions and a link for anyone who cannot come.",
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
      ]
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
      ]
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
      ]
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
      ]
    },
    {
      "id": "table-reservation",
      "name": "Restaurant reservation",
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
      ]
    },
    {
      "id": "stay-confirmed",
      "name": "Hotel booking confirmation",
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
      ]
    },
    {
      "id": "before-you-arrive",
      "name": "Hotel pre-arrival",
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
      ]
    },
    {
      "id": "review-your-stay",
      "name": "Hotel review request",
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
      ]
    },
    {
      "id": "appointment-confirmed",
      "name": "Appointment confirmation",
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
      ]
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
      ]
    },
    {
      "id": "secure-message",
      "name": "Patient portal message",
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
      ]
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
      ]
    },
    {
      "id": "enrolment-confirmed",
      "name": "Course enrolment confirmation",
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
      ]
    },
    {
      "id": "class-starting-soon",
      "name": "Online class reminder",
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
      ]
    },
    {
      "id": "assignment-due",
      "name": "Assignment reminder",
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
      ]
    },
    {
      "id": "certificate-earned",
      "name": "Course completion certificate",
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
      ]
    },
    {
      "id": "new-listing-match",
      "name": "New property listing",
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
      ]
    },
    {
      "id": "viewing-booked",
      "name": "Property viewing confirmation",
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
      ]
    },
    {
      "id": "offer-update",
      "name": "Property offer accepted",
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
      ]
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
      ]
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
      ]
    },
    {
      "id": "monthly-gift-welcome",
      "name": "Monthly donor welcome",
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
      ]
    },
    {
      "id": "volunteer-shift-confirmed",
      "name": "Volunteer shift confirmation",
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
      ]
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
      ]
    },
    {
      "id": "trip-itinerary",
      "name": "Travel itinerary",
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
      ]
    },
    {
      "id": "check-in-open",
      "name": "Flight check-in",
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
      ]
    },
    {
      "id": "booking-changed",
      "name": "Travel schedule change",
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
      ]
    },
    {
      "id": "trip-starts-soon",
      "name": "Trip reminder",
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
      ]
    },
    {
      "id": "application-received",
      "name": "Job application received",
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
      ]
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
      ]
    },
    {
      "id": "interview-confirmed",
      "name": "Interview confirmation",
      "description": "Confirms an interview: the date and time, the format, who the candidate will meet and a link to join.",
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
      ]
    },
    {
      "id": "application-update",
      "name": "Job application rejection",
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
      ]
    },
    {
      "id": "offer-ready",
      "name": "Job offer",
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
      ]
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
      ]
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
      ]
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
      ]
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
      ]
    }
  ]
}
