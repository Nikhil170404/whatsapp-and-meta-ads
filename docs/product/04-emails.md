# Emails

Needs `RESEND_API_KEY` and `EMAIL_FROM` on a domain verified in Resend. Without them orders still work and no mail is sent. A failed email never fails an order.

| Event | Trigger | Buyer (if an email was given) | Owner (if an alert email is set) |
| --- | --- | --- | --- |
| Order placed | Checkout | Yes | Yes |
| Paid | Provider confirms, or owner presses Mark paid | Yes | Yes |
| Shipped | Owner marks shipped | Yes | No |
| Delivered | Owner marks delivered | Yes | No |
| Cancelled | Owner cancels | Yes | No |
| Sign-in code | Sign in by email | To the person signing in | |

Owners choose one of three designs and add a message; `{business}`, `{city}`, `{phone}` and `{email}` fill from settings. The order emails are written in English.

## Not built
Refund email, abandoned cart, back in stock, marketing campaigns (these need marketing consent and unsubscribe), delivery retries, a log of sent mail.

## Known limit
The older subscription emails in `lib/notifications/email.ts` send from a Gmail address, which Resend will not accept. Move them to `EMAIL_FROM`.
