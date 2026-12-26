import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const status = sp.get("status")?.trim();
  const orderType = sp.get("orderType")?.trim();
  const search = sp.get("search")?.trim();
  const branchParam = sp.get("branchId")?.trim();
  const fromDate = sp.get("from")?.trim();
  const toDate = sp.get("to")?.trim();

  const effectiveBranchId =
    admin.role === "branch_manager" ? admin.branch_id : branchParam || null;

  const supabase = createAdminClient();
  let query = supabase
    .from("orders")
    .select(
      "*, branch:branches(id, slug, name_en, phone), items:order_items(*)"
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (effectiveBranchId) {
    query = query.eq("branch_id", effectiveBranchId);
  }
  if (status && status !== "all") {
    query = query.eq("status", status);
  }
  if (orderType && orderType !== "all") {
    query = query.eq("order_type", orderType);
  }
  if (fromDate) {
    query = query.gte("created_at", `${fromDate}T00:00:00.000Z`);
  }
  if (toDate) {
    query = query.lte("created_at", `${toDate}T23:59:59.999Z`);
  }
  if (search) {
    query = query.or(
      `order_number.ilike.%${search}%,customer_name.ilike.%${search}%,customer_phone.ilike.%${search}%`
    );
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [] });
}
