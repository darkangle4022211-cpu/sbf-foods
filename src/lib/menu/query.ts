import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { getFallbackBranches, getFallbackBranchMenu } from "./fallback";
import type {
  Addon,
  Branch,
  BranchAddon,
  BranchItemVariant,
  Category,
  DealView,
  MenuItemView,
  BranchMenuPayload,
  Variant,
} from "@/types/database";

/**
 * Loads active branches sorted predictably. Falls back to static seed-data
 * only when Supabase environment variables have not been configured yet.
 */
export async function getActiveBranches(): Promise<Branch[]> {
  if (!hasSupabaseAdminConfig()) {
    return getFallbackBranches();
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("branches")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Failed to fetch branches: ${error.message}`);
  return (data ?? []) as Branch[];
}

/**
 * Loads the resolved menu, per-branch prices, availability, add-ons, and deals
 * for a given branch slug or ID.
 */
export async function getBranchMenuPayload(
  branchSlugOrId?: string
): Promise<BranchMenuPayload | null> {
  if (!hasSupabaseAdminConfig()) {
    return getFallbackBranchMenu(branchSlugOrId);
  }

  const supabase = createAdminClient();
  const allBranches = await getActiveBranches();
  if (allBranches.length === 0) return null;

  const branch =
    (branchSlugOrId
      ? allBranches.find(
          (b) => b.slug === branchSlugOrId || b.id === branchSlugOrId
        )
      : undefined) ?? allBranches[0];

  const [
    { data: categoriesData, error: catErr },
    { data: itemsData, error: itemErr },
    { data: variantsData, error: varErr },
    { data: bipData, error: bipErr },
    { data: addonsData, error: addErr },
    { data: bapData, error: bapErr },
    { data: dealsData, error: dealErr },
    { data: dbData, error: dbErr },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("items")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase.from("variants").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("branch_item_prices")
      .select("*")
      .eq("branch_id", branch.id)
      .eq("is_visible", true),
    supabase
      .from("addons")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase.from("branch_addon_prices").select("*").eq("branch_id", branch.id),
    supabase
      .from("deals")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase.from("deal_branches").select("*").eq("branch_id", branch.id),
  ]);

  if (catErr) throw new Error(catErr.message);
  if (itemErr) throw new Error(itemErr.message);
  if (varErr) throw new Error(varErr.message);
  if (bipErr) throw new Error(bipErr.message);
  if (addErr) throw new Error(addErr.message);
  if (bapErr) throw new Error(bapErr.message);
  if (dealErr) throw new Error(dealErr.message);
  if (dbErr) throw new Error(dbErr.message);

  const variantsByItem = new Map<string, Variant[]>();
  for (const v of (variantsData ?? []) as Variant[]) {
    const list = variantsByItem.get(v.item_id) ?? [];
    list.push(v);
    variantsByItem.set(v.item_id, list);
  }

  const priceByItemNoVariant = new Map<
    string,
    { price: number; is_available: boolean; is_visible: boolean }
  >();
  const priceByVariant = new Map<
    string,
    { price: number; is_available: boolean; is_visible: boolean; needs_review: boolean }
  >();

  for (const row of bipData ?? []) {
    if (!row.variant_id) {
      priceByItemNoVariant.set(row.item_id, {
        price: row.price,
        is_available: row.is_available,
        is_visible: row.is_visible,
      });
    } else {
      priceByVariant.set(row.variant_id, {
        price: row.price,
        is_available: row.is_available,
        is_visible: row.is_visible,
        needs_review: row.needs_review,
      });
    }
  }

  const visibleItems: MenuItemView[] = [];
  for (const item of itemsData ?? []) {
    if (item.has_variants) {
      const itemVars = variantsByItem.get(item.id) ?? [];
      const resolvedVars: BranchItemVariant[] = [];
      for (const v of itemVars) {
        const bp = priceByVariant.get(v.id);
        if (bp && bp.is_visible) {
          resolvedVars.push({
            ...v,
            price: bp.price,
            is_available: bp.is_available,
            is_visible: bp.is_visible,
            needs_review: bp.needs_review,
          });
        }
      }
      if (resolvedVars.length === 0) continue;
      visibleItems.push({
        ...item,
        single_price: null,
        is_available: resolvedVars.some((v) => v.is_available),
        variants: resolvedVars,
      });
    } else {
      const bp = priceByItemNoVariant.get(item.id);
      if (!bp || !bp.is_visible) continue;
      visibleItems.push({
        ...item,
        single_price: bp.price,
        is_available: bp.is_available,
        variants: [],
      });
    }
  }

  const populatedCategories = new Set(visibleItems.map((i) => i.category_id));
  const categories = ((categoriesData ?? []) as Category[]).filter((c) =>
    populatedCategories.has(c.id)
  );

  const bapMap = new Map<string, { price: number; is_available: boolean }>();
  for (const row of bapData ?? []) {
    bapMap.set(row.addon_id, {
      price: row.price,
      is_available: row.is_available,
    });
  }
  const addons: BranchAddon[] = ((addonsData ?? []) as Addon[]).map((a) => {
    const ov = bapMap.get(a.id);
    return {
      ...a,
      price: ov ? ov.price : a.default_price,
      is_available: ov ? ov.is_available : true,
    };
  });

  const dbMap = new Map<
    string,
    {
      price: number;
      description_override_en: string | null;
      description_override_ur: string | null;
      is_available: boolean;
      is_visible: boolean;
      needs_review: boolean;
      needs_review_note: string | null;
    }
  >();
  for (const row of dbData ?? []) {
    dbMap.set(row.deal_id, row);
  }

  const deals: DealView[] = [];
  for (const deal of dealsData ?? []) {
    const ov = dbMap.get(deal.id);
    if (deal.is_global) {
      if (ov && !ov.is_visible) continue;
      deals.push({
        id: deal.id,
        slug: deal.slug,
        name_en: deal.name_en,
        name_ur: deal.name_ur,
        description_en: ov?.description_override_en ?? deal.description_en,
        description_ur: ov?.description_override_ur ?? deal.description_ur,
        note_en: deal.note_en,
        note_ur: deal.note_ur,
        image_url: deal.image_url,
        price: ov ? ov.price : deal.default_price,
        is_global: deal.is_global,
        is_featured: deal.is_featured,
        is_available: ov ? ov.is_available : true,
        needs_review: Boolean(deal.needs_review || ov?.needs_review),
        needs_review_note: ov?.needs_review_note ?? deal.needs_review_note,
        sort_order: deal.sort_order,
      });
    } else if (ov && ov.is_visible) {
      deals.push({
        id: deal.id,
        slug: deal.slug,
        name_en: deal.name_en,
        name_ur: deal.name_ur,
        description_en: ov.description_override_en ?? deal.description_en,
        description_ur: ov.description_override_ur ?? deal.description_ur,
        note_en: deal.note_en,
        note_ur: deal.note_ur,
        image_url: deal.image_url,
        price: ov.price,
        is_global: false,
        is_featured: deal.is_featured,
        is_available: ov.is_available,
        needs_review: Boolean(deal.needs_review || ov.needs_review),
        needs_review_note: ov.needs_review_note ?? deal.needs_review_note,
        sort_order: deal.sort_order,
      });
    }
  }

  return {
    branch,
    allBranches,
    categories,
    items: visibleItems,
    addons,
    deals,
  };
}
