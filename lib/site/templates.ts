/** Starting designs by kind of business. Words are placeholders the owner replaces: no invented claims. */
import { makeSite, type SiteData } from "./blocks";

export interface SiteTemplate { id: string; name: string; group: string; theme: string; accent?: string; font: string; corners: string; layout: string; category_nav: string; sample: { name: string; price: number; category: string }[]; data: SiteData }

type Shape = "shop" | "market" | "menu" | "services" | "story" | "launch";
type Row = [id: string, name: string, group: string, theme: string, accent: string, shape: Shape, headline: string, intro: string, items: string];

const ROWS: Row[] = [
  ["marketplace", "Marketplace", "Shops", "clean", "#1f4fd1", "market", "Everything in one place", "Search, compare and order from our full range.", "Wireless earbuds:Electronics:1499,Steel water bottle:Home:449,School backpack:Bags:899,Desk lamp:Home:699"],
  ["grocery", "Grocery and kirana", "Shops", "clean", "#1a7f37", "market", "Your daily needs, delivered", "Order from your neighbourhood store.", "Basmati rice 5 kg:Staples:620,Sunflower oil 1 L:Staples:155,Toor dal 1 kg:Pulses:165,Tea 500 g:Drinks:260"],
  ["electronics", "Electronics", "Shops", "midnight", "", "market", "Gadgets and accessories", "Find the right device and the parts that go with it.", "Fast charger:Power:799,USB-C cable:Cables:249,Bluetooth speaker:Audio:1899,Phone cover:Covers:299"],
  ["pharmacy", "Medical and wellness", "Shops", "clean", "#0b6e75", "market", "Health products near you", "Order wellness and personal care items.", "Digital thermometer:Devices:220,Hand sanitiser:Care:120,First aid kit:Care:450,Hot water bag:Care:280"],
  ["hardware", "Hardware and tools", "Shops", "clean", "#a4520a", "market", "Tools and fittings", "Parts for home repairs and building work.", "Claw hammer:Tools:320,LED bulb 9 W:Electrical:95,Pipe wrench:Tools:540,Wall paint 1 L:Paint:380"],
  ["fashion", "Clothing", "Fashion", "clean", "#111714", "shop", "New season, new wardrobe", "Pick your size and order in a few taps.", "Cotton shirt:Shirts:899,Straight jeans:Jeans:1299,Printed kurta:Kurtas:749,Hooded sweatshirt:Winter:1099"],
  ["saree", "Sarees and ethnic wear", "Fashion", "rose", "", "story", "Woven for the occasions you remember", "Sarees, dupattas and festive wear.", "Silk saree:Silk:2499,Cotton saree:Cotton:899,Chanderi dupatta:Dupatta:649,Linen saree:Linen:1599"],
  ["jewellery", "Jewellery", "Fashion", "luxe", "", "story", "Pieces made to be worn often", "Earrings, necklaces and gifts.", "Pearl earrings:Earrings:799,Layered necklace:Necklaces:1499,Bangle set:Bangles:999,Silver ring:Rings:1199"],
  ["footwear", "Footwear", "Fashion", "midnight", "#f0a33a", "shop", "Shoes for every day", "Choose your size and walk out happy.", "Running shoes:Sports:2199,Leather sandals:Sandals:1099,Canvas sneakers:Casual:1399,Flip flops:Casual:349"],
  ["beauty", "Beauty products", "Fashion", "rose", "#7d3c8c", "shop", "Care that fits your routine", "Skin, hair and makeup products.", "Face wash:Skin:299,Hair oil:Hair:249,Lip tint:Makeup:349,Body lotion:Skin:399"],
  ["restaurant", "Restaurant", "Food", "saffron", "", "menu", "Hot food, ordered in a minute", "Choose from our menu and we will start cooking.", "Paneer tikka:Starters:240,Veg biryani:Mains:220,Butter naan:Breads:50,Gulab jamun:Sweets:90"],
  ["cafe", "Cafe", "Food", "luxe", "#c98d55", "menu", "Coffee and something fresh", "Order ahead and pick it up warm.", "Cappuccino:Coffee:160,Cold brew:Coffee:190,Veg sandwich:Food:180,Brownie:Bakes:140"],
  ["bakery", "Bakery and cakes", "Food", "saffron", "#8c3f5d", "menu", "Baked fresh for your day", "Cakes, breads and treats made to order.", "Chocolate cake:Cakes:650,Butter cookies:Cookies:220,Sourdough loaf:Breads:260,Cupcake box:Cakes:380"],
  ["tiffin", "Tiffin and home food", "Food", "clean", "#b4530a", "menu", "Home-style meals every day", "Order a single meal or plan your week.", "Veg thali:Meals:130,Dal rice:Meals:100,Extra roti:Extras:15,Curd:Extras:30"],
  ["sweets", "Sweets and snacks", "Food", "saffron", "#9b1c31", "menu", "Sweets for every celebration", "Boxes for festivals, gifts and guests.", "Kaju katli 500 g:Sweets:520,Besan ladoo 500 g:Sweets:300,Namkeen mix:Snacks:150,Gift box:Gifts:750"],
  ["salon", "Salon and spa", "Services", "rose", "#6d4c7d", "services", "Look good, feel rested", "See our services and message us to book.", ""],
  ["gym", "Gym and fitness", "Services", "midnight", "#c6f24e", "services", "Train with a plan", "Memberships, classes and personal training.", ""],
  ["classes", "Coaching and classes", "Services", "clean", "#24478f", "services", "Learn with a teacher who knows you", "Courses, timings and fees.", ""],
  ["repair", "Repair and home services", "Services", "clean", "#8a5a00", "services", "Something broken? We will fix it", "Tell us the problem and pick a time.", ""],
  ["clinic", "Clinic", "Services", "clean", "#0f6b8f", "services", "Care close to home", "Timings, services and how to book a visit.", ""],
  ["photography", "Photography and studio", "Creators", "luxe", "", "story", "Photographs worth keeping", "Weddings, portraits and product shoots.", "Portrait session:Sessions:3500,Product shoot:Sessions:5000,Framed print:Prints:1200,Photo book:Prints:2200"],
  ["art", "Art and handmade", "Creators", "saffron", "#32594a", "story", "Made by hand, one at a time", "Original work and made-to-order pieces.", "Clay mug:Pottery:450,Wall hanging:Textile:890,Art print:Prints:350,Journal:Paper:290"],
  ["digital", "Courses and downloads", "Creators", "midnight", "#9be7c4", "launch", "Learn it at your own pace", "Guides, templates and lessons you can buy today.", "Starter guide:Guides:199,Template pack:Templates:499,Video course:Courses:1499,One to one call:Calls:999"],
  ["launch", "One product launch", "Creators", "clean", "#4a2fbd", "launch", "One product, made properly", "Explain what it does and why you made it.", "The product:Product:1999,Spare part:Extras:299"],
];

