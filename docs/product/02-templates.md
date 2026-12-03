# The 24 templates

The "needs" columns are design judgement from general shop practice, not user research. Baymard publishes tested [industry findings](https://baymard.com/industries); for fashion it reports many leading sites miss in-scale and on-model pictures.

| Template | Group | Top bar / opening / products / categories | Lettering, corners | Colour sets | Visitor mainly needs | Still missing |
| --- | --- | --- | --- | --- | --- | --- |
| Marketplace | Shops | bar / tiles / market / circles | sans, soft | cobalt, ink, tomato, midnight | Fast search, categories, discounts | Sub-categories, brand filter, price filter and sorting |
| Grocery and kirana | Shops | bar / compact / rows / circles | rounded, round | mint, sunny, forest, clean | Quick repeat adding, delivery slots | Weight choices with own prices, delivery slots, reorder |
| Electronics | Shops | left / float / bento / tabs | modern, soft | midnight, navy, ink, sky | Specifications and warranty | Specification table, compare, serial and warranty |
| Medical and wellness | Shops | line / side / market / side | rounded, soft | ocean, sky, mint, slate | Trust and legal care | Prescription upload and licence checks. Do not sell prescription medicine without them |
| Hardware and tools | Shops | bar / split / table / tabs | condensed, sharp | sunny, slate, terracotta, ink | Part numbers and bulk | Item codes, bulk price, quote request |
| Clothing | Fashion | line / behind / large / tabs | sans, sharp | ink, sand, midnight, rose | Size confidence | Size chart, colour pictures, stock per size, exchange flow |
| Sarees and ethnic wear | Fashion | center / editorial / overlay / top | classic, soft | rose, emerald, terracotta, plum | Fabric detail up close | Several photos, zoom, blouse option with price |
| Jewellery | Fashion | center / type / frame / tabs | classic, sharp | luxe, ink, emerald, sand | Close-up and trust | Zoom, purity and certificate fields, secure delivery note |
| Footwear | Fashion | left / poster / grid / top | condensed, sharp | lime, navy, ink, tomato | Size and fit | Stock per size, size guide |
| Beauty products | Fashion | center / circle / circle / circles | serif, round | plum, rose, lavender, sand | Ingredients, shades | Shade swatches, expiry and ingredients |
| Restaurant | Food | left / profile / menu / tabs | sans, soft | tomato, saffron, midnight, forest | Fast menu ordering | Add-ons, veg marks, timings that pause ordering, table QR |
| Cafe | Food | line / split / menu / top | serif, soft | cocoa, sand, olive, luxe | Order ahead | Pickup time, add-ons |
| Bakery and cakes | Food | center / circle / rows / top | rounded, round | terracotta, rose, sunny, cocoa | Made to order | Delivery date, message on cake, advance payment |
| Tiffin and home food | Food | bar / float / menu / circles | rounded, soft | olive, saffron, mint, tomato | Weekly plans | Subscriptions and delivery days |
| Sweets and snacks | Food | center / poster / rail / tabs | classic, round | saffron, berry, emerald, tomato | Gifting and festivals | Gift note, several addresses, weight choices |
| Salon and spa | Services | center / editorial / grid / top | serif, round | sand, plum, rose, berry | Booking | Time slots, staff choice |
| Gym and fitness | Services | left / poster / grid / tabs | condensed, sharp | lime, midnight, tomato, navy | Membership | Recurring payments, class timetable |
| Coaching and classes | Services | bar / tiles / grid / top | modern, soft | lavender, sky, sunny, navy | Enrolment | Batches, fees in parts, enquiry form |
| Repair and home services | Services | left / side / grid / top | sans, soft | slate, sunny, cobalt, terracotta | Request a visit | Request form with photo, area check |
| Clinic | Services | line / float / grid / top | rounded, round | sky, ocean, mint, clean | Appointments | Slots and privacy care. Do not collect health records here |
| Photography and studio | Creators | line / behind / bento / none | modern, sharp | ink, midnight, sand, luxe | Large work, enquiries | Project pages, enquiry form |
| Art and handmade | Creators | left / tiles / frame / top | serif, soft | forest, terracotta, sand, lavender | One-off pieces | Sold marker, commission request |
| Courses and downloads | Creators | line / type / rows / tabs | modern, soft | navy, lavender, lime, midnight | Instant delivery | Automatic file delivery after payment |
| One product launch | Creators | center / circle / large / none | sans, round | lavender, tomato, ink, ocean | One strong story | Pre-order, waitlist |

## Rules for any new template
- Its own combination of top bar, opening, product style and categories (a test enforces it).
- Four colour sets, each passing contrast checks.
- No invented reviews, awards or prices in starting text.
- Check at 320, 768 and 1440 pixels wide.
- Run `node scripts/make-thumbs.mjs` with the app running to refresh gallery pictures.
