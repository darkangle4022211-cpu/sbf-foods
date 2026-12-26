// Authoritative extracted catalog, branch data, deals, and per-branch prices
// Source: Uploaded menu flyers in WhatsApp Unknown 2026-11-30 at 3.21.53 AM/

export const BRANCH_SEEDS = [
  {
    slug: "nishter-colony",
    name_en: "SBF Foods — Nishter Colony",
    name_ur: null,
    tagline_en: "Pizza, Fast Food & Broast",
    tagline_ur: null,
    address_en: "Plot 326 A, Nishter Colony, Lahore, Pakistan",
    address_ur: null,
    landmark_note_en:
      "371 Ammar Block, Near Bab-e-Arqam School, Bari Park, Nishter Colony, Lahore",
    landmark_note_ur: null,
    phone: "+92 329 6596015",
    whatsapp_phone: "+92 329 6596015",
    complaint_phone: "0300-9141699",
    plus_code: "C9C7+V4 Lahore",
    lat: 31.4221875,
    lng: 74.3628125,
    delivery_radius_km: 5.0,
    delivery_fee: 0,
    minimum_order: 500,
    tax_rate: 0,
    opening_time: "16:00",
    closing_time: "03:00",
    offers_delivery: true,
    offers_pickup: true,
    is_active: true,
    placeholder_fields: ["delivery_radius_km", "tax_rate", "delivery_fee_confirm"],
  },
  {
    slug: "purana-kahna",
    name_en: "Sultan Bahoo Foods (Branch 2)",
    name_ur: null,
    tagline_en: "Fast Food & BBQ",
    tagline_ur: null,
    address_en: "Main Ferozepur Road, Purana Kahna, Near KIPS College, Kasur Road",
    address_ur: null,
    landmark_note_en: "Near KIPS College, Kasur Road",
    landmark_note_ur: null,
    phone: "+92 329 6596060",
    whatsapp_phone: "+92 329 6596060",
    complaint_phone: "0300-9141699",
    plus_code: null,
    lat: null,
    lng: null,
    delivery_radius_km: 5.0,
    delivery_fee: 0,
    minimum_order: 1000,
    tax_rate: 0,
    opening_time: "11:00",
    closing_time: "23:00",
    offers_delivery: true,
    offers_pickup: true,
    is_active: true,
    placeholder_fields: [
      "lat",
      "lng",
      "delivery_radius_km",
      "opening_time",
      "closing_time",
      "tax_rate",
      "delivery_fee_confirm",
    ],
  },
] as const;

export const CATEGORY_SEEDS = [
  { slug: "regular-pizza", name_en: "Regular Pizza", subtitle_en: "Any Time, Any Day!", sort_order: 1 },
  { slug: "special-pizza", name_en: "Special Pizza", subtitle_en: "Any Time, Any Day!", sort_order: 2 },
  { slug: "burgers", name_en: "Burger Special", subtitle_en: "Any Time, Any Day!", sort_order: 3 },
  { slug: "shawarma-roll", name_en: "Shawarma & Roll", subtitle_en: null, sort_order: 4 },
  { slug: "injected-broast", name_en: "Injected Broast", subtitle_en: null, sort_order: 5 },
  { slug: "bbq", name_en: "B.B.Q", subtitle_en: "Charcoal Grilled", sort_order: 6 },
  { slug: "fast-food", name_en: "Fast Food", subtitle_en: "Wings, Nuggets & Hot Shots", sort_order: 7 },
  { slug: "fried-chicken", name_en: "Fried Chicken", subtitle_en: "Crispy Broast", sort_order: 8 },
  { slug: "fried-fish", name_en: "Fried & Grill Fish", subtitle_en: null, sort_order: 9 },
  { slug: "pastas", name_en: "Pastas", subtitle_en: null, sort_order: 10 },
  { slug: "fries", name_en: "Fries", subtitle_en: null, sort_order: 11 },
] as const;

export const ADDON_SEEDS = [
  {
    slug: "dip-sauce",
    name_en: "Dip Sauce",
    default_price: 50,
    needs_review: false,
    needs_review_note: null,
    sort_order: 1,
  },
  {
    slug: "garlic-sauce",
    name_en: "Garlic Sauce",
    default_price: 50,
    needs_review: true,
    needs_review_note: "Partially clipped at bottom edge of Branch 1 menu photo; confirmed Rs. 50 on Branch 2.",
    sort_order: 2,
  },
] as const;

