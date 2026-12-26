"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  BellRing,
  Volume2,
  VolumeX,
  Check,
  X,
  Printer,
  RefreshCw,
  Search,
  Bike,
  Store,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import { formatPkr } from "@/lib/i18n/dictionaries";
import { PrintableOrderSlip } from "./PrintableOrderSlip";
import type { Branch, OrderRecord, OrderStatus, UserRoleRecord } from "@/types/database";

interface OrdersBoardProps {
  admin: UserRoleRecord;
  branches: Branch[];
  onPendingCountChange?: (count: number) => void;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  received: "bg-red-100 text-red-900 border-red-300",
  preparing: "bg-amber-100 text-amber-900 border-amber-300",
  out_for_delivery: "bg-sky-100 text-sky-900 border-sky-300",
  ready_for_pickup: "bg-indigo-100 text-indigo-900 border-indigo-300",
  completed: "bg-emerald-100 text-emerald-900 border-emerald-300",
  rejected: "bg-stone-200 text-stone-800 border-stone-300",
  cancelled: "bg-stone-200 text-stone-700 border-stone-300",
};

/**
 * Synthesizes a loud dual-tone kitchen bell chime using Web Audio API.
 */
function playKitchenChime(ctx: AudioContext) {
  const now = ctx.currentTime;
  const tones = [
    { freq: 880, start: 0, dur: 0.16 },
    { freq: 1174.66, start: 0.17, dur: 0.22 },
    { freq: 880, start: 0.42, dur: 0.16 },
    { freq: 1318.5, start: 0.59, dur: 0.28 },
  ];

  for (const t of tones) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(t.freq, now + t.start);
    gain.gain.setValueAtTime(0.001, now + t.start);
    gain.gain.exponentialRampToValueAtTime(0.45, now + t.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + t.start + t.dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + t.start);
    osc.stop(now + t.start + t.dur + 0.02);
  }
}

