# Data, speed and cost

## Where data lives
| Data | Place |
| --- | --- |
| Accounts, stores, products, offers, orders, pages | Supabase Postgres |
| Pictures | Supabase Storage |
| Request limits | Upstash Redis |
| Cart, chosen language | Shopper's browser |

Money is stored as whole paise or cents. Orders, stock and codes are decided in single database transactions.

## Upstash: use it for the right things
- Now: limiting sign-in and checkout attempts across servers.
- Next, when traffic justifies it: cache the public shop (store, products, offers) for a short time and clear it when the owner saves. Do not cache orders, stock checks or payments.
- [Pricing](https://upstash.com/pricing/redis): 500K commands a month free, then 0.20 US dollars per 100K. Check before relying on it.

## Making it faster and cheaper, in order
1. Resize pictures on upload and serve small versions. This saves the most on mobile data.
2. Render public shop pages from cache with clearing on save. Today every visit reads the database.
3. Fetch each store's data once per request.
4. Add database indexes only after measuring slow queries.

## Rust
Recommendation: do not rewrite in Rust now.
- A rewrite replaces working, tested code and the existing WhatsApp product, and would take months with no new features.
- A shop page mostly waits for the database and network. A faster language does not shorten that wait.
- Vercel, React, the editor and the payment libraries used here are JavaScript.
- Rust is worth it for one measured, processor-heavy job, such as bulk image processing, run as a small separate service.

No load test has been run, so there are no measured speed or cost figures yet.
