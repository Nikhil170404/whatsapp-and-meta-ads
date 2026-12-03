/** Drawings used for the sample products in template previews only. */
import { Apple, Backpack, BatteryCharging, BookOpen, Brush, Cable, Cake, CakeSlice, Camera, Candy, Coffee, Cookie, CookingPot, Croissant, CupSoda, Download, Droplet, Footprints, Frame, Gem, Gift, Glasses, Hammer, Headphones, Image, Lamp, Layers, Lightbulb, Package, PaintBucket, Palette, Play, Plug, Salad, Sandwich, Shapes, Shirt, Smartphone, Soup, Sparkles, Speaker, Thermometer, Utensils, Video, Wheat, Wrench, Flame, BriefcaseMedical, SprayCan, Milk, type LucideIcon } from "lucide-react";

export const SAMPLE_ICONS: Record<string, LucideIcon[]> = {
  marketplace: [Headphones, CupSoda, Backpack, Lamp], grocery: [Wheat, Droplet, Salad, CupSoda], electronics: [Plug, Cable, Speaker, Smartphone],
  pharmacy: [Thermometer, SprayCan, BriefcaseMedical, Flame], hardware: [Hammer, Lightbulb, Wrench, PaintBucket], fashion: [Shirt, Layers, Shirt, Shirt],
  saree: [Sparkles, Layers, Gift, Shapes], jewellery: [Gem, Sparkles, Gift, Gem], footwear: [Footprints, Footprints, Footprints, Footprints], beauty: [Droplet, SprayCan, Brush, Milk],
  restaurant: [Flame, CookingPot, Utensils, Candy], cafe: [Coffee, CupSoda, Sandwich, CakeSlice], bakery: [Cake, Cookie, Croissant, CakeSlice], tiffin: [Utensils, Soup, Wheat, Milk],
  sweets: [Candy, Cookie, Salad, Gift], photography: [Camera, Video, Frame, BookOpen], art: [CupSoda, Layers, Palette, BookOpen], digital: [BookOpen, Layers, Play, Download],
  launch: [Package, Wrench, Apple, Image],
};
