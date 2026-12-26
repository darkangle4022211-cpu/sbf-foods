import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { branchUpsertSchema } from "@/lib/validation/schemas";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const raw = await req.json().catch(() => null);
  const parsed = branchUpsertSchema.partial().safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid branch update" },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("branches")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ branch: data });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const supabase = createAdminClient();
  const { error } = await supabase.from("branches").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      {
        error:
          "Could not delete branch (it may have existing orders). Disable it instead.",
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ ok: true });
}
