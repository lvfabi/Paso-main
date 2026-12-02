const fs = require("node:fs");
const path = require("node:path");
const css = fs.readFileSync(path.join(__dirname, "../frontend/styles/tokens.css"), "utf8");
const pairs = [
  ["ink", "page"], ["ink", "surface"], ["ink", "soft"], ["muted", "surface"],
  ["muted", "page"], ["muted", "soft"], ["accent", "page"], ["accent", "surface"],
  ["accent", "soft"], ["on-accent", "accent"], ["error", "error-bg"],
  ["focus", "page", 3], ["focus", "surface", 3], ["focus", "soft", 3],
  ["line", "page", 3], ["line", "surface", 3], ["on-banner", "banner"],
  ["on-warm", "warm"], ["warm", "banner"], ["success-ink", "surface"], ["success-ink", "success-bg"],
  ["focus", "success-bg", 3], ["accent", "success-bg", 3],
  ["ink", "guide-bg"], ["muted", "guide-bg"], ["accent", "guide-bg"], ["focus", "guide-bg", 3],
  ["surface", "ink"], ["on-banner", "banner", 3], ["line", "guide-bg", 3],
  ["copy-ink", "copy-bg"], ["ink", "copy-bg"]
];
function luminance(hex) {
  const [r, g, b] = hex.match(/../g).map(byte => {
    const s = parseInt(byte, 16) / 255;
    return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
  });
  return .2126 * r + .7152 * g + .0722 * b;
}
for (const [index, block] of [...css.matchAll(/\{([^}]+)\}/g)].entries()) {
  const palette = Object.fromEntries([...block[1].matchAll(/--([\w-]+): #([\da-f]{6})/gi)].map(([, key, hex]) => [key, hex]));
  for (const [foreground, background, minimum = 4.5] of pairs) {
    const a = luminance(palette[foreground]);
    const b = luminance(palette[background]);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (ratio < minimum) process.exitCode = 1;
    console.log(`${index ? "Alto contraste" : "Normal"} | ${foreground}/${background} | ${ratio.toFixed(2)}:1 (mínimo ${minimum}:1)`);
  }
}
