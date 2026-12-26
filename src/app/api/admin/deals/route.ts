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
  const [{ data: deals }, { data: dealBranches }] = await Promise.all([
    supabase.from("deals").select("*").order("sort_order", { ascending: true }),
    branchId
      ? supabase.from("deal_branches").select("*").eq("branch_id", branchId)
      : supabase.from("deal_branches").select("*"),
  ]);

  return NextResponse.json({
    deals: deals ?? [],
    dealBranches: dealBranches ?? [],
  });
}

const createDealSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  name_en: z.string().trim().min(2).max(120),
  name_ur: z.string().trim().max(120).nullable().optional(),
  description_en: z.string().trim().min(3).max(400),
  description_ur: z.string().trim().max(400).nullable().optional(),
  default_price: z.number().int().min(0),
  is_global: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  branch_ids: z.array(z.string().uuid()).optional(),
});

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = createDealSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid deal" },
      { status: 400 }
    );
  }

  const d = parsed.data;
  // Branch managers may only create branch-specific deals for their own branch
  const isGlobal = admin.role === "super_admin" ? d.is_global : false;
  const targetBranches =
    admin.role === "branch_manager" && admin.branch_id
      ? [admin.branch_id]
      : d.branch_ids ?? [];

  const supabase = createAdminClient();
  const { data: deal, error } = await supabase
    .from("deals")
    .insert({
      slug: d.slug,
      name_en: d.name_en,
      name_ur: d.name_ur ?? null,
      description_en: d.description_en,
      description_ur: d.description_ur ?? null,
      default_price: d.default_price,
      is_global: isGlobal,
      is_featured: d.is_featured,
      sort_order: 50,
      is_active: true,
    })
    .select("*")
    .single();

  if (error || !deal) {
    return NextResponse.json({ error: error?.message || "Failed" }, { status: 400 });
  }

  if (isGlobal) {
    const { data: allBranches } = await supabase.from("branches").select("id");
    if (allBranches && allBranches.length > 0) {
      await supabase.from("deal_branches").insert(
        allBranches.map((b) => ({
          deal_id: deal.id,
          branch_id: b.id,
          price: d.default_price,
          is_available: true,
          is_visible: true,
        }))
      );
    }
  } else if (targetBranches.length > 0) {
    await supabase.from("deal_branches").insert(
      targetBranches.map((bid) => ({
        deal_id: deal.id,
        branch_id: bid,
        price: d.default_price,
        is_available: true,
        is_visible: true,
      }))
    );
  }

  return NextResponse.json({ deal }, { status: 201 });
}

const patchDealSchema = z.object({
  deal_id: z.string().uuid(),
  branch_id: z.string().uuid(),
  price: z.number().int().min(0),
  description_override_en: z.string().trim().max(400).nullable().optional(),
  is_available: z.boolean(),
  is_visible: z.boolean(),
});

export async function PATCH(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = patchDealSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid deal update" }, { status: 400 });
  }

  const p = parsed.data;
  if (admin.role === "branch_manager" && p.branch_id !== admin.branch_id) {
    return NextResponse.json({ error: "Forbidden for this branch" }, { status: 403 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("deal_branches")
    .upsert(
      {
        deal_id: p.deal_id,
        branch_id: p.branch_id,
        price: p.price,
        description_override_en: p.description_override_en ?? null,
        is_available: p.is_available,
        is_visible: p.is_visible,
        needs_review: false,
      },
      { onConflict: "deal_id,branch_id" }
    )
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ dealBranch: data });
}
