"use client";

import type { OrderRecord } from "@/types/database";
import { formatPkr } from "@/lib/i18n/dictionaries";

export function PrintableOrderSlip({ order }: { order: OrderRecord | null }) {
  if (!order) return null;

  return (
    <div className="print-only hidden p-4 font-mono text-xs text-black">
      <div className="border-b border-dashed border-black pb-2 text-center">
        <p className="text-base font-bold uppercase">SULTAN BAHOO FOODS</p>
        <p>{order.branch?.name_en || "SBF Foods"}</p>
        {order.branch?.phone && <p>{order.branch.phone}</p>}
      </div>

      <div className="mt-2 space-y-1 border-b border-dashed border-black pb-2">
        <p className="text-sm font-bold">ORDER #{order.order_number}</p>
        <p>Type: {order.order_type.toUpperCase()}</p>
        <p>Time: {new Date(order.created_at).toLocaleString("en-PK")}</p>
        <p>Customer: {order.customer_name}</p>
        <p>Phone: {order.customer_phone}</p>
        {order.delivery_address && <p>Address: {order.delivery_address}</p>}
        {order.notes && <p>Notes: {order.notes}</p>}
      </div>

      <div className="mt-2 space-y-1.5 border-b border-dashed border-black pb-2">
        {order.items?.map((item) => (
          <div key={item.id}>
            <div className="flex justify-between font-bold">
              <span>
                {item.quantity}x {item.title_snapshot_en}
              </span>
              <span>{formatPkr(item.total_price)}</span>
            </div>
            {item.variant_snapshot_en && (
              <p className="pl-3 text-[11px]">{item.variant_snapshot_en}</p>
            )}
            {item.addons_snapshot && item.addons_snapshot.length > 0 && (
              <p className="pl-3 text-[11px]">
                + {item.addons_snapshot.map((a) => a.name_en).join(", ")}
              </p>
            )}
            {item.notes && <p className="pl-3 text-[11px]">Note: {item.notes}</p>}
          </div>
        ))}
      </div>

      <div className="mt-2 space-y-1">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatPkr(order.subtotal)}</span>
        </div>
        {order.discount_amount > 0 && (
          <div className="flex justify-between">
            <span>Discount ({order.discount_code})</span>
            <span>-{formatPkr(order.discount_amount)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Delivery Fee</span>
          <span>{formatPkr(order.delivery_fee)}</span>
        </div>
        {order.tax_amount > 0 && (
          <div className="flex justify-between">
            <span>Tax</span>
            <span>{formatPkr(order.tax_amount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t border-black pt-1 text-sm font-bold">
          <span>TOTAL (COD)</span>
          <span>{formatPkr(order.total)}</span>
        </div>
      </div>
    </div>
  );
}
