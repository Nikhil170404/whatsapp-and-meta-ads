# Editing, defaults and automation

## What makes it easier than a typical WordPress setup
No hosting, themes or plugins to install. A website exists after three fields. Owners click words to type, drag blocks, and cannot break the layout with code.

## Page builder
17 block types: opening (12 styles), heading, text, picture, picture and text, buttons, products (11 styles, 5 category styles), points, gallery, moving pictures, scrolling line, price list, questions, video, contact, announcement, space. Save draft is private; Publish is public. Developers can edit a page as code and add custom CSS (paid; no outside files or scripts).

## Change it once
| Change | Updates |
| --- | --- |
| Business name | Header, footer, search titles, emails, WhatsApp share text, and any text using `{business}` |
| Logo | Header, browser tab icon, emails |
| City, phone, email | Any `{city}`, `{phone}`, `{email}` text |
| Colours, lettering, corners, top bar | Every page; colours also in emails |

Text an owner typed with the old name written out stays as typed. Use `{business}` to keep it automatic.

## Do platform updates affect existing stores?
A template is copied into the store when chosen, so editing built-in templates later does not change live stores. Changes to how a block is drawn do affect every store, so check the screenshots before releasing. Database changes are written to add columns with defaults and can be run again.

## Different menus on different pages
There is one menu for the whole store. Each page can still have its own buttons and announcement strip.

## API and your own AI
`/api/mcp` with an API key (paid plans). Tools: read the store and block guide, draft pages, publish with confirmation, apply a template, change settings including menu and language, add hidden products, list offers, draft offers switched off. Claude Code works with the key header. Signing in from claude.ai for everyone needs OAuth, not built.

## Languages
Fixed shop words in 20 languages, right to left for Urdu and Arabic. Owner text is not translated. Reaching 100 or more means machine translation through a paid service such as Google Cloud Translation, or the shopper's own browser translation. Have native speakers read the built-in words.
