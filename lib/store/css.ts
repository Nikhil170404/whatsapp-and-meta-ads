/**
 * An owner's own styles. They may restyle their shop, but must not load anything from
 * elsewhere (which could track shoppers) or break out of the style tag.
 */
export function safeCss(css: string): boolean {
  const flat = css.replace(/\/\*[\s\S]*?\*\//g, "").toLowerCase();
  return !/[<\\]|@import|@font-face|url\s*\(|image-set\s*\(|\bsrc\s*\(|expression\s*\(|javascript:|behavior\s*:|-moz-binding/.test(flat);
}
