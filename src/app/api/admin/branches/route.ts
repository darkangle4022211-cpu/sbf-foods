import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { branchUpsertSchema } from "@/lib/validation/schemas";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  let query = supabase
    .from("branches")
    .select("*")
    .order("created_at", { ascending: true });

  if (admin.role === "branch_manager" && admin.branch_id) {
    query = query.eq("id", admin.branch_id);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ branches: data ?? [] });
}

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = branchUpsertSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid branch payload" },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data: branch, error } = await supabase
    .from("branches")
    .insert(parsed.data)
    .select("*")
    .single();

  if (error || !branch) {
    return NextResponse.json(
      { error: error?.message || "Failed to create branch" },
      { status: 400 }
    );
  }

  // Inherit master catalog items & variants + global deals so admin can immediately set prices
  const [
    { data: itemsData },
    { data: variantsData },
    { data: addonsData },
    { data: dealsData },
    { data: templatePrices },
  ] = await Promise.all([
    supabase.from("items").select("id, has_variants").eq("is_active", true),
    supabase.from("variants").select("id, item_id"),
    supabase.from("addons").select("id, default_price").eq("is_active", true),
    supabase.from("deals").select("id, default_price, is_global").eq("is_active", true),
    supabase.from("branch_item_prices").select("item_id, variant_id, price").limit(500),
  ]);

  // Build baseline reference price map from first branch's seeded prices
  const baselinePrice = new Map<string, number>();
  for (const tp of templatePrices ?? []) {
    const key = `${tp.item_id}::${tp.variant_id ?? "NONE"}`;
    if (!baselinePrice.has(key)) baselinePrice.set(key, tp.price);
  }

  const variantsByItem = new Map<string, string[]>();
  for (const v of variantsData ?? []) {
    const arr = variantsByItem.get(v.item_id) ?? [];
    arr.push(v.id);
    variantsByItem.set(v.item_id, arr);
  }

  const priceRows: Array<Record<string, unknown>> = [];
  for (const item of itemsData ?? []) {
    if (item.has_variants) {
      for (const vid of variantsByItem.get(item.id) ?? []) {
        priceRows.push({
          branch_id: branch.id,
          item_id: item.id,
          variant_id: vid,
          price: baselinePrice.get(`${item.id}::${vid}`) ?? 0,
          is_available: true,
          is_visible: true,
          needs_review: true,
          needs_review_note: "Inherited on branch creation — confirm branch price.",
        });
      }
    } else {
      priceRows.push({
        branch_id: branch.id,
        item_id: item.id,
        variant_id: null,
        price: baselinePrice.get(`${item.id}::NONE`) ?? 0,
        is_available: true,
        is_visible: true,
        needs_review: true,
        needs_review_note: "Inherited on branch creation — confirm branch price.",
      });
    }
  }

  if (priceRows.length > 0) {
    await supabase.from("branch_item_prices").insert(priceRows);
  }

  if ((addonsData ?? []).length > 0) {
    await supabase.from("branch_addon_prices").insert(
      (addonsData ?? []).map((a) => ({
        branch_id: branch.id,
        addon_id: a.id,
        price: a.default_price,
        is_available: true,
      }))
    );
  }

  const globalDeals = (dealsData ?? []).filter((d) => d.is_global);
  if (globalDeals.length > 0) {
    await supabase.from("deal_branches").insert(
      globalDeals.map((d) => ({
        deal_id: d.id,
        branch_id: branch.id,
        price: d.default_price,
        is_available: true,
        is_visible: true,
        needs_review: true,
        needs_review_note: "Inherited global deal — confirm branch price.",
      }))
    );
  }

  return NextResponse.json({ branch }, { status: 201 });
}
