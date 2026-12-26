import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { orderStatusUpdateSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const raw = await req.json().catch(() => null);
  const parsed = orderStatusUpdateSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: existing, error: fetchErr } = await supabase
    .from("orders")
    .select("id, branch_id, status, accepted_at")
    .eq("id", id)
    .single();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  if (admin.role === "branch_manager" && existing.branch_id !== admin.branch_id) {
    return NextResponse.json({ error: "Forbidden for this branch" }, { status: 403 });
  }

  const { status, rejection_reason } = parsed.data;
  if (status === "rejected" && (!rejection_reason || rejection_reason.trim().length < 2)) {
    return NextResponse.json(
      { error: "Please provide a reason when rejecting an order." },
      { status: 400 }
    );
  }

  const updatePayload: Record<string, unknown> = {
    status,
    rejection_reason: status === "rejected" ? rejection_reason?.trim() ?? null : null,
  };

  if (status === "preparing" && !existing.accepted_at) {
    updatePayload.accepted_at = new Date().toISOString();
  }
  if (status === "completed") {
    updatePayload.completed_at = new Date().toISOString();
  }

  const { data: updated, error: updErr } = await supabase
    .from("orders")
    .update(updatePayload)
    .eq("id", id)
    .select("*, branch:branches(id, slug, name_en, phone), items:order_items(*)")
    .single();

  if (updErr) {
    return NextResponse.json({ error: updErr.message }, { status: 500 });
  }

  return NextResponse.json({ order: updated });
}
