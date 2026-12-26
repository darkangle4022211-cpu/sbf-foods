/**
 * Generates supabase/seed.sql from supabase/seed-data.ts so SQL Editor users
 * get the exact same data as `npm run seed`.
 */
import fs from "node:fs";
import path from "node:path";
import {
  ADDON_SEEDS,
  BRANCH_SEEDS,
  CATEGORY_SEEDS,
  DEAL_SEEDS,
  ITEM_SEEDS,
} from "./seed-data";

function sqlStr(val: string | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  return `'${val.replace(/'/g, "''")}'`;
}

function sqlNum(val: number | null | undefined): string {
  if (val === null || val === undefined) return "NULL";
  return String(val);
}

function sqlBool(val: boolean): string {
  return val ? "TRUE" : "FALSE";
}

const lines: string[] = [
  "-- seed.sql (Generated from supabase/seed-data.ts)",
  "-- Idempotent seed for SBF Foods branches, master catalog, per-branch prices, and deals",
  "BEGIN;",
  "",
  "-- 1. BRANCHES",
];

for (const b of BRANCH_SEEDS) {
  lines.push(
    `INSERT INTO public.branches (slug, name_en, name_ur, tagline_en, address_en, landmark_note_en, phone, whatsapp_phone, complaint_phone, plus_code, lat, lng, delivery_radius_km, delivery_fee, minimum_order, tax_rate, opening_time, closing_time, offers_delivery, offers_pickup, is_active, placeholder_fields)`,
    `VALUES (${sqlStr(b.slug)}, ${sqlStr(b.name_en)}, ${sqlStr(b.name_ur)}, ${sqlStr(b.tagline_en)}, ${sqlStr(b.address_en)}, ${sqlStr(b.landmark_note_en)}, ${sqlStr(b.phone)}, ${sqlStr(b.whatsapp_phone)}, ${sqlStr(b.complaint_phone)}, ${sqlStr(b.plus_code)}, ${sqlNum(b.lat)}, ${sqlNum(b.lng)}, ${b.delivery_radius_km}, ${b.delivery_fee}, ${b.minimum_order}, ${b.tax_rate}, ${sqlStr(b.opening_time)}, ${sqlStr(b.closing_time)}, ${sqlBool(b.offers_delivery)}, ${sqlBool(b.offers_pickup)}, ${sqlBool(b.is_active)}, ${sqlStr(JSON.stringify(b.placeholder_fields))}::jsonb)`,
    `ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, address_en = EXCLUDED.address_en, phone = EXCLUDED.phone, whatsapp_phone = EXCLUDED.whatsapp_phone;`
  );
}

lines.push("", "-- 2. CATEGORIES");
for (const c of CATEGORY_SEEDS) {
  lines.push(
    `INSERT INTO public.categories (slug, name_en, subtitle_en, sort_order, is_active)`,
    `VALUES (${sqlStr(c.slug)}, ${sqlStr(c.name_en)}, ${sqlStr(c.subtitle_en)}, ${c.sort_order}, TRUE)`,
    `ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, subtitle_en = EXCLUDED.subtitle_en, sort_order = EXCLUDED.sort_order;`
  );
}

lines.push("", "-- 3. ADDONS");
for (const a of ADDON_SEEDS) {
  lines.push(
    `INSERT INTO public.addons (slug, name_en, default_price, needs_review, needs_review_note, sort_order, is_active)`,
    `VALUES (${sqlStr(a.slug)}, ${sqlStr(a.name_en)}, ${a.default_price}, ${sqlBool(a.needs_review)}, ${sqlStr(a.needs_review_note)}, ${a.sort_order}, TRUE)`,
    `ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, default_price = EXCLUDED.default_price;`
  );
}

