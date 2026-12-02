/** Guides for business owners. Practical advice only: no invented figures, reviews or promises. */
export interface Section { h: string; p?: string[]; list?: string[] }
export interface Article { slug: string; title: string; description: string; date: string; picture: string; intro: string; sections: Section[] }

export const ARTICLES: Article[] = [
  {
    slug: "how-to-start-an-online-store-in-india", date: "2026-12-02", picture: "/photos/marketplace.jpg",
    title: "How to start an online store in India: a step by step guide",
    description: "What you need before you sell online, how to set up your shop in an afternoon, how to get paid and how to get your first orders.",
    intro: "You do not need a developer or a large budget to take your first online order. You need a clear list of what you sell, a way to get paid and a link you can share.",
    sections: [
      { h: "Gather these before you start", list: ["A business name you are happy to print", "A WhatsApp number customers can message", "Names, prices and one clear photo for your first ten products", "How you will deliver, and what you will charge for it", "A bank account for online payments"] },
      { h: "Check the rules that apply to you", p: ["Registration, GST and licences depend on what you sell, where you sell and how much. Food businesses, for example, have their own licensing. Ask an accountant or check the official portals before you take orders."] },
      { h: "Set up the shop", p: ["Pick the kind of business closest to yours. A website is created with your name in it. Then replace the sample words with your own, add products and turn on a way to get paid."] },
      { h: "Write your policies", p: ["Tell buyers how delivery, returns and refunds work, and how to reach you. Short, true sentences are better than copied legal text. Have a professional check them if your orders are large or your goods are regulated."] },
      { h: "Place a test order", p: ["Order from your own shop on your phone before you share it. Check the price, delivery charge, email and payment."] },
      { h: "Get your first orders", list: ["Send the link to existing customers who are happy to hear from you", "Put it in your WhatsApp and Instagram profiles", "Print a QR code on bills, bags and your counter", "Add new products every week so there is a reason to return"] },
    ],
  },
  {
    slug: "take-orders-on-whatsapp-without-losing-them", date: "2026-12-02", picture: "/photos/tiffin.jpg",
    title: "How to take orders on WhatsApp without losing any",
    description: "Chat orders get buried. Use a product link, one order list and clear statuses so every customer gets what they asked for.",
    intro: "WhatsApp is where many customers want to talk. It is a poor place to keep track of orders. Keep the conversation there and the order somewhere you can see it.",
    sections: [
      { h: "Where chat orders go wrong", list: ["The address arrives in three messages", "The price changed since the customer last asked", "Two people reply, or nobody does", "Payment is promised and never checked"] },
      { h: "Send a link, not a price list", p: ["A shop link lets the customer choose items, see the delivery charge and type the full address once. You get a numbered order with the total already worked out."] },
      { h: "Use the same four steps every time", list: ["Confirm the order", "Check the payment", "Ship or hand over", "Mark it delivered"] },
      { h: "Respect consent", p: ["Answering a customer who wrote to you is one thing. Sending offers later needs their agreement, and a simple way to stop. India's data protection law and WhatsApp's own rules both expect it."] },
    ],
  },
  {
    slug: "cash-on-delivery-upi-or-payment-gateway", date: "2026-12-02", picture: "/photos/grocery.jpg",
    title: "Cash on delivery, payment link or payment gateway: which should you use?",
    description: "How each way of getting paid works for a small online shop, what it costs you in effort and risk, and how to choose.",
    intro: "Offer the ways your customers already trust, then add more as orders grow.",
    sections: [
      { h: "Cash on delivery", p: ["Easy to start and familiar. The risk is yours: buyers can refuse a parcel, and cash has to be collected and counted. Confirm large orders by phone first."] },
      { h: "Payment link or UPI page", p: ["The customer pays you through a link you already own. You must check that the money arrived before marking the order paid. Never rely on a screenshot."] },
      { h: "Payment gateway", p: ["A gateway such as Razorpay takes cards, UPI and net banking and tells your shop when the payment succeeded. It charges a fee per payment and asks for business documents. Check its current fees and requirements on its own website."] },
      { h: "Selling abroad", p: ["Stripe is a common choice for international cards. New Indian businesses currently need an invitation to open an account, so plan ahead."] },
    ],
  },
  {
    slug: "seo-checklist-for-a-small-online-shop", date: "2026-12-02", picture: "/photos/classes.jpg",
    title: "SEO checklist for a small online shop",
    description: "Practical search steps you can finish this week: titles, product descriptions, photos, local details and Google Search Console.",
    intro: "No one can promise a position in search results. These steps help search engines understand your pages and help buyers choose you.",
    sections: [
      { h: "Say what and where", p: ["Use a title like what you sell, then your city, then your name. Write a description a person would want to click, and keep it honest."] },
      { h: "Give each product its own words", p: ["Describe size, material, use and care in your own sentences. Descriptions copied from a supplier appear on many sites and give nobody a reason to find yours."] },
      { h: "Use real photos", list: ["Daylight near a window", "A plain background", "The whole product, then a close detail", "A picture that shows its size"] },
      { h: "Register with Google", p: ["Add your shop to Google Search Console and submit the sitemap. If you serve customers at a location, set up a Google Business Profile with the same name, address and phone."] },
      { h: "Earn links honestly", p: ["Ask suppliers, local groups and partners who really know you to mention your shop. Buying links or joining link schemes breaks Google's rules and can hurt you."] },
    ],
  },
  {
    slug: "product-photos-with-your-phone", date: "2026-12-02", picture: "/photos/photography.jpg",
    title: "How to take product photos with your phone",
    description: "A simple home setup for clear, consistent product pictures that help buyers decide.",
    intro: "Buyers cannot touch your product. A clear photo does that work.",
    sections: [
      { h: "Light", p: ["Stand next to a large window with the light coming from the side. Turn off ceiling bulbs so colours stay true."] },
      { h: "Background", p: ["A sheet of white or plain coloured paper, curved from the wall to the table, removes edges and clutter."] },
      { h: "Framing", list: ["Wipe the lens", "Step back and zoom a little to avoid distortion", "Keep every product at the same distance", "Leave space around the item"] },
      { h: "Keep files small", p: ["Large pictures load slowly on mobile data. Resize to around 1,200 pixels wide before uploading."] },
    ],
  },
  {
    slug: "online-menu-for-restaurants-and-cafes", date: "2026-12-02", picture: "/photos/restaurant.jpg",
    title: "How to make an online menu customers can order from",
    description: "Organise categories, write item names that sell honestly, handle timings and take orders without a long phone call.",
    intro: "A good menu on a phone is short to scan and impossible to misread.",
    sections: [
      { h: "Order the categories by how people eat", p: ["Put the most ordered group first. Keep category names to one or two words."] },
      { h: "Write items clearly", list: ["Name the dish the way customers say it", "Mention portion size", "Mark choices such as half or full", "Remove items that are not available today"] },
      { h: "Set expectations", p: ["Show your hours, delivery area and delivery charge before the customer starts typing an address."] },
    ],
  },
  {
    slug: "how-to-choose-an-online-store-builder", date: "2026-12-02", picture: "/photos/digital.jpg",
    title: "How to choose an online store builder: eight questions to ask",
    description: "Compare store builders on the things that cost money later: commission, payments, domain, ownership of data and ease of editing.",
    intro: "Monthly prices are easy to compare. These questions find the costs that are not on the pricing page.",
    sections: [
      { h: "Eight questions", list: ["Is there a fee on every order, on top of the payment company's fee?", "Does the money go straight to your account?", "Can you use your own domain, and on which plan?", "Can you change the design yourself on a phone?", "Can you export your products, customers and orders?", "What happens to your shop if you stop paying?", "Are taxes included in the advertised price?", "Who answers when something breaks, and how fast?"] },
      { h: "Try before you pay", p: ["Open a free shop, add five real products and place an order from a friend's phone. One hour of testing tells you more than any comparison table."] },
    ],
  },
];

export const findArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
export const minutes = (a: Article) => Math.max(2, Math.round(JSON.stringify(a.sections).split(/\s+/).length / 180));
