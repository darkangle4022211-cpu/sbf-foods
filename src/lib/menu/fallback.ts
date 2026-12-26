import {
  ADDON_SEEDS,
  BRANCH_SEEDS,
  CATEGORY_SEEDS,
  DEAL_SEEDS,
  ITEM_SEEDS,
} from "../../../supabase/seed-data";
import type {
  Branch,
  BranchAddon,
  BranchItemVariant,
  BranchMenuPayload,
  Category,
  DealView,
  MenuItemView,
} from "@/types/database";

const FALLBACK_BRANCHES: Branch[] = BRANCH_SEEDS.map((b, idx) => ({
  id: `00000000-0000-0000-0000-00000000000${idx + 1}`,
  slug: b.slug,
  name_en: b.name_en,
  name_ur: b.name_ur,
  tagline_en: b.tagline_en,
  tagline_ur: b.tagline_ur,
  address_en: b.address_en,
  address_ur: b.address_ur,
  landmark_note_en: b.landmark_note_en,
  landmark_note_ur: b.landmark_note_ur,
  phone: b.phone,
  whatsapp_phone: b.whatsapp_phone,
  complaint_phone: b.complaint_phone,
  plus_code: b.plus_code,
  lat: b.lat,
  lng: b.lng,
  delivery_radius_km: b.delivery_radius_km,
  delivery_fee: b.delivery_fee,
  minimum_order: b.minimum_order,
  tax_rate: b.tax_rate,
  opening_time: b.opening_time,
  closing_time: b.closing_time,
  offers_delivery: b.offers_delivery,
  offers_pickup: b.offers_pickup,
  is_active: b.is_active,
  placeholder_fields: [...b.placeholder_fields],
}));

export function getFallbackBranches(): Branch[] {
  return FALLBACK_BRANCHES;
}

export function getFallbackBranchMenu(branchSlugOrId?: string): BranchMenuPayload {
  const branch =
    (branchSlugOrId
      ? FALLBACK_BRANCHES.find(
          (b) => b.slug === branchSlugOrId || b.id === branchSlugOrId
        )
      : undefined) ?? FALLBACK_BRANCHES[0];

  const isB1 = branch.slug === "nishter-colony";

  const categories: Category[] = CATEGORY_SEEDS.map((c, idx) => ({
    id: `cat-${idx + 1}`,
    slug: c.slug,
    name_en: c.name_en,
    name_ur: null,
    subtitle_en: c.subtitle_en,
    subtitle_ur: null,
    image_url: null,
    sort_order: c.sort_order,
    is_active: true,
  }));
  const catIdBySlug = new Map(categories.map((c) => [c.slug, c.id]));

  const items: MenuItemView[] = [];
  ITEM_SEEDS.forEach((seed, itemIdx) => {
    const itemId = `item-${itemIdx + 1}`;
    const category_id = catIdBySlug.get(seed.categorySlug)!;

    if (seed.variants && seed.variants.length > 0) {
      const variants: BranchItemVariant[] = [];
      seed.variants.forEach((v, vIdx) => {
        const cfg = isB1 ? v.b1 : v.b2;
        if (!cfg || cfg.visible === false) return;
        variants.push({
          id: `${itemId}-var-${vIdx + 1}`,
          item_id: itemId,
          name_en: v.name_en,
          name_ur: null,
          size_code: v.size_code,
          sort_order: vIdx + 1,
          price: cfg.price,
          is_available: true,
          is_visible: true,
          needs_review: cfg.needs_review ?? false,
        });
      });
      if (variants.length === 0) return;

      items.push({
        id: itemId,
        category_id,
        slug: seed.slug,
        name_en: seed.name_en,
        name_ur: null,
        description_en: seed.description_en ?? null,
        description_ur: null,
        image_url: null,
        has_variants: true,
        allow_addons: seed.allow_addons ?? true,
        needs_review: seed.needs_review ?? false,
        needs_review_note: seed.needs_review_note ?? null,
        sort_order: seed.sort_order,
        single_price: null,
        is_available: true,
        variants,
      });
    } else if (seed.singlePrices) {
      const cfg = isB1 ? seed.singlePrices.b1 : seed.singlePrices.b2;
      if (!cfg || cfg.visible === false) return;
      items.push({
        id: itemId,
        category_id,
        slug: seed.slug,
        name_en: seed.name_en,
        name_ur: null,
        description_en: seed.description_en ?? null,
        description_ur: null,
        image_url: null,
        has_variants: false,
        allow_addons: seed.allow_addons ?? true,
        needs_review: seed.needs_review ?? false,
        needs_review_note: seed.needs_review_note ?? null,
        sort_order: seed.sort_order,
        single_price: cfg.price,
        is_available: true,
        variants: [],
      });
    }
  });

  const populatedCats = new Set(items.map((i) => i.category_id));
  const filteredCategories = categories.filter((c) => populatedCats.has(c.id));

  const addons: BranchAddon[] = ADDON_SEEDS.map((a, idx) => ({
    id: `addon-${idx + 1}`,
    slug: a.slug,
    name_en: a.name_en,
    name_ur: null,
    default_price: a.default_price,
    price: a.default_price,
    is_available: true,
    needs_review: a.needs_review,
    needs_review_note: a.needs_review_note,
    sort_order: a.sort_order,
    is_active: true,
  }));

  const deals: DealView[] = DEAL_SEEDS.map((d, idx) => ({
    id: `deal-${idx + 1}`,
    slug: d.slug,
    name_en: d.name_en,
    name_ur: null,
    description_en:
      !isB1 && d.b2DescriptionOverride ? d.b2DescriptionOverride : d.description_en,
    description_ur: null,
    note_en: "Deals include Regular Pizzas. Special pizzas incur extra charges.",
    note_ur: "ڈیل میں ریگولر پیزا ہوں گے۔ اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔",
    image_url: null,
    price: isB1 ? d.b1Price : d.b2Price,
    is_global: true,
    is_featured: d.is_featured ?? false,
    is_available: true,
    needs_review: Boolean(d.needs_review || (!isB1 && d.b2NeedsReview)),
    needs_review_note:
      (!isB1 && d.b2NeedsReviewNote) || d.needs_review_note || null,
    sort_order: d.sort_order,
  }));

  return {
    branch,
    allBranches: FALLBACK_BRANCHES,
    categories: filteredCategories,
    items,
    addons,
    deals,
  };
}
