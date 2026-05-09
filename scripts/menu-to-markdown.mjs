#!/usr/bin/env node
/**
 * Convert data/menu_live.json into a human + AI-readable markdown summary
 * (data/menu_live.md) suitable for pasting into a Claude Design chat as
 * design context. Includes every product with its real price ladder.
 */
import { readFile, writeFile } from 'fs/promises';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const inFile  = resolve(__dirname, '..', 'data', 'menu_live.json');
const outFile = resolve(__dirname, '..', 'data', 'menu_live.md');

const m = JSON.parse(await readFile(inFile, 'utf8'));
const lines = [];
const fmt = (n) => `£${Number(n).toFixed(2)}`;

lines.push('# Ali’s Kebab House — Live Menu (scraped from aliskebabhoniton.co.uk)');
lines.push('');
lines.push(`Source: Foodhub localforage cache · ${m.$generated_at}`);
lines.push('');
const totalProducts = m.categories.reduce((s, c) => s + c.products.length, 0);
const totalVariants = m.categories.reduce((s, c) => s + c.products.reduce((ss, p) => ss + (p.variants?.length || 0), 0), 0);
lines.push(`**${m.categories.length} categories · ${totalProducts} dishes · ${totalVariants} variants** — every price below is real.`);
lines.push('');

for (const cat of m.categories) {
  lines.push(`## ${cat.name}`);
  if (cat.description) lines.push(`*${cat.description}*`);
  lines.push('');
  for (const p of cat.products) {
    const tags = [];
    if (p.is_popular)     tags.push('🔥 Top');
    if (p.is_vegetarian)  tags.push('🌱 Veggie');
    if (p.is_vegan)       tags.push('🌱 Vegan');
    if (p.is_spicy)       tags.push('🌶 Spicy');
    if (p.is_gluten_free) tags.push('GF');

    let priceStr;
    if (p.variants?.length) {
      priceStr = p.variants
        .map((v) => `${v.name.replace(p.name, '').trim() || v.name}: ${fmt(p.base_price + (v.price_adjustment || 0))}`)
        .join(' · ');
    } else {
      priceStr = fmt(p.base_price);
    }

    lines.push(`### ${p.name} ${tags.length ? '— ' + tags.join(' ') : ''}`);
    if (p.description) lines.push(p.description);
    lines.push(`**${priceStr}**`);
    if (p.image_url) lines.push(`![${p.name}](${p.image_url})`);
    lines.push('');
  }
}

await writeFile(outFile, lines.join('\n'));
console.log(`✓ Wrote ${outFile} (${(await readFile(outFile, 'utf8')).length} chars)`);
