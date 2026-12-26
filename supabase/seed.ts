/**
 * Idempotent seed script for SBF Foods (run via `npm run seed`).
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env / .env.local
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import {
  ADDON_SEEDS,
  BRANCH_SEEDS,
  CATEGORY_SEEDS,
  DEAL_SEEDS,
  ITEM_SEEDS,
} from "./seed-data";

function loadEnvFile(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), ".env"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function run() {
  console.log("Seeding SBF Foods database...");

  // 1. Branches
  const branchMap = new Map<string, string>();
  for (const b of BRANCH_SEEDS) {
    const { data, error } = await supabase
      .from("branches")
      .upsert(
        { ...b, placeholder_fields: [...b.placeholder_fields] } as Record<
          string,
          unknown
        >,
        { onConflict: "slug" }
      )
      .select("id, slug")
      .single();
    if (error) throw error;
    branchMap.set(data.slug, data.id);
  }
  const b1Id = branchMap.get("nishter-colony")!;
  const b2Id = branchMap.get("purana-kahna")!;
  console.log(`Seeded ${branchMap.size} branches.`);

  // 2. Categories
  const categoryMap = new Map<string, string>();
  for (const c of CATEGORY_SEEDS) {
    const { data, error } = await supabase
      .from("categories")
      .upsert({ ...c } as Record<string, unknown>, { onConflict: "slug" })
      .select("id, slug")
      .single();
    if (error) throw error;
    categoryMap.set(data.slug, data.id);
  }
  console.log(`Seeded ${categoryMap.size} categories.`);

  // 3. Addons
  const addonMap = new Map<string, string>();
  for (const a of ADDON_SEEDS) {
    const { data, error } = await supabase
      .from("addons")
      .upsert({ ...a } as Record<string, unknown>, { onConflict: "slug" })
      .select("id, slug")
      .single();
    if (error) throw error;
    addonMap.set(data.slug, data.id);
  }

  // Branch addon prices (mark Garlic Sauce needs_review on B1)
  for (const [slug, addonId] of addonMap.entries()) {
    const addon = ADDON_SEEDS.find((a) => a.slug === slug)!;
    for (const branchId of [b1Id, b2Id]) {
      const { error } = await supabase.from("branch_addon_prices").upsert(
        {
          branch_id: branchId,
          addon_id: addonId,
          price: addon.default_price,
          is_available: true,
          needs_review: slug === "garlic-sauce" && branchId === b1Id,
        },
        { onConflict: "branch_id,addon_id" }
      );
      if (error) throw error;
    }
  }
  console.log(`Seeded ${addonMap.size} addons.`);

  // 4. Items, Variants, and Branch Item Prices
  for (const itemSeed of ITEM_SEEDS) {
    const categoryId = categoryMap.get(itemSeed.categorySlug);
    if (!categoryId) throw new Error(`Unknown category: ${itemSeed.categorySlug}`);

    const hasVariants = Boolean(itemSeed.variants && itemSeed.variants.length > 0);
    const { data: itemRow, error: itemErr } = await supabase
      .from("items")
      .upsert(
        {
          category_id: categoryId,
          slug: itemSeed.slug,
          name_en: itemSeed.name_en,
          description_en: itemSeed.description_en ?? null,
          has_variants: hasVariants,
          allow_addons: itemSeed.allow_addons ?? true,
          needs_review: itemSeed.needs_review ?? false,
          needs_review_note: itemSeed.needs_review_note ?? null,
          sort_order: itemSeed.sort_order,
          is_active: true,
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();
    if (itemErr) throw itemErr;

    if (hasVariants && itemSeed.variants) {
      // Clear & re-insert variants cleanly for idempotent re-seeding
      const { data: existingVars } = await supabase
        .from("variants")
        .select("id, name_en")
        .eq("item_id", itemRow.id);
      const existingByName = new Map(
        (existingVars ?? []).map((v) => [v.name_en, v.id])
      );

      for (let i = 0; i < itemSeed.variants.length; i++) {
        const v = itemSeed.variants[i];
        let variantId = existingByName.get(v.name_en);
        if (!variantId) {
          const { data: insVar, error: vErr } = await supabase
            .from("variants")
            .insert({
              item_id: itemRow.id,
              name_en: v.name_en,
              size_code: v.size_code,
              sort_order: i + 1,
            })
            .select("id")
            .single();
          if (vErr) throw vErr;
          variantId = insVar.id;
        }

        const pairs: Array<[string, typeof v.b1]> = [
          [b1Id, v.b1],
          [b2Id, v.b2],
        ];
        for (const [branchId, cfg] of pairs) {
          if (!cfg) continue;
          const { data: existingBip } = await supabase
            .from("branch_item_prices")
            .select("id")
            .eq("branch_id", branchId)
            .eq("item_id", itemRow.id)
            .eq("variant_id", variantId)
            .maybeSingle();

          const payload = {
            branch_id: branchId,
            item_id: itemRow.id,
            variant_id: variantId,
            price: cfg.price,
            is_available: cfg.visible ?? true,
            is_visible: cfg.visible ?? true,
            needs_review: cfg.needs_review ?? false,
            needs_review_note: cfg.note ?? null,
          };

          if (existingBip) {
            await supabase
              .from("branch_item_prices")
              .update(payload)
              .eq("id", existingBip.id);
          } else {
            await supabase.from("branch_item_prices").insert(payload);
          }
        }
      }
    } else if (itemSeed.singlePrices) {
      const pairs: Array<[string, typeof itemSeed.singlePrices.b1]> = [
        [b1Id, itemSeed.singlePrices.b1],
        [b2Id, itemSeed.singlePrices.b2],
      ];
      for (const [branchId, cfg] of pairs) {
        if (!cfg) continue;
        const { data: existingBip } = await supabase
          .from("branch_item_prices")
          .select("id")
          .eq("branch_id", branchId)
          .eq("item_id", itemRow.id)
          .is("variant_id", null)
          .maybeSingle();

        const payload = {
          branch_id: branchId,
          item_id: itemRow.id,
          variant_id: null,
          price: cfg.price,
          is_available: cfg.visible ?? true,
          is_visible: cfg.visible ?? true,
          needs_review: cfg.needs_review ?? false,
          needs_review_note: cfg.note ?? null,
        };

        if (existingBip) {
          await supabase
            .from("branch_item_prices")
            .update(payload)
            .eq("id", existingBip.id);
        } else {
          await supabase.from("branch_item_prices").insert(payload);
        }
      }
    }
  }
  console.log(`Seeded ${ITEM_SEEDS.length} master catalog items.`);

  // 5. Deals & Branch Overrides
  for (const deal of DEAL_SEEDS) {
    const { data: dealRow, error: dErr } = await supabase
      .from("deals")
      .upsert(
        {
          slug: deal.slug,
          name_en: deal.name_en,
          description_en: deal.description_en,
          note_en: "Deals include Regular Pizzas. Special pizzas incur extra charges.",
          note_ur: "ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔",
          default_price: deal.b1Price,
          is_global: true,
          is_featured: deal.is_featured ?? false,
          needs_review: deal.needs_review ?? false,
          needs_review_note: deal.needs_review_note ?? null,
          sort_order: deal.sort_order,
          is_active: true,
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();
    if (dErr) throw dErr;

    await supabase.from("deal_branches").upsert(
      [
        {
          deal_id: dealRow.id,
          branch_id: b1Id,
          price: deal.b1Price,
          description_override_en: null,
          is_available: true,
          is_visible: true,
          needs_review: false,
        },
        {
          deal_id: dealRow.id,
          branch_id: b2Id,
          price: deal.b2Price,
          description_override_en: deal.b2DescriptionOverride ?? null,
          is_available: true,
          is_visible: true,
          needs_review: deal.b2NeedsReview ?? false,
          needs_review_note: deal.b2NeedsReviewNote ?? null,
        },
      ],
      { onConflict: "deal_id,branch_id" }
    );
  }
  console.log(`Seeded ${DEAL_SEEDS.length} deals.`);

  // 6. Optional initial Super Admin user if SEED_SUPER_ADMIN_EMAIL + PASSWORD are provided
  const adminEmail = process.env.SEED_SUPER_ADMIN_EMAIL;
  const adminPass = process.env.SEED_SUPER_ADMIN_PASSWORD;
  if (adminEmail && adminPass) {
    const { data: usersList } = await supabase.auth.admin.listUsers();
    let userId = usersList?.users.find(
      (u) => u.email?.toLowerCase() === adminEmail.toLowerCase()
    )?.id;

    if (!userId) {
      const { data: created, error: createErr } =
        await supabase.auth.admin.createUser({
          email: adminEmail,
          password: adminPass,
          email_confirm: true,
        });
      if (createErr) throw createErr;
      userId = created.user.id;
      console.log(`Created super_admin auth user: ${adminEmail}`);
    }

    const { error: roleErr } = await supabase.from("user_roles").upsert(
      {
        user_id: userId,
        email: adminEmail,
        full_name: "SBF Super Admin",
        role: "super_admin",
        branch_id: null,
        is_active: true,
      },
      { onConflict: "user_id" }
    );
    if (roleErr) throw roleErr;
    console.log(`Ensured super_admin role for ${adminEmail}.`);
  }

  console.log("Seed completed successfully!");
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
