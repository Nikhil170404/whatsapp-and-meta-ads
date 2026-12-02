// Draws the default pictures templates start with (public/art). Run: node scripts/make-art.mjs
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync } from "node:fs";
import * as icons from "lucide-react";

const ART = {
  marketplace: ["#1f4fd1", "#eef2fd", "ShoppingBag", "Headphones", "Lamp"], grocery: ["#1a7f37", "#eef7ef", "ShoppingBasket", "Apple", "Wheat"],
  electronics: ["#7cc4ff", "#181d25", "Smartphone", "Headphones", "BatteryCharging"], pharmacy: ["#0b6e75", "#ecf6f6", "Pill", "HeartPulse", "Thermometer"],
  hardware: ["#a4520a", "#f8f0e8", "Hammer", "Wrench", "PaintRoller"], fashion: ["#111714", "#f1f2f1", "Shirt", "Watch", "Glasses"],
  saree: ["#a8224a", "#fbe9ed", "Flower2", "Sparkles", "Gift"], jewellery: ["#d9b56b", "#1e1a14", "Gem", "Crown", "Sparkle"],
  footwear: ["#f0a33a", "#181d25", "Footprints", "Backpack", "Star"], beauty: ["#7d3c8c", "#f6eef7", "Flower", "Droplet", "Sparkles"],
  restaurant: ["#b4530a", "#fdeed6", "UtensilsCrossed", "Soup", "Flame"], cafe: ["#c98d55", "#1e1a14", "Coffee", "Croissant", "CupSoda"],
  bakery: ["#8c3f5d", "#fdeed6", "CakeSlice", "Croissant", "Cookie"], tiffin: ["#b4530a", "#f6efe6", "CookingPot", "Salad", "Utensils"],
  sweets: ["#9b1c31", "#fdeed6", "Candy", "Gift", "CakeSlice"], salon: ["#6d4c7d", "#f6eef7", "Scissors", "Sparkles", "Flower2"],
  gym: ["#c6f24e", "#181d25", "Dumbbell", "Timer", "Trophy"], classes: ["#24478f", "#eef1f8", "GraduationCap", "BookOpen", "PencilRuler"],
  repair: ["#8a5a00", "#f7f1e3", "Wrench", "House", "Plug"], clinic: ["#0f6b8f", "#ebf5f9", "Stethoscope", "HeartPulse", "CalendarCheck"],
  photography: ["#d9b56b", "#1e1a14", "Camera", "Aperture", "Image"], art: ["#32594a", "#fdeed6", "Palette", "Brush", "Shapes"],
  digital: ["#9be7c4", "#181d25", "BookOpen", "Play", "Download"], launch: ["#4a2fbd", "#f0eefb", "Package", "Rocket", "Star"],
};

const icon = (name, x, y, size, color) => {
  const Icon = icons[name];
  if (!Icon) throw new Error(`No icon called ${name}`);
  return renderToStaticMarkup(createElement(Icon, { x, y, width: size, height: size, color, strokeWidth: 1.25 }));
};

for (const [id, [accent, bg, main, second, third]] of Object.entries(ART)) {
  const on = /^#[c-f9][0-9a-f]/i.test(accent) ? "#14110c" : "#ffffff";
  writeFileSync(`public/art/${id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
<rect width="800" height="600" fill="${bg}"/>
<path d="M200 600V300a200 200 0 0 1 400 0v300z" fill="${accent}"/>
<circle cx="150" cy="190" r="84" fill="${accent}" opacity=".14"/><circle cx="660" cy="420" r="104" fill="${accent}" opacity=".14"/>
${icon(main, 290, 235, 220, on)}
${icon(second, 100, 140, 100, accent)}
${icon(third, 600, 360, 120, accent)}
</svg>
`);
}
console.log(Object.keys(ART).length, "pictures written");
