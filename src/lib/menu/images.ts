/**
 * Resolves the best available food photo for a menu item, category, or deal.
 * Always prefers an admin-uploaded `image_url` when present, falling back to
 * our curated studio photography matching SBF Foods' printed menu sections.
 */
export function resolveFoodImage(params: {
  slug?: string;
  categorySlug?: string;
  imageUrl?: string | null;
  isDeal?: boolean;
}): string {
  if (params.imageUrl && params.imageUrl.trim().length > 0) {
    return params.imageUrl;
  }

  const slug = (params.slug || "").toLowerCase();
  const cat = (params.categorySlug || "").toLowerCase();

  if (params.isDeal) {
    if (slug.includes("family")) return "/images/menu/hero-collage.jpg";
    if (slug === "deal-1" || slug === "deal-2" || slug === "deal-3") {
      return "/images/menu/deal-burger-combo.jpg";
    }
    if (slug === "deal-4" || slug === "deal-13") {
      return "/images/menu/broast-chicken.jpg";
    }
    if (slug === "deal-8") {
      return "/images/menu/shawarma-roll.jpg";
    }
    if (slug === "deal-14" || slug === "deal-16" || slug === "deal-17") {
      return "/images/menu/zinger-burger.jpg";
    }
    if (slug === "deal-15") {
      return "/images/menu/special-pizza.jpg";
    }
    if (slug === "deal-9" || slug === "deal-10") {
      return "/images/menu/wings-nuggets.jpg";
    }
    return "/images/menu/regular-pizza.jpg";
  }

  if (cat === "regular-pizza") return "/images/menu/regular-pizza.jpg";
  if (cat === "special-pizza") return "/images/menu/special-pizza.jpg";
  if (cat === "burgers") {
    if (slug.includes("tower") || slug.includes("jumbo") || slug.includes("sbf-special") || slug.includes("signature")) {
      return "/images/menu/tower-burger.jpg";
    }
    if (slug.includes("patty") || slug.includes("tikka") || slug.includes("grill")) {
      return "/images/menu/crispy-burger.jpg";
    }
    if (slug.includes("club") || slug.includes("donnar")) {
      return "/images/menu/shawarma-wrap.jpg";
    }
    return "/images/menu/zinger-burger.jpg";
  }
  if (cat === "shawarma-roll") {
    if (slug.includes("paratha")) return "/images/menu/shawarma-roll.jpg";
    return "/images/menu/shawarma-wrap.jpg";
  }
  if (cat === "injected-broast" || cat === "fried-chicken") {
    return "/images/menu/broast-chicken.jpg";
  }
  if (cat === "bbq") return "/images/menu/bbq-platter.jpg";
  if (cat === "fast-food") return "/images/menu/wings-nuggets.jpg";
  if (cat === "fried-fish") return "/images/menu/broast-chicken.jpg";
  if (cat === "pastas") return "/images/menu/pizza-pull.jpg";
  if (cat === "fries") return "/images/menu/fries.jpg";

  return "/images/menu/regular-pizza.jpg";
}

export function resolveCategoryBannerImage(categorySlug: string): string {
  return resolveFoodImage({ categorySlug });
}
