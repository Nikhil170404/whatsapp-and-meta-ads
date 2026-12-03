/** Starting designs by kind of business. Words are placeholders the owner replaces: no invented claims. */
import { makeSite, type SiteData } from "./blocks";

export interface SiteTemplate {
  id: string; name: string; group: string; theme: string; colours: string[]; font: string; corners: string; header: string;
  hero: string; cards: string; filter: string; layout: string; category_nav: string;
  sample: { name: string; price: number; category: string }[]; data: SiteData;
}

type Shape = "shop" | "market" | "menu" | "services" | "story" | "launch";
type Row = [id: string, name: string, group: string, shape: Shape, colours: string, font: string, corners: string, header: string, hero: string, cards: string, filter: string, headline: string, intro: string, items: string];

const ROWS: Row[] = [
  ["marketplace", "Marketplace", "Shops", "market", "cobalt,ink,tomato,midnight", "sans", "soft", "bar", "tiles", "market", "circles", "Everything in one place", "Search, compare and order from our full range.", "Wireless earbuds:Electronics:1499,Steel water bottle:Home:449,School backpack:Bags:899,Desk lamp:Home:699"],
  ["grocery", "Grocery and kirana", "Shops", "market", "mint,sunny,forest,clean", "rounded", "round", "bar", "compact", "rows", "circles", "Your daily needs, delivered", "Order from your neighbourhood store.", "Basmati rice 5 kg:Staples:620,Sunflower oil 1 L:Staples:155,Toor dal 1 kg:Pulses:165,Tea 500 g:Drinks:260"],
  ["electronics", "Electronics", "Shops", "market", "midnight,navy,ink,sky", "modern", "soft", "left", "float", "bento", "tabs", "Gadgets and accessories", "Find the right device and the parts that go with it.", "Fast charger:Power:799,USB-C cable:Cables:249,Bluetooth speaker:Audio:1899,Phone cover:Covers:299"],
  ["pharmacy", "Medical and wellness", "Shops", "market", "ocean,sky,mint,slate", "rounded", "soft", "line", "side", "market", "side", "Health products near you", "Order wellness and personal care items.", "Digital thermometer:Devices:220,Hand sanitiser:Care:120,First aid kit:Care:450,Hot water bag:Care:280"],
  ["hardware", "Hardware and tools", "Shops", "market", "sunny,slate,terracotta,ink", "condensed", "sharp", "bar", "split", "table", "tabs", "Tools and fittings", "Parts for home repairs and building work.", "Claw hammer:Tools:320,LED bulb 9 W:Electrical:95,Pipe wrench:Tools:540,Wall paint 1 L:Paint:380"],
  ["fashion", "Clothing", "Fashion", "shop", "ink,sand,midnight,rose", "sans", "sharp", "line", "behind", "large", "tabs", "New season, new wardrobe", "Pick your size and order in a few taps.", "Cotton shirt:Shirts:899,Straight jeans:Jeans:1299,Printed kurta:Kurtas:749,Hooded sweatshirt:Winter:1099"],
  ["saree", "Sarees and ethnic wear", "Fashion", "story", "rose,emerald,terracotta,plum", "classic", "soft", "center", "editorial", "overlay", "top", "Woven for the occasions you remember", "Sarees, dupattas and festive wear.", "Silk saree:Silk:2499,Cotton saree:Cotton:899,Chanderi dupatta:Dupatta:649,Linen saree:Linen:1599"],
  ["jewellery", "Jewellery", "Fashion", "story", "luxe,ink,emerald,sand", "classic", "sharp", "center", "type", "frame", "tabs", "Pieces made to be worn often", "Earrings, necklaces and gifts.", "Pearl earrings:Earrings:799,Layered necklace:Necklaces:1499,Bangle set:Bangles:999,Silver ring:Rings:1199"],
  ["footwear", "Footwear", "Fashion", "shop", "lime,navy,ink,tomato", "condensed", "sharp", "left", "poster", "grid", "top", "Shoes for every day", "Choose your size and walk out happy.", "Running shoes:Sports:2199,Leather sandals:Sandals:1099,Canvas sneakers:Casual:1399,Flip flops:Casual:349"],
  ["beauty", "Beauty products", "Fashion", "shop", "plum,rose,lavender,sand", "serif", "round", "center", "circle", "circle", "circles", "Care that fits your routine", "Skin, hair and makeup products.", "Face wash:Skin:299,Hair oil:Hair:249,Lip tint:Makeup:349,Body lotion:Skin:399"],
  ["restaurant", "Restaurant", "Food", "menu", "tomato,saffron,midnight,forest", "sans", "soft", "left", "profile", "menu", "tabs", "Hot food, ordered in a minute", "Choose from our menu and we will start cooking.", "Paneer tikka:Starters:240,Veg biryani:Mains:220,Butter naan:Breads:50,Gulab jamun:Sweets:90"],
  ["cafe", "Cafe", "Food", "menu", "cocoa,sand,olive,luxe", "serif", "soft", "line", "split", "menu", "top", "Coffee and something fresh", "Order ahead and pick it up warm.", "Cappuccino:Coffee:160,Cold brew:Coffee:190,Veg sandwich:Food:180,Brownie:Bakes:140"],
  ["bakery", "Bakery and cakes", "Food", "menu", "terracotta,rose,sunny,cocoa", "rounded", "round", "center", "circle", "rows", "top", "Baked fresh for your day", "Cakes, breads and treats made to order.", "Chocolate cake:Cakes:650,Butter cookies:Cookies:220,Sourdough loaf:Breads:260,Cupcake box:Cakes:380"],
  ["tiffin", "Tiffin and home food", "Food", "menu", "olive,saffron,mint,tomato", "rounded", "soft", "bar", "float", "menu", "circles", "Home-style meals every day", "Order a single meal or plan your week.", "Veg thali:Meals:130,Dal rice:Meals:100,Extra roti:Extras:15,Curd:Extras:30"],
  ["sweets", "Sweets and snacks", "Food", "menu", "saffron,berry,emerald,tomato", "classic", "round", "center", "poster", "rail", "tabs", "Sweets for every celebration", "Boxes for festivals, gifts and guests.", "Kaju katli 500 g:Sweets:520,Besan ladoo 500 g:Sweets:300,Namkeen mix:Snacks:150,Gift box:Gifts:750"],
  ["salon", "Salon and spa", "Services", "services", "sand,plum,rose,berry", "serif", "round", "center", "editorial", "grid", "top", "Look good, feel rested", "See our services and message us to book.", ""],
  ["gym", "Gym and fitness", "Services", "services", "lime,midnight,tomato,navy", "condensed", "sharp", "left", "poster", "grid", "tabs", "Train with a plan", "Memberships, classes and personal training.", ""],
  ["classes", "Coaching and classes", "Services", "services", "lavender,sky,sunny,navy", "modern", "soft", "bar", "tiles", "grid", "top", "Learn with a teacher who knows you", "Courses, timings and fees.", ""],
  ["repair", "Repair and home services", "Services", "services", "slate,sunny,cobalt,terracotta", "sans", "soft", "left", "side", "grid", "top", "Something broken? We will fix it", "Tell us the problem and pick a time.", ""],
  ["clinic", "Clinic", "Services", "services", "sky,ocean,mint,clean", "rounded", "round", "line", "float", "grid", "top", "Care close to home", "Timings, services and how to book a visit.", ""],
  ["photography", "Photography and studio", "Creators", "story", "ink,midnight,sand,luxe", "modern", "sharp", "line", "behind", "bento", "none", "Photographs worth keeping", "Weddings, portraits and product shoots.", "Portrait session:Sessions:3500,Product shoot:Sessions:5000,Framed print:Prints:1200,Photo book:Prints:2200"],
  ["art", "Art and handmade", "Creators", "story", "forest,terracotta,sand,lavender", "serif", "soft", "left", "tiles", "frame", "top", "Made by hand, one at a time", "Original work and made-to-order pieces.", "Clay mug:Pottery:450,Wall hanging:Textile:890,Art print:Prints:350,Journal:Paper:290"],
  ["digital", "Courses and downloads", "Creators", "launch", "navy,lavender,lime,midnight", "modern", "soft", "line", "type", "rows", "tabs", "Learn it at your own pace", "Guides, templates and lessons you can buy today.", "Starter guide:Guides:199,Template pack:Templates:499,Video course:Courses:1499,One to one call:Calls:999"],
  ["launch", "One product launch", "Creators", "launch", "lavender,tomato,ink,ocean", "sans", "round", "center", "circle", "large", "none", "One product, made properly", "Explain what it does and why you made it.", "The product:Product:1999,Spare part:Extras:299"],
];

