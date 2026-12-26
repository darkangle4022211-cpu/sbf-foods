import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const branchId =
    admin.role === "branch_manager"
      ? admin.branch_id
      : req.nextUrl.searchParams.get("branchId") || null;

  const supabase = createAdminClient();
  const [
    { data: categories },
    { data: items },
    { data: variants },
    { data: addons },
    { data: branchPrices },
    { data: branchAddonPrices },
  ] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order", { ascending: true }),
    supabase.from("items").select("*").order("sort_order", { ascending: true }),
    supabase.from("variants").select("*").order("sort_order", { ascending: true }),
    supabase.from("addons").select("*").order("sort_order", { ascending: true }),
    branchId
      ? supabase.from("branch_item_prices").select("*").eq("branch_id", branchId)
      : supabase.from("branch_item_prices").select("*"),
    branchId
      ? supabase.from("branch_addon_prices").select("*").eq("branch_id", branchId)
      : supabase.from("branch_addon_prices").select("*"),
  ]);

  return NextResponse.json({
    categories: categories ?? [],
    items: items ?? [],
    variants: variants ?? [],
    addons: addons ?? [],
    branchPrices: branchPrices ?? [],
    branchAddonPrices: branchAddonPrices ?? [],
  });
}

const createItemSchema = z.object({
  kind: z.enum(["category", "item"]),
  // Category fields
  slug: z.string().trim().min(2).max(80),
  name_en: z.string().trim().min(2).max(120),
  name_ur: z.string().trim().max(120).nullable().optional(),
  subtitle_en: z.string().trim().max(120).nullable().optional(),
  sort_order: z.number().int().default(50),
  // Item fields
  category_id: z.string().uuid().optional(),
  description_en: z.string().trim().max(300).nullable().optional(),
  description_ur: z.string().trim().max(300).nullable().optional(),
  image_url: z.string().trim().max(500).nullable().optional(),
  default_price: z.number().int().min(0).optional(),
  target_branch_ids: z.array(z.string().uuid()).optional(),
  variants: z
    .array(
      z.object({
        name_en: z.string().trim().min(1),
        size_code: z.string().trim().max(10).optional(),
        price: z.number().int().min(0),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = createItemSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid catalog payload" },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const d = parsed.data;

  if (d.kind === "category") {
    const { data, error } = await supabase
      .from("categories")
      .insert({
        slug: d.slug,
        name_en: d.name_en,
        name_ur: d.name_ur ?? null,
        subtitle_en: d.subtitle_en ?? null,
        sort_order: d.sort_order,
        is_active: true,
      })
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ category: data }, { status: 201 });
  }

  if (!d.category_id) {
    return NextResponse.json({ error: "category_id is required" }, { status: 400 });
  }

  const hasVariants = Boolean(d.variants && d.variants.length > 0);
  const { data: item, error: itemErr } = await supabase
    .from("items")
    .insert({
      category_id: d.category_id,
      slug: d.slug,
      name_en: d.name_en,
      name_ur: d.name_ur ?? null,
      description_en: d.description_en ?? null,
      description_ur: d.description_ur ?? null,
      image_url: d.image_url ?? null,
      has_variants: hasVariants,
      sort_order: d.sort_order,
      is_active: true,
    })
    .select("*")
    .single();

  if (itemErr || !item) {
    return NextResponse.json({ error: itemErr?.message || "Failed" }, { status: 400 });
  }

  const { data: allBranches } = await supabase.from("branches").select("id");
  const visibleBranchIds = new Set(
    d.target_branch_ids && d.target_branch_ids.length > 0
      ? d.target_branch_ids
      : (allBranches ?? []).map((b) => b.id)
  );

  if (hasVariants && d.variants) {
    for (let i = 0; i < d.variants.length; i++) {
      const v = d.variants[i];
      const { data: vRow } = await supabase
        .from("variants")
        .insert({
          item_id: item.id,
          name_en: v.name_en,
          size_code: v.size_code ?? null,
          sort_order: i + 1,
        })
        .select("*")
        .single();

      if (vRow) {
        await supabase.from("branch_item_prices").insert(
          (allBranches ?? []).map((b) => ({
            branch_id: b.id,
            item_id: item.id,
            variant_id: vRow.id,
            price: v.price,
            is_available: true,
            is_visible: visibleBranchIds.has(b.id),
          }))
        );
      }
    }
  } else {
    const basePrice = d.default_price ?? 0;
    await supabase.from("branch_item_prices").insert(
      (allBranches ?? []).map((b) => ({
        branch_id: b.id,
        item_id: item.id,
        variant_id: null,
        price: basePrice,
        is_available: true,
        is_visible: visibleBranchIds.has(b.id),
      }))
    );
  }

  return NextResponse.json({ item }, { status: 201 });
}

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("upsert_branch_price"),
    branch_id: z.string().uuid(),
    item_id: z.string().uuid(),
    variant_id: z.string().uuid().nullable(),
    price: z.number().int().min(0),
    is_available: z.boolean(),
    is_visible: z.boolean(),
  }),
  z.object({
    action: z.literal("update_master_item"),
    item_id: z.string().uuid(),
    name_en: z.string().trim().min(1).optional(),
    name_ur: z.string().trim().nullable().optional(),
    description_en: z.string().trim().nullable().optional(),
    description_ur: z.string().trim().nullable().optional(),
    image_url: z.string().trim().nullable().optional(),
    needs_review: z.boolean().optional(),
    is_active: z.boolean().optional(),
  }),
]);

export async function PATCH(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const payload = parsed.data;

  if (payload.action === "update_master_item") {
    if (admin.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { item_id, ...rest } = payload;
    const fields = { ...rest };
    delete (fields as { action?: unknown }).action;
    const { data, error } = await supabase
      .from("items")
      .update(fields)
      .eq("id", item_id)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ item: data });
  }

  // upsert_branch_price
  if (
    admin.role === "branch_manager" &&
    payload.branch_id !== admin.branch_id
  ) {
    return NextResponse.json({ error: "Forbidden for this branch" }, { status: 403 });
  }

  let q = supabase
    .from("branch_item_prices")
    .select("id")
    .eq("branch_id", payload.branch_id)
    .eq("item_id", payload.item_id);

  q = payload.variant_id
    ? q.eq("variant_id", payload.variant_id)
    : q.is("variant_id", null);

  const { data: existing } = await q.maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from("branch_item_prices")
      .update({
        price: payload.price,
        is_available: payload.is_available,
        is_visible: payload.is_visible,
        needs_review: false,
      })
      .eq("id", existing.id)
      .select("*")
      .single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ branchPrice: data });
  }

  const { data, error } = await supabase
    .from("branch_item_prices")
    .insert({
      branch_id: payload.branch_id,
      item_id: payload.item_id,
      variant_id: payload.variant_id,
      price: payload.price,
      is_available: payload.is_available,
      is_visible: payload.is_visible,
      needs_review: false,
    })
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ branchPrice: data });
}
