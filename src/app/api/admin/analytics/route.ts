import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const branchParam = sp.get("branchId")?.trim();
  const fromDate = sp.get("from")?.trim();
  const toDate = sp.get("to")?.trim();

  const effectiveBranchId =
    admin.role === "branch_manager" ? admin.branch_id : branchParam || null;

  const supabase = createAdminClient();
  let ordersQuery = supabase
    .from("orders")
    .select("id, branch_id, status, order_type, total, created_at, items:order_items(title_snapshot_en, quantity, total_price)");

  if (effectiveBranchId) {
    ordersQuery = ordersQuery.eq("branch_id", effectiveBranchId);
  }
  if (fromDate) {
    ordersQuery = ordersQuery.gte("created_at", `${fromDate}T00:00:00.000Z`);
  }
  if (toDate) {
    ordersQuery = ordersQuery.lte("created_at", `${toDate}T23:59:59.999Z`);
  }

  const { data: orders, error } = await ordersQuery;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const validOrders = (orders ?? []).filter(
    (o) => o.status !== "rejected" && o.status !== "cancelled"
  );

  const totalOrders = validOrders.length;
  const totalRevenue = validOrders.reduce((s, o) => s + (o.total || 0), 0);
  const averageOrderValue =
    totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const itemTotals = new Map<
    string,
    { title: string; quantity: number; revenue: number }
  >();

  for (const o of validOrders) {
    for (const it of (o.items ?? []) as Array<{
      title_snapshot_en: string;
      quantity: number;
      total_price: number;
    }>) {
      const existing = itemTotals.get(it.title_snapshot_en) ?? {
        title: it.title_snapshot_en,
        quantity: 0,
        revenue: 0,
      };
      existing.quantity += it.quantity;
      existing.revenue += it.total_price;
      itemTotals.set(it.title_snapshot_en, existing);
    }
  }

  const topItems = Array.from(itemTotals.values())
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  return NextResponse.json({
    totalOrders,
    allOrdersIncludingCancelled: (orders ?? []).length,
    totalRevenue,
    averageOrderValue,
    deliveryCount: validOrders.filter((o) => o.order_type === "delivery").length,
    pickupCount: validOrders.filter((o) => o.order_type === "pickup").length,
    topItems,
  });
}
