# Payments

ReplyKaro never holds a store's sales money. Each store connects its own accounts.

| Method | Flow | Marked paid by |
| --- | --- | --- |
| Cash on delivery | Order placed | Owner |
| Payment link | Order page shows the owner's link | Owner, after checking the money arrived |
| Razorpay | Server creates a Razorpay order with the store's keys; checkout opens; signature is checked on the server | Signature check, or asking Razorpay later |
| Stripe | Server creates a Checkout session; buyer returns | Asking Stripe; the return link alone proves nothing |

- Prices, discounts, delivery and stock are worked out in the database, never taken from the browser.
- Keys are encrypted with `TOKEN_ENCRYPTION_KEY`.
- If a buyer closes the tab after paying, the order is rechecked when the owner opens Overview or Orders.
- New Indian businesses need an [invitation for Stripe](https://support.stripe.com/questions/how-can-i-open-a-stripe-account-in-india).

## Your own subscriptions
Free, 999 and 1,999 rupees a month through the existing Razorpay subscription code.

## Not built
Provider webhooks, refunds from the dashboard, automatic release of stock from unpaid online orders, one-click Razorpay connect (needs [Technology Partner](https://razorpay.com/docs/partners/technology-partners/onboard-businesses/integrate-oauth) registration), tax invoices.

## Before launch
One real test payment with each provider's test keys, including a closed tab and a failed card.
