import { getBranchMenuPayload } from "@/lib/menu/query";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { StorefrontClient } from "@/components/storefront/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ branch?: string }>;
}) {
  const params = await searchParams;
  const menu = await getBranchMenuPayload(params.branch);

  if (!menu) {
    return (
      <main className="mx-auto max-w-xl p-10 text-center">
        <h1 className="font-display text-3xl font-bold text-[var(--sbf-crimson)]">
          SBF Foods
        </h1>
        <p className="mt-3 text-sm text-[var(--sbf-ink-muted)]">
          No active branches found. Seed the database or activate a branch in the Admin Panel.
        </p>
      </main>
    );
  }

  return (
    <StorefrontClient
      initialMenu={menu}
      initialBranchSlug={params.branch}
      isPreviewMode={!hasSupabaseAdminConfig()}
    />
  );
}
