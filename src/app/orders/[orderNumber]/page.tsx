import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig } from "@/lib/supabase/config";
import { OrderTrackerView } from "@/components/storefront/OrderTrackerView";
import type { OrderRecord } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { orderNumber } = await params;
  const { phone } = await searchParams;

  let initialOrder: OrderRecord | null = null;
  let initialError: string | null = null;

  if (phone && hasSupabaseAdminConfig()) {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("get_tracked_order", {
      p_order_number: orderNumber,
      p_phone: phone,
    });
    if (error || !data) {
      initialError = "Enter your phone number to verify and view this order.";
    } else {
      initialOrder = data as OrderRecord;
    }
  }

  return (
    <OrderTrackerView
      initialOrder={initialOrder}
      initialOrderNumber={orderNumber}
      initialPhone={phone ?? ""}
      initialError={initialError}
    />
  );
}