const NO_PHOTO = ["gym", "launch"];
export const templatePicture = (id: string) => (NO_PHOTO.includes(id) ? `/art/${id}.svg` : `/photos/${id}.jpg`);

const POINTS = { title: "Ordering from {business}", items: [{ title: "Order online", text: "Choose what you want and place your order in a few taps." }, { title: "Pay your way", text: "Pick from the payment choices shown at checkout." }, { title: "Ask first", text: "Contact us if you need help choosing." }] };
const HOW = { title: "Questions", items: [{ q: "How do I order?", a: "Add items to your cart, enter your address and place the order." }, { q: "How do I check my order?", a: "Keep the order page open or bookmark it. It shows the status." }] };

/* Each shape has its own order of sections, so templates differ below the opening too. */
function build(id: string, shape: Shape, headline: string, intro: string, hero: string, cards: string, filter: string): SiteData {
  const picture = templatePicture(id);
  // Words in curly brackets fill themselves from the shop's settings.
  const details = { address: "{city}", hours: "", phone: "{phone}", email: "{email}" };
  type B = [string, Record<string, unknown>?];
  const label = shape === "menu" ? "See the menu" : shape === "services" ? "See prices" : shape === "story" ? "See the collection" : "Shop now";
  const open: B = ["Hero", { title: headline, text: intro, image: picture, layout: hero, tone: "plain", align: ["editorial", "circle"].includes(hero) && shape !== "services" ? "center" : "left", buttonLabel: hero === "profile" ? "" : label, buttonLink: shape === "services" ? "#prices" : "#products" }];
  const products: B = ["Products", { title: shape === "menu" ? "Menu" : shape === "story" ? "Collection" : shape === "launch" ? "Order" : "Shop", layout: cards, filter, search: shape === "market" || shape === "menu" ? "yes" : "no" }];
  const contact: B = ["Contact", { title: shape === "menu" ? "Find {business}" : "Contact {business}", ...details }];
  const points: B = ["Features", POINTS];
  const questions: B = ["Questions", HOW];
  const about: B = ["PictureText", { title: "About {business}", image: "", side: shape === "story" ? "right" : "left" }];
  const strip: B = ["MovingStrip", { text: "{business}", tone: shape === "story" ? "card" : "accent" }];
  const prices: B = ["PriceList", { title: "Services and prices" }];
  const gallery: B = ["Gallery"];
  const orders: Record<string, B[]> = {
    marketplace: [open, products, points, contact], grocery: [open, products, questions, contact], electronics: [strip, open, products, points, contact],
    pharmacy: [open, products, contact, questions], hardware: [open, strip, products, contact],
    fashion: [open, strip, products, about, contact], saree: [open, products, about, gallery, contact], jewellery: [open, products, strip, about, contact],
    footwear: [open, strip, products, points, contact], beauty: [open, points, products, questions, contact],
    restaurant: [open, products, contact], cafe: [open, products, gallery, contact], bakery: [open, products, about, contact], tiffin: [open, points, products, contact], sweets: [open, products, strip, contact],
    salon: [open, prices, gallery, about, contact], gym: [open, strip, prices, points, gallery, contact], classes: [open, points, prices, questions, contact],
    repair: [open, prices, points, questions, contact], clinic: [open, contact, prices, questions],
    photography: [open, gallery, products, about, contact], art: [open, about, products, gallery, contact], digital: [open, points, products, questions], launch: [open, points, ["Video"], products, questions],
  };
  return makeSite(orders[id] ?? [open, products, contact]);
}

export const SITE_TEMPLATES: SiteTemplate[] = ROWS.map(([id, name, group, shape, colours, font, corners, header, hero, cards, filter, headline, intro, items]) => ({
  id, name, group, theme: colours.split(",")[0], colours: colours.split(","), font, corners, header, hero, cards, filter,
  layout: shape === "menu" ? "menu" : shape === "story" || shape === "launch" ? "showcase" : "grid",
  category_nav: filter === "side" ? "side" : "top",
  sample: items ? items.split(",").map((i) => { const [n, category, price] = i.split(":"); return { name: n, category, price: Number(price) * 100 }; }) : [],
  data: build(id, shape, headline, intro, hero, cards, filter),
}));

export const findTemplate = (id: string) => SITE_TEMPLATES.find((t) => t.id === id);
