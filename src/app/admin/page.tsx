import { redirect } from "next/navigation";
import { createAdminClient, getAuthenticatedAdmin } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type { Branch } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Console",
};

export default async function AdminPage() {
  if (!hasSupabaseAdminConfig()) {
    return (
      <main className="mx-auto max-w-lg p-10 text-center">
        <h1 className="font-display text-3xl font-bold text-[var(--sbf-crimson)]">
          SBF Staff Console
        </h1>
        <p className="mt-3 text-sm text-[var(--sbf-ink-muted)]">
          Configure <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
          <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code>, run
          the SQL migrations &amp; seed script, then sign in at{" "}
          <code>/admin/login</code>.
        </p>
      </main>
    );
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = createAdminClient();
  let query = supabase
    .from("branches")
    .select("*")
    .order("created_at", { ascending: true });

  if (admin.role === "branch_manager" && admin.branch_id) {
    query = query.eq("id", admin.branch_id);
  }

  const { data: branches } = await query;

  return (
    <AdminDashboardClient
      admin={admin}
      initialBranches={(branches ?? []) as Branch[]}
    />
  );
}