export function OrdersBoard({
  admin,
  branches,
  onPendingCountChange,
}: OrdersBoardProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [branchFilter, setBranchFilter] = useState<string>(
    admin.role === "branch_manager" && admin.branch_id ? admin.branch_id : "all"
  );
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [rejectTarget, setRejectTarget] = useState<OrderRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [printOrder, setPrintOrder] = useState<OrderRecord | null>(null);

  const fetchOrders = useCallback(async () => {
    const qs = new URLSearchParams();
    if (statusFilter !== "all") qs.set("status", statusFilter);
    if (typeFilter !== "all") qs.set("orderType", typeFilter);
    if (branchFilter !== "all") qs.set("branchId", branchFilter);
    if (search.trim()) qs.set("search", search.trim());
    if (fromDate) qs.set("from", fromDate);
    if (toDate) qs.set("to", toDate);

    try {
      const res = await fetch(`/api/admin/orders?${qs.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, branchFilter, search, fromDate, toDate]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  // Supabase Realtime subscription + fallback poll
  useEffect(() => {
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    if (hasSupabasePublicConfig()) {
      try {
        const supabase = createClient();
        channel = supabase
          .channel("admin-orders-live")
          .on(
            "postgres_changes",
            { event: "*", schema: "public", table: "orders" },
            (payload) => {
              const row = payload.new as { branch_id?: string } | undefined;
              if (
                admin.role === "branch_manager" &&
                row?.branch_id &&
                row.branch_id !== admin.branch_id
              ) {
                return;
              }
              void fetchOrders();
            }
          )
          .subscribe();
      } catch {
        // ignore
      }
    }

    const poll = window.setInterval(() => {
      void fetchOrders();
    }, 15000);

    return () => {
      window.clearInterval(poll);
      if (channel && hasSupabasePublicConfig()) {
        try {
          const supabase = createClient();
          void supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [admin.role, admin.branch_id, fetchOrders]);

  const pendingOrders = orders.filter((o) => o.status === "received");
  const pendingCount = pendingOrders.length;

  useEffect(() => {
    onPendingCountChange?.(pendingCount);
  }, [pendingCount, onPendingCountChange]);

  const unlockAudio = () => {
    if (!audioCtxRef.current && typeof window !== "undefined") {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      void audioCtxRef.current.resume();
    }
    setAudioUnlocked(true);
    if (audioCtxRef.current) {
      playKitchenChime(audioCtxRef.current);
    }
  };

  // Loud repeating sound alert until all "received" orders are accepted or rejected
  useEffect(() => {
    if (!soundEnabled || pendingCount === 0) return;

    const ring = () => {
      try {
        if (!audioCtxRef.current && typeof window !== "undefined") {
          const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
          if (Ctx) audioCtxRef.current = new Ctx();
        }
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        if (ctx.state === "suspended") {
          void ctx.resume().catch(() => {});
        }
        if (ctx.state === "running") {
          setAudioUnlocked(true);
          playKitchenChime(ctx);
        }
      } catch {
        // Browser autoplay blocked until first interaction
      }
    };

    ring();
    const timer = window.setInterval(ring, 2400);
    return () => window.clearInterval(timer);
  }, [soundEnabled, pendingCount]);

  const handleStatusChange = async (
    orderId: string,
    status: OrderStatus,
    rejection_reason?: string
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejection_reason }),
      });
      if (res.ok) {
        const data = await res.json();
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePrint = (order: OrderRecord) => {
    setPrintOrder(order);
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  return (
    <div className="space-y-5">
      {/* Alert & Sound Control Bar */}
      <div
        className={`no-print flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border p-4 ${
          pendingCount > 0
            ? "animate-pulse border-red-400 bg-red-50 text-red-950"
            : "border-[var(--sbf-border)] bg-[var(--sbf-surface)]"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-full ${
              pendingCount > 0
                ? "bg-[var(--sbf-crimson)] text-white"
                : "bg-[var(--sbf-surface-muted)] text-[var(--sbf-ink-muted)]"
            }`}
          >
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold">
              {pendingCount > 0
                ? `${pendingCount} New Order${pendingCount > 1 ? "s" : ""} Waiting for Acceptance`
                : "Kitchen Queue Clear"}
            </p>
            <p className="text-xs text-[var(--sbf-ink-muted)]">
              Live updates active via Supabase Realtime · Loud chime repeats until accepted
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!audioUnlocked && (
            <button
              type="button"
              onClick={unlockAudio}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-gold)] px-3.5 text-xs font-extrabold text-[var(--sbf-ink)] shadow-xs"
            >
              <Volume2 className="h-4 w-4" />
              <span>Test / Enable Tablet Sound</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className={`inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border px-3.5 text-xs font-bold ${
              soundEnabled
                ? "border-[var(--sbf-border)] bg-white text-[var(--sbf-ink)]"
                : "border-red-300 bg-red-100 text-red-900"
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-emerald-700" />
                <span>Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4" />
                <span>Muted</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => void fetchOrders()}
            className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3.5 text-xs font-bold text-[var(--sbf-ink)] hover:bg-[var(--sbf-surface-muted)]"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print grid grid-cols-1 gap-2.5 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sbf-ink-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Order #, customer name, phone…"
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] pl-9 pr-3 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs font-semibold"
        >
          <option value="all">All Statuses</option>
          <option value="received">Received (Pending)</option>
          <option value="preparing">Preparing</option>
          <option value="out_for_delivery">Out for Delivery</option>
          <option value="ready_for_pickup">Ready for Pickup</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs font-semibold"
        >
          <option value="all">Delivery &amp; Pickup</option>
          <option value="delivery">Delivery Only</option>
          <option value="pickup">Pickup Only</option>
        </select>

        {admin.role === "super_admin" ? (
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs font-semibold"
          >
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name_en}
              </option>
            ))}
          </select>
        ) : (
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs"
          />
        )}

        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3 text-xs"
        />
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)]"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="no-print rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-10 text-center text-sm text-[var(--sbf-ink-muted)]">
          No orders match your current filters.
        </div>
      ) : (
        <div className="no-print grid grid-cols-1 gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <article
              key={order.id}
              className={`flex flex-col justify-between rounded-[var(--radius-md)] border bg-[var(--sbf-surface)] p-4 shadow-xs ${
                order.status === "received"
                  ? "border-red-400 ring-2 ring-red-200"
                  : "border-[var(--sbf-border)]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--sbf-border)] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--sbf-ink)]">
                        #{order.order_number}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--sbf-ink-muted)]">
                      {order.branch?.name_en} ·{" "}
                      {new Date(order.created_at).toLocaleString("en-PK")}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-extrabold tabular-nums text-[var(--sbf-crimson)]">
                      {formatPkr(order.total)}
                    </p>
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--sbf-ink-muted)]">
                      {order.order_type === "delivery" ? (
                        <Bike className="h-3.5 w-3.5" />
                      ) : (
                        <Store className="h-3.5 w-3.5" />
                      )}
                      {order.order_type.toUpperCase()}
                    </p>
                  </div>
                </div>

                <div className="mt-3 text-xs space-y-1">
                  <p>
                    <strong>Customer:</strong> {order.customer_name} (
                    <span className="tabular-nums">{order.customer_phone}</span>)
                  </p>
                  {order.delivery_address && (
                    <p>
                      <strong>Address:</strong> {order.delivery_address}
                    </p>
                  )}
                  {order.notes && (
                    <p className="italic text-[var(--sbf-crimson)]">
                      <strong>Note:</strong> {order.notes}
                    </p>
                  )}
                  {order.rejection_reason && (
                    <p className="font-semibold text-red-700">
                      Rejected: {order.rejection_reason}
                    </p>
                  )}
                </div>

                <ul className="mt-3 space-y-1 rounded-[var(--radius-sm)] bg-[var(--sbf-bg)] p-3 text-xs">
                  {order.items?.map((it) => (
                    <li key={it.id} className="flex justify-between gap-2">
                      <span>
                        <strong>{it.quantity}x</strong> {it.title_snapshot_en}
                        {it.variant_snapshot_en && ` (${it.variant_snapshot_en})`}
                        {it.addons_snapshot?.length > 0 &&
                          ` + ${it.addons_snapshot.map((a) => a.name_en).join(", ")}`}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {formatPkr(it.total_price)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sbf-border)] pt-3">
                <button
                  type="button"
                  onClick={() => handlePrint(order)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs font-bold text-[var(--sbf-ink)] hover:bg-[var(--sbf-surface-muted)]"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Slip</span>
                </button>

                <div className="flex flex-wrap gap-2">
                  {order.status === "received" && (
                    <>
                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() => {
                          setRejectTarget(order);
                          setRejectReason("");
                        }}
                        className="inline-flex h-10 items-center gap-1 rounded-[var(--radius-sm)] border border-red-300 bg-red-50 px-3.5 text-xs font-bold text-red-800 hover:bg-red-100"
                      >
                        <X className="h-4 w-4" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        disabled={updatingId === order.id}
                        onClick={() => void handleStatusChange(order.id, "preparing")}
                        className="inline-flex h-10 items-center gap-1 rounded-[var(--radius-sm)] bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                      >
                        <Check className="h-4 w-4" />
                        <span>Accept &amp; Prepare</span>
                      </button>
                    </>
                  )}

                  {order.status === "preparing" && (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() =>
                        void handleStatusChange(
                          order.id,
                          order.order_type === "delivery"
                            ? "out_for_delivery"
                            : "ready_for_pickup"
                        )
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white hover:bg-[var(--sbf-crimson-hover)]"
                    >
                      <span>
                        {order.order_type === "delivery"
                          ? "Mark Out for Delivery"
                          : "Mark Ready for Pickup"}
                      </span>
                    </button>
                  )}

                  {(order.status === "out_for_delivery" ||
                    order.status === "ready_for_pickup") && (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() => void handleStatusChange(order.id, "completed")}
                      className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-emerald-700 px-4 text-xs font-bold text-white hover:bg-emerald-800"
                    >
                      <Check className="h-4 w-4" />
                      <span>Mark Completed</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-[var(--radius-lg)] bg-white p-5 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-[var(--sbf-ink)]">
              Reject Order #{rejectTarget.order_number}
            </h3>
            <p className="mt-1 text-xs text-[var(--sbf-ink-muted)]">
              This reason will be visible on the customer&apos;s tracking screen.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Item out of stock / Outside delivery coverage"
              className="mt-3 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] p-3 text-sm"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-4 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={rejectReason.trim().length < 2}
                onClick={async () => {
                  const target = rejectTarget;
                  setRejectTarget(null);
                  await handleStatusChange(target.id, "rejected", rejectReason);
                }}
                className="h-10 rounded-[var(--radius-sm)] bg-red-700 px-4 text-xs font-bold text-white disabled:opacity-40"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      <PrintableOrderSlip order={printOrder} />
    </div>
  );
}
