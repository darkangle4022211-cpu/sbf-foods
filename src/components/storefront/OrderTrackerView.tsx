"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  ChefHat,
  Bike,
  Store,
  PackageCheck,
  XCircle,
  Phone,
  MessageCircle,
  Search,
  ArrowLeft,
  Globe,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { hasSupabasePublicConfig } from "@/lib/supabase/config";
import { useLanguage } from "@/lib/i18n/context";
import { formatPkr, pickLocalized } from "@/lib/i18n/dictionaries";
import type { OrderRecord, OrderStatus } from "@/types/database";

interface OrderTrackerViewProps {
  initialOrder?: OrderRecord | null;
  initialOrderNumber?: string;
  initialPhone?: string;
  initialError?: string | null;
}

export function OrderTrackerView({
  initialOrder = null,
  initialOrderNumber = "",
  initialPhone = "",
  initialError = null,
}: OrderTrackerViewProps) {
  const { lang, toggleLang, t } = useLanguage();

  const [order, setOrder] = useState<OrderRecord | null>(initialOrder);
  const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
  const [phone, setPhone] = useState(initialPhone);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  // Save last tracked order locally so refreshing keeps context
  useEffect(() => {
    if (order) {
      try {
        window.localStorage.setItem(
          "sbf_last_tracked_order",
          JSON.stringify({
            orderNumber: order.order_number,
            phone: order.customer_phone,
          })
        );
      } catch {
        // ignore
      }
    }
  }, [order]);

  // Live Supabase Realtime subscription + fallback polling on active orders
  useEffect(() => {
    if (!order) return;
    const isTerminal =
      order.status === "completed" ||
      order.status === "rejected" ||
      order.status === "cancelled";
    if (isTerminal) return;

    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;

    if (hasSupabasePublicConfig()) {
      try {
        const supabase = createClient();
        channel = supabase
          .channel(`order-track-${order.id}`)
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "orders",
              filter: `id=eq.${order.id}`,
            },
            (payload) => {
              const updated = payload.new as Partial<OrderRecord>;
              setOrder((prev) => (prev ? { ...prev, ...updated } : prev));
            }
          )
          .subscribe();
      } catch {
        // Fallback to polling below
      }
    }

    const timer = window.setInterval(async () => {
      try {
        const qs = new URLSearchParams({
          orderNumber: order.order_number,
          phone: order.customer_phone,
        });
        const res = await fetch(`/api/orders/track?${qs.toString()}`);
        if (res.ok) {
          const data = await res.json();
          if (data.order) setOrder(data.order);
        }
      } catch {
        // ignore poll failure
      }
    }, 15000);

    return () => {
      window.clearInterval(timer);
      if (channel && hasSupabasePublicConfig()) {
        try {
          const supabase = createClient();
          void supabase.removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [order?.id, order?.status, order?.order_number, order?.customer_phone]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        orderNumber: orderNumber.trim(),
        phone: phone.trim(),
      });
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data = await res.json();
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(data.error || "Order not found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Network error while tracking order.");
    } finally {
      setLoading(false);
    }
  };

  const getSteps = (type: "delivery" | "pickup") => [
    { key: "received" as OrderStatus, label: t.statusReceived, Icon: CheckCircle2 },
    { key: "preparing" as OrderStatus, label: t.statusPreparing, Icon: ChefHat },
    {
      key: (type === "delivery" ? "out_for_delivery" : "ready_for_pickup") as OrderStatus,
      label: type === "delivery" ? t.statusOutForDelivery : t.statusReadyForPickup,
      Icon: type === "delivery" ? Bike : Store,
    },
    { key: "completed" as OrderStatus, label: t.statusCompleted, Icon: PackageCheck },
  ];

  const getStepIndex = (status: OrderStatus, type: "delivery" | "pickup") => {
    const steps = getSteps(type);
    return steps.findIndex((s) => s.key === status);
  };

  return (
    <div className="min-h-screen bg-[var(--sbf-bg)]">
      {/* Header */}
      <header className="border-b border-[var(--sbf-border)] bg-[var(--sbf-surface)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--sbf-ink)] hover:text-[var(--sbf-crimson)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <Image
              src="/brand/sbf-logo.svg"
              alt="SBF Foods"
              width={32}
              height={32}
              className="h-8 w-8 rounded-full"
            />
            <span>{t.orderAgain}</span>
          </Link>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-xs font-bold text-[var(--sbf-ink)]"
          >
            <Globe className="h-4 w-4 text-[var(--sbf-crimson)]" />
            <span>{lang === "en" ? "اردو" : "English"}</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        {/* Lookup Form */}
        <section className="rounded-[var(--radius-lg)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-5 shadow-xs sm:p-6">
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide text-[var(--sbf-crimson)]">
            {t.trackOrderTitle}
          </h1>
          <p className="mt-1 text-sm text-[var(--sbf-ink-muted)]">
            {t.trackOrderSubtitle}
          </p>

          <form
            onSubmit={handleLookup}
            className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <div>
              <label
                htmlFor="track-order-number"
                className="mb-1 block text-xs font-bold uppercase text-[var(--sbf-ink-muted)]"
              >
                {t.orderNumberLabel}
              </label>
              <input
                id="track-order-number"
                type="text"
                required
                dir="ltr"
                placeholder="SBF-261130-A1B2"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
                className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-sm font-semibold uppercase tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="track-phone"
                className="mb-1 block text-xs font-bold uppercase text-[var(--sbf-ink-muted)]"
              >
                {t.phoneNumberLabel}
              </label>
              <input
                id="track-phone"
                type="tel"
                required
                dir="ltr"
                placeholder="03XX-XXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-sm tabular-nums"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-5 text-sm font-bold text-white hover:bg-[var(--sbf-crimson-hover)] disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                <span>{t.findOrder}</span>
              </button>
            </div>
          </form>

          {error && (
            <p className="mt-3 rounded-[var(--radius-sm)] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
              {error}
            </p>
          )}
        </section>

        {/* Live Order Card */}
        {order && (
          <section className="space-y-6 rounded-[var(--radius-lg)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--sbf-border)] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--sbf-gold)] px-3 py-0.5 text-xs font-extrabold uppercase text-[var(--sbf-ink)]">
                  {order.order_type === "delivery"
                    ? t.orderTypeDelivery
                    : t.orderTypePickup}
                </span>
                <h2 className="font-display mt-2 text-3xl font-extrabold tracking-wide text-[var(--sbf-ink)] tabular-nums">
                  #{order.order_number}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--sbf-ink-muted)]">
                  {order.status === "received"
                    ? t.orderConfirmedSubtitle
                    : pickLocalized(
                        lang,
                        order.branch?.name_en,
                        order.branch?.name_ur
                      )}
                </p>
              </div>

              {order.branch?.phone && (
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`tel:${order.branch.phone}`}
                    className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3.5 text-xs font-bold text-[var(--sbf-ink)] hover:border-[var(--sbf-crimson)]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[var(--sbf-crimson)]" />
                    <span>{t.callBranch}</span>
                  </a>
                  {order.branch.whatsapp_phone && (
                    <a
                      href={`https://wa.me/${order.branch.whatsapp_phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-whatsapp)] px-3.5 text-xs font-bold text-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{t.whatsappBranch}</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Status Timeline */}
            {order.status === "rejected" || order.status === "cancelled" ? (
              <div className="flex items-start gap-3 rounded-[var(--radius-md)] border border-red-300 bg-red-50 p-4 text-red-900">
                <XCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-700" />
                <div>
                  <p className="font-bold">
                    {order.status === "rejected" ? t.statusRejected : t.statusCancelled}
                  </p>
                  {order.rejection_reason && (
                    <p className="mt-1 text-sm">{order.rejection_reason}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {getSteps(order.order_type).map((step, idx) => {
                  const activeIdx = getStepIndex(order.status, order.order_type);
                  const isDone = activeIdx >= idx;
                  const isCurrent = activeIdx === idx;
                  const Icon = step.Icon;
                  return (
                    <div
                      key={step.key}
                      className={`flex flex-col items-center rounded-[var(--radius-md)] border p-3.5 text-center transition ${
                        isCurrent
                          ? "border-[var(--sbf-crimson)] bg-[var(--sbf-crimson-soft)] ring-2 ring-[var(--sbf-crimson)]/20"
                          : isDone
                            ? "border-emerald-300 bg-emerald-50/70"
                            : "border-[var(--sbf-border)] bg-[var(--sbf-bg)] opacity-60"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          isCurrent
                            ? "bg-[var(--sbf-crimson)] text-white"
                            : isDone
                              ? "bg-emerald-600 text-white"
                              : "bg-[var(--sbf-surface-muted)] text-[var(--sbf-ink-muted)]"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="mt-2 text-xs font-bold text-[var(--sbf-ink)] sm:text-sm">
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Order Items & Breakdown */}
            <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] p-4">
              {order.items?.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 border-b border-[var(--sbf-border)] pb-2.5 last:border-none last:pb-0"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--sbf-ink)]">
                      {item.quantity}x{" "}
                      {pickLocalized(lang, item.title_snapshot_en, item.title_snapshot_ur)}
                    </p>
                    {item.variant_snapshot_en && (
                      <p className="text-xs text-[var(--sbf-ink-muted)]">
                        {pickLocalized(
                          lang,
                          item.variant_snapshot_en,
                          item.variant_snapshot_ur
                        )}
                      </p>
                    )}
                    {item.addons_snapshot && item.addons_snapshot.length > 0 && (
                      <p className="text-xs text-[var(--sbf-crimson)]">
                        + {item.addons_snapshot.map((a) => a.name_en).join(", ")}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-xs italic text-[var(--sbf-ink-muted)]">
                        &ldquo;{item.notes}&rdquo;
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {formatPkr(item.total_price)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1.5 rounded-[var(--radius-md)] bg-[var(--sbf-surface-muted)] p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--sbf-ink-muted)]">{t.subtotal}</span>
                <span className="font-semibold tabular-nums">
                  {formatPkr(order.subtotal)}
                </span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    {t.discount} ({order.discount_code})
                  </span>
                  <span className="font-semibold tabular-nums">
                    - {formatPkr(order.discount_amount)}
                  </span>
                </div>
              )}
              {order.order_type === "delivery" && (
                <div className="flex justify-between">
                  <span className="text-[var(--sbf-ink-muted)]">{t.deliveryFee}</span>
                  <span className="font-semibold tabular-nums">
                    {order.delivery_fee === 0
                      ? t.freeDelivery
                      : formatPkr(order.delivery_fee)}
                  </span>
                </div>
              )}
              {order.tax_amount > 0 && (
                <div className="flex justify-between">
                  <span className="text-[var(--sbf-ink-muted)]">{t.tax}</span>
                  <span className="font-semibold tabular-nums">
                    {formatPkr(order.tax_amount)}
                  </span>
                </div>
              )}
              <div className="flex justify-between border-t border-[var(--sbf-border)] pt-2 text-base font-bold">
                <span>{t.total} (COD)</span>
                <span className="tabular-nums text-[var(--sbf-crimson)]">
                  {formatPkr(order.total)}
                </span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