const NO_PHOTO = ["gym", "launch"];
export const templatePicture = (id: string) => (NO_PHOTO.includes(id) ? `/art/${id}.svg` : `/photos/${id}.jpg`);

const LOOK: Record<string, [font: string, corners: string]> = {
  fashion: ["sans", "sharp"], saree: ["serif", "soft"], jewellery: ["serif", "sharp"], beauty: ["serif", "round"], footwear: ["sans", "sharp"],
  restaurant: ["sans", "soft"], cafe: ["serif", "soft"], bakery: ["rounded", "round"], tiffin: ["rounded", "soft"], sweets: ["serif", "round"],
  salon: ["serif", "round"], gym: ["sans", "sharp"], classes: ["sans", "soft"], clinic: ["rounded", "soft"], photography: ["serif", "sharp"],
  art: ["serif", "soft"], grocery: ["rounded", "soft"], pharmacy: ["rounded", "soft"],
};

const POINTS = { title: "Ordering from {business}", items: [{ title: "Order online", text: "Choose what you want and place your order in a few taps." }, { title: "Pay your way", text: "Pick from the payment choices shown at checkout." }, { title: "Ask first", text: "Contact us if you need help choosing." }] };
const HOW = { title: "Questions", items: [{ q: "How do I order?", a: "Add items to your cart, enter your address and place the order." }, { q: "How do I check my order?", a: "Keep the order page open or bookmark it. It shows the status." }] };

function build(id: string, shape: Shape, headline: string, intro: string): SiteData {
  const picture = templatePicture(id);
  const hero = (layout: string, tone: string, extra: object = {}) => ["Hero", { title: headline, text: intro, image: picture, layout, tone, ...extra }] as [string, Record<string, unknown>];
  // Words in curly brackets fill themselves from the shop's settings.
  const details = { address: "{city}", hours: "", phone: "{phone}", email: "{email}" };
  const contact: [string, Record<string, unknown>] = ["Contact", { title: "Contact {business}", ...details }];
  const questions: [string, Record<string, unknown>] = ["Questions", HOW];
  const points: [string, Record<string, unknown>] = ["Features", POINTS];
  if (shape === "market") return makeSite([hero("compact", "plain"), ["Products", { title: "Shop", layout: "market", search: "yes", filter: "side" }], points, contact]);
  if (shape === "menu") return makeSite([hero("profile", "plain", { buttonLabel: "" }), ["Products", { title: "Menu", layout: "menu", search: "yes", filter: "top" }], ["Contact", { title: "Find {business}", ...details }]]);
  if (shape === "services") return makeSite([hero("side", "plain", { buttonLabel: "See prices", buttonLink: "#prices" }), ["PriceList", { title: "Services and prices" }], ["PictureText", { title: "About {business}" }], ["Gallery"], questions, contact]);
  if (shape === "story") return makeSite([hero("editorial", "plain", { align: "center", buttonLabel: "See the collection" }), ["Products", { title: "Collection", layout: "large", filter: "top" }], ["PictureText", { title: "How we make it", side: "right" }], ["Gallery"], contact]);
  if (shape === "launch") return makeSite([hero("below", "plain", { align: "center", buttonLabel: "Buy now" }), points, ["Video"], ["Products", { title: "Order", layout: "large", filter: "none" }], questions]);
  return makeSite([hero("behind", "plain"), ["Products", { title: "Shop", layout: "grid", search: "yes", filter: "top" }], points, questions, contact]);
}

export const SITE_TEMPLATES: SiteTemplate[] = ROWS.map(([id, name, group, theme, accent, shape, headline, intro, items]) => ({
  id, name, group, theme, accent: accent || undefined, font: LOOK[id]?.[0] ?? "sans", corners: LOOK[id]?.[1] ?? "soft",
  layout: shape === "menu" ? "menu" : shape === "story" || shape === "launch" ? "showcase" : "grid",
  category_nav: shape === "market" ? "side" : "top",
  sample: items ? items.split(",").map((i) => { const [n, category, price] = i.split(":"); return { name: n, category, price: Number(price) * 100 }; }) : [],
  data: build(id, shape, headline, intro),
}));

export const findTemplate = (id: string) => SITE_TEMPLATES.find((t) => t.id === id);
