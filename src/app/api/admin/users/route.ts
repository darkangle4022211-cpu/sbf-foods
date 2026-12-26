import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("user_roles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ users: data ?? [] });
}

const createUserSchema = z
  .object({
    email: z.string().trim().email(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    full_name: z.string().trim().min(2).max(100),
    role: z.enum(["super_admin", "branch_manager"]),
    branch_id: z.string().uuid().nullable().optional(),
  })
  .refine((u) => u.role === "super_admin" || Boolean(u.branch_id), {
    message: "Branch manager must be assigned to a branch.",
  });

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const raw = await req.json().catch(() => null);
  const parsed = createUserSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid user data" },
      { status: 400 }
    );
  }

  const u = parsed.data;
  const supabase = createAdminClient();

  const { data: createdAuth, error: authErr } = await supabase.auth.admin.createUser({
    email: u.email,
    password: u.password,
    email_confirm: true,
  });

  if (authErr || !createdAuth.user) {
    return NextResponse.json(
      { error: authErr?.message || "Failed to create auth user" },
      { status: 400 }
    );
  }

  const { data: roleRow, error: roleErr } = await supabase
    .from("user_roles")
    .insert({
      user_id: createdAuth.user.id,
      email: u.email,
      full_name: u.full_name,
      role: u.role,
      branch_id: u.role === "branch_manager" ? u.branch_id! : null,
      is_active: true,
    })
    .select("*")
    .single();

  if (roleErr) {
    return NextResponse.json({ error: roleErr.message }, { status: 400 });
  }

  return NextResponse.json({ user: roleRow }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin || admin.role !== "super_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body?.user_id) {
    return NextResponse.json({ error: "Missing user_id" }, { status: 400 });
  }

  const supabase = createAdminClient();
  const updates: Record<string, unknown> = {};
  if (typeof body.is_active === "boolean") updates.is_active = body.is_active;
  if (body.branch_id !== undefined) updates.branch_id = body.branch_id;

  const { data, error } = await supabase
    .from("user_roles")
    .update(updates)
    .eq("user_id", body.user_id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ user: data });
}
