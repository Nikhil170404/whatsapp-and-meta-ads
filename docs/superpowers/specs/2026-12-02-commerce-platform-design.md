# replykaro.in: online stores for businesses

## Intent
replykaro.in becomes the place a business sells and manages orders. replykaro.com stays the auto-reply tool for Instagram, Facebook and WhatsApp. WhatsApp tools already here stay, listed after the store.

## Approaches considered
1. Build the store inside this Next.js and Supabase app. Reuses accounts, plans, billing and WhatsApp. **Chosen.**
2. Put Shopify or an open-source shop behind it. Faster catalogue features, but a second system to run and pay for.
3. Add Instagram and Facebook here too. Rejected: it would compete with replykaro.com.

## Built
Store setup, products, cart, checkout (cash, payment link, Razorpay, Stripe with the shop's own keys), orders, revenue, five templates, themes, layouts, section order, picture upload, logo maker, custom pages with policy drafts, three order email designs, per-page search data and sitemaps, own domains through Vercel, platform admin, email-code sign-in, pricing and legal pages.

## Page builder
Built on Puck (MIT). Pages are lists of fixed blocks with no custom HTML or script, checked on the server. Drafts are private until published. 24 templates by kind of business. Products can have sizes or choices.

Owners may connect their own Claude through the MCP endpoint with their API key (paid plans). It saves drafts and publishes only with confirmation. Claude Code supports the key header; in claude.ai request headers are in limited beta, so most owners there will need sign-in (OAuth), which is not built.

Meta's Astryx design system was considered and not adopted: it is in beta and would mean replacing the current styling.

## Day one and security
Choosing a kind of business at sign-up publishes a website at once, without any sample wording. `{business}`, `{city}`, `{phone}` and `{email}` follow the settings. Default pictures are drawn by `scripts/make-art.mjs`. Motion is the owner's choice and respects reduced-motion.

Payment keys and WhatsApp tokens are encrypted by the app. Customer names and addresses rely on the database host's disk encryption. All tables have row level security; store functions are callable by the server role only. Without Redis, visitor limits are per server only.

## Look and content
Each template has its own combination of top bar, opening, product style and category style (a test enforces this), with four colour sets each. 24 colour sets in all, checked for contrast; owners can pick their own background, text and button colours. Six letterings, three corner styles. Gallery pictures are made by `scripts/make-thumbs.mjs` with the app running. Template photographs are CC0 (`public/photos/CREDITS.json`); gym and product launch use drawn art. Developers get custom CSS (paid, no outside files) and a page code view. The platform admin can save their own design as a template for everyone. The site has a tutorial, FAQ, seven guides and structured data.

## Money
ReplyKaro never holds a shop's sales money. Prices and stock are decided in the database. Online payments are confirmed by Razorpay's signature or by asking the provider.

## Not built
| Item | What it needs |
| --- | --- |
| Instagram and Facebook inbox here, or a link to replykaro.com for email and DMs | The replykaro.com code and an agreed API |
| Email marketing campaigns | Consent for marketing email, unsubscribe, sending limits |
| Competitor and rank tracking | A paid data source (for example Ahrefs or Semrush API) and a cost per user |
| Payment provider webhooks | Today unpaid online orders are rechecked when the owner opens Overview or Orders |
| Automatic release of stock from abandoned online orders | A worker job |
| Coupons, separate stock and price per size, several photos per product, shipping partners, tax invoices | Next product work |
| Razorpay one-click connect | Razorpay Technology Partner registration |

## Backlinks
No automatic link schemes. Google lists widely distributed template links as link spam, so the credit on shop pages is `nofollow`. Search work is limited to good pages, structured data, sitemaps and honest advice.

## Before launch
1. Run `supabase/schema.sql` in Supabase.
2. Set `TOKEN_ENCRYPTION_KEY`, `RESEND_API_KEY`, `EMAIL_FROM` (verified domain), `ADMIN_EMAILS`, and for own domains `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`.
3. Set Upstash Redis so sign-in and checkout rate limits work.
4. Test one Razorpay and one Stripe payment with test keys.
5. Have a lawyer read the privacy, terms and refund pages.
6. Upgrade Next.js and other packages with known advisories.
