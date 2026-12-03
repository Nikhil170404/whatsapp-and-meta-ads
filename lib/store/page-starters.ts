/** First drafts a shop owner edits. {business} is replaced by the current name wherever the page is shown. They state nothing the owner has not decided: gaps are marked [like this]. */
export const PAGE_STARTERS = (shop: string) => [
  { title: "Privacy policy", body: `${shop} collects your name, mobile number, email and delivery address to deliver your order and to contact you about it.\n\nWe share these details only with the payment and delivery companies needed to complete the order. We do not sell them.\n\nTo see, correct or delete your details, contact us at [email or phone].` },
  { title: "Terms of sale", body: `By ordering from ${shop} you agree to these terms.\n\nPrices are shown at checkout and include [say whether tax is included]. An order is accepted when we confirm it.\n\nIf an item is unavailable we will tell you and refund any money paid for it.\n\nSeller: [legal business name, address, GSTIN if registered].` },
  { title: "Refunds and returns", body: `You can ask for a return within [number] days of delivery if the item is damaged, wrong or [other reasons].\n\nRefunds are sent to the way you paid within [number] working days.\n\nItems that cannot be returned: [list].` },
  { title: "Shipping", body: `We send orders within [number] working days. Delivery usually takes [number] days.\n\nWe deliver to [areas].` },
  { title: "Contact us", body: `${shop}\n[Address]\nPhone or WhatsApp: [number]\nEmail: [email]\nOpen: [days and hours]` },
];