export interface ItemSeed {
  categorySlug: string;
  slug: string;
  name_en: string;
  description_en?: string;
  allow_addons?: boolean;
  needs_review?: boolean;
  needs_review_note?: string;
  sort_order: number;
  // Either single-price per branch OR variant list
  singlePrices?: {
    b1?: { price: number; visible?: boolean; needs_review?: boolean; note?: string };
    b2?: { price: number; visible?: boolean; needs_review?: boolean; note?: string };
  };
  variants?: Array<{
    name_en: string;
    size_code: string;
    b1?: { price: number; visible?: boolean; needs_review?: boolean; note?: string };
    b2?: { price: number; visible?: boolean; needs_review?: boolean; note?: string };
  }>;
}

function pizzaVariants(
  b1: [number | null, number, number, number],
  b2: [number | null, number, number, number]
): ItemSeed["variants"] {
  const defs = [
    { name_en: "Small (8 inch)", size_code: "S", idx: 0 },
    { name_en: "Medium (10 inch)", size_code: "M", idx: 1 },
    { name_en: "Large (13 inch)", size_code: "L", idx: 2 },
    { name_en: "Family (16 inch)", size_code: "F", idx: 3 },
  ] as const;

  return defs
    .map((d) => {
      const p1 = b1[d.idx];
      const p2 = b2[d.idx];
      if (p1 === null && p2 === null) return null;
      return {
        name_en: d.name_en,
        size_code: d.size_code,
        b1: p1 !== null ? { price: p1, visible: true } : undefined,
        b2: p2 !== null ? { price: p2, visible: true } : undefined,
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null);
}

export const ITEM_SEEDS: ItemSeed[] = [
  // ================= REGULAR PIZZA =================
  {
    categorySlug: "regular-pizza",
    slug: "chicken-tikka-pizza",
    name_en: "Chicken Tikka Pizza",
    sort_order: 1,
    variants: pizzaVariants([450, 700, 950, 1300], [550, 900, 1350, 1800]),
  },
  {
    categorySlug: "regular-pizza",
    slug: "chicken-fajita-pizza",
    name_en: "Chicken Fajita Pizza",
    sort_order: 2,
    variants: pizzaVariants([450, 700, 950, 1300], [550, 900, 1350, 1800]),
  },
  {
    categorySlug: "regular-pizza",
    slug: "achari-pizza",
    name_en: "Achari Pizza",
    sort_order: 3,
    variants: pizzaVariants([450, 700, 950, 1300], [550, 900, 1350, 1800]),
  },
  {
    categorySlug: "regular-pizza",
    slug: "tandoori-pizza",
    name_en: "Tandoori Pizza",
    sort_order: 4,
    variants: pizzaVariants([450, 700, 950, 1350], [550, 900, 1350, 1800]),
  },
  {
    categorySlug: "regular-pizza",
    slug: "vegi-lover-pizza",
    name_en: "Vegi Lover Pizza",
    sort_order: 5,
    variants: pizzaVariants([430, 650, 900, 1250], [550, 900, 1350, 1800]),
  },
  {
    categorySlug: "regular-pizza",
    slug: "bar-bq-pizza",
    name_en: "Bar B.Q Pizza",
    sort_order: 6,
    variants: pizzaVariants([450, 700, 950, 1400], [550, 900, 1350, 1800]),
  },
  {
    categorySlug: "regular-pizza",
    slug: "hot-and-spicy-pizza",
    name_en: "Hot & Spicy Pizza",
    sort_order: 7,
    variants: pizzaVariants([450, 700, 950, 1300], [550, 900, 1350, 1800]),
  },

  // ================= SPECIAL PIZZA =================
  {
    categorySlug: "special-pizza",
    slug: "sbf-special-pizza",
    name_en: "SBF Special Pizza",
    sort_order: 1,
    variants: pizzaVariants([550, 1000, 1400, 1800], [600, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "lazania-pizza",
    name_en: "Lazania Pizza",
    sort_order: 2,
    variants: pizzaVariants([null, 1200, 1800, 2400], [null, 1200, 1850, 2400]),
  },
  {
    categorySlug: "special-pizza",
    slug: "crown-crust-pizza",
    name_en: "Crown Crust",
    sort_order: 3,
    variants: pizzaVariants([null, 1000, 1500, 1800], [null, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "cheese-lover-pizza",
    name_en: "Cheese Lover",
    sort_order: 4,
    variants: pizzaVariants([550, 1000, 1500, 1800], [600, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "kabab-crust-pizza",
    name_en: "Kabab Crust",
    sort_order: 5,
    variants: pizzaVariants([null, 1000, 1500, 1800], [null, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "kababish-pizza",
    name_en: "Kababish Pizza",
    sort_order: 6,
    variants: pizzaVariants([600, 1000, 1500, 1800], [600, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "malai-boti-pizza",
    name_en: "Malai Boti Pizza",
    sort_order: 7,
    variants: pizzaVariants([600, 1000, 1500, 1800], [600, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "cheese-crust-pizza",
    name_en: "Cheese Crust Pizza",
    sort_order: 8,
    variants: pizzaVariants([null, 1000, 1500, 1800], [null, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "super-supreme-pizza",
    name_en: "Super Supreme",
    sort_order: 9,
    variants: pizzaVariants([550, 1000, 1500, 1800], [600, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "two-in-one-flavour-pizza",
    name_en: "Two In One Flavour",
    sort_order: 10,
    variants: pizzaVariants([null, 1000, 1500, 1800], [null, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "chicken-lover-pizza",
    name_en: "Chicken Lover",
    sort_order: 11,
    variants: pizzaVariants([600, 1000, 1500, 1800], [600, 1100, 1650, 2200]),
  },
  {
    categorySlug: "special-pizza",
    slug: "jalapeno-olives-pizza",
    name_en: "Jalapeño & Olives Pizza",
    sort_order: 12,
    variants: pizzaVariants([600, 1000, 1500, 1800], [600, 1100, 1650, 2200]),
  },

  // ================= BURGER SPECIAL =================
  { categorySlug: "burgers", slug: "patty-burger", name_en: "Patty Burger", sort_order: 1, singlePrices: { b1: { price: 250 }, b2: { price: 250 } } },
  { categorySlug: "burgers", slug: "zinger-burger", name_en: "Zinger Burger", sort_order: 2, singlePrices: { b1: { price: 300 }, b2: { price: 350 } } },
  { categorySlug: "burgers", slug: "zinger-cheese-burger", name_en: "Zinger Cheese Burger", sort_order: 3, singlePrices: { b1: { price: 350 }, b2: { price: 450 } } },
  { categorySlug: "burgers", slug: "jumbo-burger", name_en: "Jumbo Burger", sort_order: 4, singlePrices: { b1: { price: 450 }, b2: { price: 450 } } },
  { categorySlug: "burgers", slug: "donnar", name_en: "Donnar", sort_order: 5, singlePrices: { b1: { price: 400 }, b2: { price: 500 } } },
  { categorySlug: "burgers", slug: "tower-burger", name_en: "TOWER Burger", sort_order: 6, singlePrices: { b1: { price: 550 }, b2: { price: 600 } } },
  {
    categorySlug: "burgers",
    slug: "fish-burger",
    name_en: "Fish Burger",
    sort_order: 7,
    needs_review: true,
    needs_review_note: "Listed at Rs. 500 on Branch 1; Branch 2 lists Fish Burger under Fried Fish with no price printed.",
    singlePrices: {
      b1: { price: 500, visible: true },
      b2: { price: 500, visible: false, needs_review: true, note: "No price printed on Branch 2 flyer." },
    },
  },
  {
    categorySlug: "burgers",
    slug: "club-sandwich",
    name_en: "Club Sandwich",
    sort_order: 8,
    singlePrices: { b2: { price: 350, visible: true } },
  },
  { categorySlug: "burgers", slug: "grill-burger", name_en: "Grill Burger", sort_order: 9, singlePrices: { b1: { price: 450 }, b2: { price: 500 } } },
  { categorySlug: "burgers", slug: "sbf-special-burger", name_en: "SBF Special Burger", sort_order: 10, singlePrices: { b1: { price: 550 }, b2: { price: 600 } } },
  { categorySlug: "burgers", slug: "pizza-burger", name_en: "Pizza Burger", sort_order: 11, singlePrices: { b1: { price: 450 }, b2: { price: 500 } } },
  { categorySlug: "burgers", slug: "signature-burger-double-twist", name_en: "Signature Burger (Double Twist)", sort_order: 12, singlePrices: { b1: { price: 450 }, b2: { price: 500 } } },
  { categorySlug: "burgers", slug: "tikka-burger", name_en: "Tikka Burger", sort_order: 13, singlePrices: { b1: { price: 200 }, b2: { price: 300 } } },

  // ================= SHAWARMA & ROLL =================
  { categorySlug: "shawarma-roll", slug: "pizza-shawarma", name_en: "Pizza Shawarma", sort_order: 1, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "chicken-shawarma", name_en: "Chicken Shawarma", sort_order: 2, singlePrices: { b1: { price: 200 }, b2: { price: 200 } } },
  { categorySlug: "shawarma-roll", slug: "zinger-shawarma", name_en: "Zinger Shawarma", sort_order: 3, singlePrices: { b1: { price: 250 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "malai-boti-shawarma", name_en: "Malai Boti Shawarma", sort_order: 4, singlePrices: { b1: { price: 250 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "chicken-platter-shawarma", name_en: "Chicken Platter Shawarma", sort_order: 5, singlePrices: { b1: { price: 500 }, b2: { price: 500 } } },
  { categorySlug: "shawarma-roll", slug: "chicken-paratha-roll", name_en: "Chicken Paratha Roll", sort_order: 6, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "bar-bq-paratha-roll", name_en: "BAR B.Q Paratha Roll", sort_order: 7, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "special-paratha-roll", name_en: "Special Paratha Roll", sort_order: 8, singlePrices: { b1: { price: 350 }, b2: { price: 350 } } },
  { categorySlug: "shawarma-roll", slug: "zinger-paratha-roll", name_en: "Zinger Paratha Roll", sort_order: 9, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "chicken-kabab-paratha-roll", name_en: "Chicken Kabab Paratha Roll", sort_order: 10, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "malai-boti-paratha-roll", name_en: "Malai Boti Paratha Roll", sort_order: 11, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "fish-paratha-roll", name_en: "Fish Paratha Roll", sort_order: 12, singlePrices: { b1: { price: 450 }, b2: { price: 450 } } },
  { categorySlug: "shawarma-roll", slug: "jalapeno-paratha-roll", name_en: "Jalapeño Paratha Roll", sort_order: 13, singlePrices: { b1: { price: 300 }, b2: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "jalapeno-olives-special-shawarma", name_en: "Jalapeño & Olives Special Shawarma", sort_order: 14, singlePrices: { b1: { price: 300 } } },
  { categorySlug: "shawarma-roll", slug: "malai-kabab-paratha-roll", name_en: "Malai Kabab Paratha Roll", sort_order: 15, singlePrices: { b2: { price: 400 } } },
  { categorySlug: "shawarma-roll", slug: "fish-shawarma", name_en: "Fish Shawarma", sort_order: 16, singlePrices: { b1: { price: 400 }, b2: { price: 400 } } },

  // ================= INJECTED BROAST (BRANCH 1 ONLY) =================
  {
    categorySlug: "injected-broast",
    slug: "injected-half-broast",
    name_en: "Half Broast (Injected)",
    description_en: "1 Leg + 1 Thigh + 1 Chest + 1 Wings + Bun + Fries + 2 Dips",
    sort_order: 1,
    needs_review: true,
    needs_review_note: "Printed price tag slightly smudged (appears Rs. 1300/-).",
    singlePrices: { b1: { price: 1300, needs_review: true, note: "Confirm Rs. 1300/- on printed tag." } },
  },
  {
    categorySlug: "injected-broast",
    slug: "injected-full-broast",
    name_en: "Full Broast (Injected)",
    description_en: "2 Leg + 2 Thigh + 2 Chest + 2 Wings + 2 Bun + 2 Fries + 4 Dips",
    sort_order: 2,
    singlePrices: { b1: { price: 2550 } },
  },

  // ================= B.B.Q (BRANCH 2 ONLY) =================
  { categorySlug: "bbq", slug: "chicken-chest-piece", name_en: "Chicken Chest Piece", sort_order: 1, singlePrices: { b2: { price: 450 } } },
  { categorySlug: "bbq", slug: "chicken-leg-piece", name_en: "Chicken Leg Piece", sort_order: 2, singlePrices: { b2: { price: 370 } } },
  { categorySlug: "bbq", slug: "chicken-malai-leg", name_en: "Chicken Malai Leg", sort_order: 3, singlePrices: { b2: { price: 400 } } },
  {
    categorySlug: "bbq",
    slug: "chicken-tikka-boti-bbq",
    name_en: "Chicken Tikka Boti (1 Seekh)",
    sort_order: 4,
    needs_review: true,
    needs_review_note: "Flyer shows H/F prices 200 / 440 next to (1seekh). Confirm portion labels.",
    variants: [
      { name_en: "Half (1 Seekh)", size_code: "H", b2: { price: 200, needs_review: true } },
      { name_en: "Full", size_code: "F", b2: { price: 440, needs_review: true } },
    ],
  },
  {
    categorySlug: "bbq",
    slug: "chicken-malai-boti-bbq",
    name_en: "Chicken Malai Boti (1 Seekh)",
    sort_order: 5,
    needs_review: true,
    needs_review_note: "Flyer shows H/F prices 320 / 540 next to (1seekh). Confirm portion labels.",
    variants: [
      { name_en: "Half (1 Seekh)", size_code: "H", b2: { price: 320, needs_review: true } },
      { name_en: "Full", size_code: "F", b2: { price: 540, needs_review: true } },
    ],
  },
  { categorySlug: "bbq", slug: "chicken-seekh-kabab", name_en: "Chicken Seekh Kabab", sort_order: 6, singlePrices: { b2: { price: 130 } } },
  { categorySlug: "bbq", slug: "drum-stick-3-pcs", name_en: "Drum Stick (3 pcs)", sort_order: 7, singlePrices: { b2: { price: 450 } } },
  { categorySlug: "bbq", slug: "chicken-green-kabab", name_en: "Chicken Green Kabab", sort_order: 8, singlePrices: { b2: { price: 150 } } },
  { categorySlug: "bbq", slug: "chicken-reshmi-kabab", name_en: "Chicken Reshmi Kabab", sort_order: 9, singlePrices: { b2: { price: 200 } } },
  { categorySlug: "bbq", slug: "beef-kabab", name_en: "Beef Kabab", sort_order: 10, singlePrices: { b2: { price: 180 } } },
  {
    categorySlug: "bbq",
    slug: "tikka-1kg",
    name_en: "Tikka (1 Kg)",
    sort_order: 11,
    variants: [
      { name_en: "Half (0.5 Kg)", size_code: "H", b2: { price: 700 } },
      { name_en: "Full (1 Kg)", size_code: "F", b2: { price: 1400 } },
    ],
  },
  {
    categorySlug: "bbq",
    slug: "kabab-1kg",
    name_en: "Kabab (1 Kg)",
    sort_order: 12,
    variants: [
      { name_en: "Half (0.5 Kg)", size_code: "H", b2: { price: 800 } },
      { name_en: "Full (1 Kg)", size_code: "F", b2: { price: 1600 } },
    ],
  },
  {
    categorySlug: "bbq",
    slug: "malai-boti-1kg",
    name_en: "Malai Boti (1 Kg)",
    sort_order: 13,
    variants: [
      { name_en: "Half (0.5 Kg)", size_code: "H", b2: { price: 850 } },
      { name_en: "Full (1 Kg)", size_code: "F", b2: { price: 1700 } },
    ],
  },

  // ================= FAST FOOD =================
  {
    categorySlug: "fast-food",
    slug: "hot-wings",
    name_en: "Hot Wings",
    sort_order: 1,
    variants: [
      { name_en: "5 Pcs", size_code: "5PC", b1: { price: 250 }, b2: { price: 350 } },
      { name_en: "10 Pcs", size_code: "10PC", b1: { price: 450 }, b2: { price: 650 } },
    ],
  },
  {
    categorySlug: "fast-food",
    slug: "nuggets",
    name_en: "Nuggets",
    sort_order: 2,
    variants: [
      { name_en: "5 Pcs", size_code: "5PC", b1: { price: 250 }, b2: { price: 300 } },
      { name_en: "10 Pcs", size_code: "10PC", b1: { price: 450 }, b2: { price: 550 } },
    ],
  },
  {
    categorySlug: "fast-food",
    slug: "hot-shots-10-pcs",
    name_en: "10 Pcs Hot Shots",
    sort_order: 3,
    singlePrices: { b1: { price: 300 }, b2: { price: 400 } },
  },

  // ================= FRIED CHICKEN =================
  { categorySlug: "fried-chicken", slug: "fried-full-broast", name_en: "Full Broast", sort_order: 1, singlePrices: { b1: { price: 1500 }, b2: { price: 1500 } } },
  { categorySlug: "fried-chicken", slug: "fried-half-broast", name_en: "Half Broast", sort_order: 2, singlePrices: { b1: { price: 800 }, b2: { price: 800 } } },
  { categorySlug: "fried-chicken", slug: "fried-quarter-broast", name_en: "Quarter Broast", sort_order: 3, singlePrices: { b1: { price: 400 }, b2: { price: 400 } } },
  { categorySlug: "fried-chicken", slug: "fried-single-pc", name_en: "Single Piece", sort_order: 4, singlePrices: { b1: { price: 200 }, b2: { price: 200 } } },

  // ================= FRIED & GRILL FISH =================
  {
    categorySlug: "fried-fish",
    slug: "finger-fish",
    name_en: "Finger Fish",
    sort_order: 1,
    variants: [
      { name_en: "5 Pcs", size_code: "5PC", b1: { price: 600 } },
      { name_en: "10 Pcs", size_code: "10PC", b1: { price: 1000 } },
      { name_en: "250 gm", size_code: "250G", b2: { price: 600 } },
      { name_en: "500 gm", size_code: "500G", b2: { price: 1200 } },
    ],
  },
  {
    categorySlug: "fried-fish",
    slug: "grill-fish-1kg",
    name_en: "Grill Fish (1 Kg)",
    sort_order: 2,
    needs_review: true,
    needs_review_note: "Bottom-left of Branch 1 flyer photo is cropped; confirm if Branch 1 sells Grill Fish.",
    singlePrices: {
      b2: { price: 1500, visible: true },
    },
  },

  // ================= PASTAS =================
  {
    categorySlug: "pastas",
    slug: "sbf-special-pasta",
    name_en: "SBF Special Pasta",
    sort_order: 1,
    needs_review: true,
    needs_review_note: "Flyer lists two prices (400/700, 550/800) without size names; confirm Regular vs Full.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 400, needs_review: true }, b2: { price: 550, needs_review: true } },
      { name_en: "Full", size_code: "F", b1: { price: 700, needs_review: true }, b2: { price: 800, needs_review: true } },
    ],
  },
  {
    categorySlug: "pastas",
    slug: "crunchy-pasta",
    name_en: "Crunchy Pasta",
    sort_order: 2,
    needs_review: true,
    needs_review_note: "Confirm Regular vs Full size labels.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 500, needs_review: true }, b2: { price: 500, needs_review: true } },
      { name_en: "Full", size_code: "F", b1: { price: 700, needs_review: true }, b2: { price: 800, needs_review: true } },
    ],
  },
  {
    categorySlug: "pastas",
    slug: "creamy-pasta",
    name_en: "Creamy Pasta",
    sort_order: 3,
    needs_review: true,
    needs_review_note: "Confirm Regular vs Full size labels.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 400, needs_review: true }, b2: { price: 500, needs_review: true } },
      { name_en: "Full", size_code: "F", b1: { price: 700, needs_review: true }, b2: { price: 800, needs_review: true } },
    ],
  },
  {
    categorySlug: "pastas",
    slug: "white-sauce-pasta",
    name_en: "White Sauce Pasta",
    sort_order: 4,
    needs_review: true,
    needs_review_note: "Confirm Regular vs Full size labels.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 400, needs_review: true }, b2: { price: 550, needs_review: true } },
      { name_en: "Full", size_code: "F", b1: { price: 700, needs_review: true }, b2: { price: 800, needs_review: true } },
    ],
  },

  // ================= FRIES =================
  { categorySlug: "fries", slug: "regular-fries", name_en: "Regular Fries", sort_order: 1, singlePrices: { b1: { price: 150 }, b2: { price: 150 } } },
  { categorySlug: "fries", slug: "large-fries", name_en: "Large Fries", sort_order: 2, singlePrices: { b1: { price: 250 }, b2: { price: 250 } } },
  { categorySlug: "fries", slug: "family-fries", name_en: "Family Fries", sort_order: 3, singlePrices: { b1: { price: 350 }, b2: { price: 350 } } },
  { categorySlug: "fries", slug: "cheese-fries", name_en: "Cheese Fries", sort_order: 4, singlePrices: { b1: { price: 300 }, b2: { price: 400 } } },
  {
    categorySlug: "fries",
    slug: "crispy-fries-zinger-crumbs",
    name_en: "Crispy Fries (With Zinger Crumbs)",
    sort_order: 5,
    needs_review: true,
    needs_review_note: "Branch 1 has two sizes (300/450); Branch 2 has single price (400).",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 300, needs_review: true }, b2: { price: 400 } },
      { name_en: "Large", size_code: "L", b1: { price: 450, needs_review: true } },
    ],
  },
  {
    categorySlug: "fries",
    slug: "masala-fries",
    name_en: "Masala Fries",
    sort_order: 6,
    needs_review: true,
    needs_review_note: "Confirm Regular vs Large labels for 150/250.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 150, needs_review: true }, b2: { price: 150, needs_review: true } },
      { name_en: "Large", size_code: "L", b1: { price: 250, needs_review: true }, b2: { price: 250, needs_review: true } },
    ],
  },
  {
    categorySlug: "fries",
    slug: "garlic-fries",
    name_en: "Garlic Fries",
    sort_order: 7,
    needs_review: true,
    needs_review_note: "Confirm Regular vs Large labels for 200/350.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 200, needs_review: true }, b2: { price: 200, needs_review: true } },
      { name_en: "Large", size_code: "L", b1: { price: 350, needs_review: true }, b2: { price: 350, needs_review: true } },
    ],
  },
  {
    categorySlug: "fries",
    slug: "pizza-fries",
    name_en: "Pizza Fries",
    sort_order: 8,
    needs_review: true,
    needs_review_note: "Confirm Regular vs Large labels.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 400, needs_review: true }, b2: { price: 500, needs_review: true } },
      { name_en: "Large", size_code: "L", b1: { price: 600, needs_review: true }, b2: { price: 700, needs_review: true } },
    ],
  },
  {
    categorySlug: "fries",
    slug: "full-loaded-fries",
    name_en: "Full Loaded Fries",
    sort_order: 9,
    needs_review: true,
    needs_review_note: "Bottom-right item name cropped on Branch 1 photo (Rs 400/600 visible); matched with Branch 2 Full Loaded Fries.",
    variants: [
      { name_en: "Regular", size_code: "R", b1: { price: 400, needs_review: true }, b2: { price: 500, needs_review: true } },
      { name_en: "Large", size_code: "L", b1: { price: 600, needs_review: true }, b2: { price: 700, needs_review: true } },
    ],
  },
];

export interface DealSeed {
  slug: string;
  name_en: string;
  description_en: string;
  b1Price: number;
  b2Price: number;
  b2DescriptionOverride?: string;
  is_featured?: boolean;
  needs_review?: boolean;
  needs_review_note?: string;
  b2NeedsReview?: boolean;
  b2NeedsReviewNote?: string;
  sort_order: number;
}

export const DEAL_SEEDS: DealSeed[] = [
  { slug: "deal-1", name_en: "Deal 1", description_en: "Zinger Burger, Fries, Regular Drink", b1Price: 450, b2Price: 500, is_featured: true, sort_order: 1 },
  { slug: "deal-2", name_en: "Deal 2", description_en: "Patty Burger, Fries, Regular Drink", b1Price: 400, b2Price: 400, sort_order: 2 },
  { slug: "deal-3", name_en: "Deal 3", description_en: "Tower Burger, Fries, Regular Drink", b1Price: 700, b2Price: 700, sort_order: 3 },
  {
    slug: "deal-4",
    name_en: "Deal 4",
    description_en: "3 Pcs Chk Broast, 1 Ltr Cold Drink",
    b1Price: 680,
    b2Price: 800,
    b2DescriptionOverride: "4 Pcs Chk Broast, 1 Ltr Cold Drink",
    sort_order: 4,
  },
  {
    slug: "deal-5",
    name_en: "Deal 5",
    description_en: "3 Small Pizzas, 1 Ltr Cold Drink",
    b1Price: 1400,
    b2Price: 1650,
    b2NeedsReview: true,
    b2NeedsReviewNote: "Drink text washed out by flash glare on Branch 2 flyer; confirm 1 Ltr vs 1.5 Ltr.",
    sort_order: 5,
  },
  { slug: "deal-6", name_en: "Deal 6", description_en: "3 Medium Pizza + Fries, 1.5 Ltr Drink", b1Price: 2200, b2Price: 2700, sort_order: 6 },
  { slug: "deal-7", name_en: "Deal 7", description_en: "3 Large Pizza + Fries, 1.5 Ltr Drink", b1Price: 3000, b2Price: 4000, sort_order: 7 },
  { slug: "deal-8", name_en: "Deal 8", description_en: "5 Chicken Shawarma, 1 Ltr Drink", b1Price: 1000, b2Price: 1000, is_featured: true, sort_order: 8 },
  { slug: "deal-9", name_en: "Deal 9", description_en: "Medium Pizza, 5 Pcs Nuggets, 500ml Drink", b1Price: 1050, b2Price: 1300, sort_order: 9 },
  { slug: "deal-10", name_en: "Deal 10", description_en: "Large Pizza, 10 Pcs Nuggets, Family Fries, 1.5 Ltr Drink", b1Price: 1850, b2Price: 2300, sort_order: 10 },
  { slug: "deal-11", name_en: "Deal 11", description_en: "Small Pizza, Medium Pizza, Large Pizza, 1.5 Ltr Drink", b1Price: 2200, b2Price: 2800, is_featured: true, sort_order: 11 },
  {
    slug: "deal-12",
    name_en: "Deal 12",
    description_en: "2 Medium Pizza, F1 Pasta, 1.5 Ltr Drink",
    b1Price: 1900,
    b2Price: 2300,
    needs_review: true,
    needs_review_note: "Flyer prints 'F1 Pasta' — confirm pasta flavor/size included.",
    sort_order: 12,
  },
  { slug: "deal-13", name_en: "Deal 13", description_en: "2 Large Pizza, 4 Pc Chicken Broast, 1.5 Ltr Drink", b1Price: 2800, b2Price: 3500, sort_order: 13 },
  { slug: "deal-14", name_en: "Deal 14", description_en: "Medium Pizza, 4 Zinger Burger, 1.5 Ltr Drink", b1Price: 2000, b2Price: 2300, sort_order: 14 },
  { slug: "deal-15", name_en: "Deal 15", description_en: "2 Large Special Pizza, 1.5 Ltr Drink", b1Price: 2800, b2Price: 3000, sort_order: 15 },
  { slug: "deal-16", name_en: "Deal 16", description_en: "5 Zinger Burger, 1.5 Ltr Drink", b1Price: 1600, b2Price: 1800, sort_order: 16 },
  { slug: "deal-17", name_en: "Deal 17", description_en: "1 Small Pizza, 1 Zinger Burger, 1 Regular Fries, 1 Ltr Drink", b1Price: 1000, b2Price: 1100, sort_order: 17 },
  { slug: "deal-18", name_en: "Deal 18", description_en: "1 Tikka Small, 1 Zinger Shawarma, 1 Zinger Burger, 5 Nuggets & Fries Regular, 1 Ltr Cold Drink", b1Price: 1500, b2Price: 1650, sort_order: 18 },
  { slug: "student-deal", name_en: "Student Deal", description_en: "1 Small Pizza, 1 Regular Fries, Regular Drink", b1Price: 600, b2Price: 700, is_featured: true, sort_order: 19 },
  { slug: "family-deal", name_en: "Family Deal", description_en: "2 Large Pizza, 5 Zinger Burger, 10 Hot Wings, 10 Nuggets, 1 Family Fries, 10 Pcs Hot Shots, 2 x 1.5 Ltr Cold Drink", b1Price: 5000, b2Price: 6500, is_featured: true, sort_order: 20 },
];