lines.push("", "-- 4. ITEMS, VARIANTS & PER-BRANCH PRICES");
for (const item of ITEM_SEEDS) {
  const hasVars = Boolean(item.variants && item.variants.length > 0);
  lines.push(
    `INSERT INTO public.items (category_id, slug, name_en, description_en, has_variants, allow_addons, needs_review, needs_review_note, sort_order, is_active)`,
    `VALUES ((SELECT id FROM public.categories WHERE slug = ${sqlStr(item.categorySlug)}), ${sqlStr(item.slug)}, ${sqlStr(item.name_en)}, ${sqlStr(item.description_en)}, ${sqlBool(hasVars)}, ${sqlBool(item.allow_addons ?? true)}, ${sqlBool(item.needs_review ?? false)}, ${sqlStr(item.needs_review_note)}, ${item.sort_order}, TRUE)`,
    `ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, has_variants = EXCLUDED.has_variants;`
  );

  if (hasVars && item.variants) {
    for (let i = 0; i < item.variants.length; i++) {
      const v = item.variants[i];
      lines.push(
        `INSERT INTO public.variants (item_id, name_en, size_code, sort_order)`,
        `SELECT id, ${sqlStr(v.name_en)}, ${sqlStr(v.size_code)}, ${i + 1} FROM public.items WHERE slug = ${sqlStr(item.slug)}`,
        `AND NOT EXISTS (SELECT 1 FROM public.variants vv WHERE vv.item_id = items.id AND vv.name_en = ${sqlStr(v.name_en)});`
      );
      for (const [bSlug, cfg] of [
        ["nishter-colony", v.b1],
        ["purana-kahna", v.b2],
      ] as const) {
        if (!cfg) continue;
        lines.push(
          `INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)`,
          `SELECT b.id, i.id, v.id, ${cfg.price}, ${sqlBool(cfg.visible ?? true)}, ${sqlBool(cfg.visible ?? true)}, ${sqlBool(cfg.needs_review ?? false)}, ${sqlStr(cfg.note)}`,
          `FROM public.branches b, public.items i, public.variants v`,
          `WHERE b.slug = ${sqlStr(bSlug)} AND i.slug = ${sqlStr(item.slug)} AND v.item_id = i.id AND v.name_en = ${sqlStr(v.name_en)}`,
          `ON CONFLICT DO NOTHING;`
        );
      }
    }
  } else if (item.singlePrices) {
    for (const [bSlug, cfg] of [
      ["nishter-colony", item.singlePrices.b1],
      ["purana-kahna", item.singlePrices.b2],
    ] as const) {
      if (!cfg) continue;
      lines.push(
        `INSERT INTO public.branch_item_prices (branch_id, item_id, variant_id, price, is_available, is_visible, needs_review, needs_review_note)`,
        `SELECT b.id, i.id, NULL, ${cfg.price}, ${sqlBool(cfg.visible ?? true)}, ${sqlBool(cfg.visible ?? true)}, ${sqlBool(cfg.needs_review ?? false)}, ${sqlStr(cfg.note)}`,
        `FROM public.branches b, public.items i`,
        `WHERE b.slug = ${sqlStr(bSlug)} AND i.slug = ${sqlStr(item.slug)}`,
        `ON CONFLICT DO NOTHING;`
      );
    }
  }
}

lines.push("", "-- 5. DEALS & DEAL_BRANCHES");
for (const d of DEAL_SEEDS) {
  lines.push(
    `INSERT INTO public.deals (slug, name_en, description_en, note_en, note_ur, default_price, is_global, is_featured, needs_review, needs_review_note, sort_order, is_active)`,
    `VALUES (${sqlStr(d.slug)}, ${sqlStr(d.name_en)}, ${sqlStr(d.description_en)}, 'Deals include Regular Pizzas. Special pizzas incur extra charges.', 'ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔', ${d.b1Price}, TRUE, ${sqlBool(d.is_featured ?? false)}, ${sqlBool(d.needs_review ?? false)}, ${sqlStr(d.needs_review_note)}, ${d.sort_order}, TRUE)`,
    `ON CONFLICT (slug) DO UPDATE SET name_en = EXCLUDED.name_en, description_en = EXCLUDED.description_en, default_price = EXCLUDED.default_price;`,
    `INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)`,
    `SELECT d.id, b.id, ${d.b1Price}, NULL, TRUE, TRUE, FALSE, NULL FROM public.deals d, public.branches b WHERE d.slug = ${sqlStr(d.slug)} AND b.slug = 'nishter-colony'`,
    `ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price;`,
    `INSERT INTO public.deal_branches (deal_id, branch_id, price, description_override_en, is_available, is_visible, needs_review, needs_review_note)`,
    `SELECT d.id, b.id, ${d.b2Price}, ${sqlStr(d.b2DescriptionOverride)}, TRUE, TRUE, ${sqlBool(d.b2NeedsReview ?? false)}, ${sqlStr(d.b2NeedsReviewNote)} FROM public.deals d, public.branches b WHERE d.slug = ${sqlStr(d.slug)} AND b.slug = 'purana-kahna'`,
    `ON CONFLICT (deal_id, branch_id) DO UPDATE SET price = EXCLUDED.price, description_override_en = EXCLUDED.description_override_en;`
  );
}

lines.push("", "COMMIT;", "");

fs.writeFileSync(path.resolve(process.cwd(), "supabase/seed.sql"), lines.join("\n"));
console.log("Generated supabase/seed.sql");
