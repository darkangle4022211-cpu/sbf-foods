"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
  Bike,
  Store,
  Tag,
  Banknote,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { formatPkr, pickLocalized } from "@/lib/i18n/dictionaries";
import type { Branch, CartItem, OrderType } from "@/types/database";

interface CartCheckoutDrawerProps {
  open: boolean;
  branch: Branch;
  cart: CartItem[];
  orderType: OrderType;
  customerCoords: { lat: number | null; lng: number | null };
  onOrderTypeChange: (mode: OrderType) => void;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemoveItem: (cartKey: string) => void;
  onClearCart: () => void;
  onClose: () => void;
}

const GUEST_STORAGE_KEY = "sbf_guest_checkout_v1";

export function CartCheckoutDrawer({
  open,
  branch,
  cart,
  orderType,
  customerCoords,
  onOrderTypeChange,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onClose,
}: CartCheckoutDrawerProps) {
  const router = useRouter();
  const { lang, t } = useLanguage();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    message: string;
  } | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Autofill repeat guest customer info from localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(GUEST_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setCustomerName(parsed.name);
        if (parsed.phone) setCustomerPhone(parsed.phone);
        if (parsed.address) setDeliveryAddress(parsed.address);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const subtotal = cart.reduce((sum, item) => {
    const addonsSum = item.addons.reduce((aSum, a) => aSum + a.price, 0);
    return sum + (item.unitPrice + addonsSum) * item.quantity;
  }, 0);

  // Re-clear discount if branch changes or cart empties
  useEffect(() => {
    if (cart.length === 0) {
      setAppliedPromo(null);
      setPromoError(null);
    }
  }, [cart.length, branch.id]);

  if (!open) return null;

  const discountAmount = appliedPromo ? Math.min(appliedPromo.discountAmount, subtotal) : 0;
  const deliveryFee = orderType === "delivery" ? branch.delivery_fee : 0;
  const taxableBase = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round((taxableBase * Number(branch.tax_rate)) / 100);
  const total = taxableBase + deliveryFee + taxAmount;

  const belowMinimumDelivery =
    orderType === "delivery" && subtotal > 0 && subtotal < branch.minimum_order;

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoError(null);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoInput.trim(),
          branchId: branch.id,
          subtotal,
        }),
      });
      const data = await res.json();
      if (data.valid) {
        setAppliedPromo({
          code: data.code,
          discountAmount: data.discountAmount,
          message: lang === "ur" ? data.messageUr : data.messageEn,
        });
        setPromoError(null);
      } else {
        setAppliedPromo(null);
        setPromoError((lang === "ur" ? data.messageUr : data.messageEn) || "Invalid code");
      }
    } catch {
      setPromoError("Could not validate discount code right now.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (cart.length === 0) return;
    if (belowMinimumDelivery) {
      setSubmitError(`${t.minOrderError} ${formatPkr(branch.minimum_order)}.`);
      return;
    }

    setSubmitting(true);
    try {
      // Save customer details locally for fast repeat orders
      try {
        window.localStorage.setItem(
          GUEST_STORAGE_KEY,
          JSON.stringify({
            name: customerName.trim(),
            phone: customerPhone.trim(),
            address: deliveryAddress.trim(),
          })
        );
      } catch {
        // ignore storage errors
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branchId: branch.id,
          orderType,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          deliveryAddress:
            orderType === "delivery" ? deliveryAddress.trim() : undefined,
          customerLat: customerCoords.lat,
          customerLng: customerCoords.lng,
          notes: notes.trim() || undefined,
          discountCode: appliedPromo?.code,
          paymentMethod: "cod",
          items: cart.map((c) => ({
            kind: c.kind,
            itemId: c.itemId,
            variantId: c.variantId,
            dealId: c.dealId,
            addonIds: c.addons.map((a) => a.id),
            notes: c.notes,
            quantity: c.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || "Failed to place order. Please review details.");
        return;
      }

      onClearCart();
      onClose();
      const qs = new URLSearchParams({ phone: customerPhone.trim() });
      router.push(`/orders/${encodeURIComponent(data.orderNumber)}?${qs.toString()}`);
    } catch {
      setSubmitError("Network error while placing order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col bg-[var(--sbf-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--sbf-border)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[var(--sbf-crimson)]" />
            <h2
              id="cart-drawer-title"
              className="font-display text-2xl font-bold tracking-wide text-[var(--sbf-ink)]"
            >
              {t.cartTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--sbf-border)] text-[var(--sbf-ink-muted)] hover:bg-[var(--sbf-surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--sbf-surface-muted)] text-[var(--sbf-crimson)]">
              <ShoppingBag className="h-8 w-8" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-[var(--sbf-ink)]">
              {t.emptyCartTitle}
            </h3>
            <p className="mt-1 max-w-xs text-sm text-[var(--sbf-ink-muted)]">
              {t.emptyCartBody}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-6 py-3 text-sm font-bold text-white hover:bg-[var(--sbf-crimson-hover)]"
            >
              {t.browseMenu}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              {/* Delivery / Pickup Toggle */}
              <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-md)] bg-[var(--sbf-surface-muted)] p-1.5">
                <button
                  type="button"
                  disabled={!branch.offers_delivery}
                  onClick={() => onOrderTypeChange("delivery")}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] text-sm font-bold transition ${
                    orderType === "delivery"
                      ? "bg-[var(--sbf-crimson)] text-white shadow-sm"
                      : "text-[var(--sbf-ink)] hover:bg-white/60 disabled:opacity-40"
                  }`}
                >
                  <Bike className="h-4 w-4" />
                  <span>{t.orderTypeDelivery}</span>
                </button>
                <button
                  type="button"
                  disabled={!branch.offers_pickup}
                  onClick={() => onOrderTypeChange("pickup")}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] text-sm font-bold transition ${
                    orderType === "pickup"
                      ? "bg-[var(--sbf-crimson)] text-white shadow-sm"
                      : "text-[var(--sbf-ink)] hover:bg-white/60 disabled:opacity-40"
                  }`}
                >
                  <Store className="h-4 w-4" />
                  <span>{t.orderTypePickup}</span>
                </button>
              </div>

              {/* Cart Items */}
              <div className="divide-y divide-[var(--sbf-border)] rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)]/50">
                {cart.map((item) => {
                  const addonsUnit = item.addons.reduce((s, a) => s + a.price, 0);
                  const lineTotal = (item.unitPrice + addonsUnit) * item.quantity;
                  return (
                    <div key={item.cartKey} className="flex items-start justify-between gap-3 p-3.5">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-[var(--sbf-ink)]">
                          {pickLocalized(lang, item.title_en, item.title_ur)}
                        </p>
                        {(item.variant_en || item.variant_ur) && (
                          <p className="text-xs text-[var(--sbf-ink-muted)]">
                            {pickLocalized(lang, item.variant_en, item.variant_ur)}
                          </p>
                        )}
                        {item.addons.length > 0 && (
                          <p className="mt-0.5 text-xs text-[var(--sbf-crimson)]">
                            + {item.addons.map((a) => pickLocalized(lang, a.name_en, a.name_ur)).join(", ")}
                          </p>
                        )}
                        {item.notes && (
                          <p className="mt-0.5 text-xs italic text-[var(--sbf-ink-muted)]">
                            &ldquo;{item.notes}&rdquo;
                          </p>
                        )}
                        <p className="mt-1 text-sm font-bold tabular-nums text-[var(--sbf-ink)]">
                          {formatPkr(lineTotal)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() => onUpdateQty(item.cartKey, -1)}
                            className="flex h-9 w-8 items-center justify-center hover:bg-[var(--sbf-surface-muted)]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-bold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() => onUpdateQty(item.cartKey, 1)}
                            className="flex h-9 w-8 items-center justify-center hover:bg-[var(--sbf-surface-muted)]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => onRemoveItem(item.cartKey)}
                          className="flex h-9 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--sbf-ink-muted)] hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Minimum Order Warning */}
              {belowMinimumDelivery && (
                <div className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {t.minOrderError}{" "}
                    <strong className="tabular-nums">
                      {formatPkr(branch.minimum_order)}
                    </strong>
                    .
                  </span>
                </div>
              )}

              {/* Promo Code */}
              <div>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--sbf-ink-muted)]" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder={t.promoPlaceholder}
                      className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] ps-9 pe-3 text-sm font-medium uppercase text-[var(--sbf-ink)]"
                    />
                  </div>
                  {appliedPromo ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput("");
                      }}
                      className="h-11 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-4 text-sm font-semibold text-[var(--sbf-ink)] hover:bg-[var(--sbf-surface-muted)]"
                    >
                      {t.removePromo}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={promoLoading || !promoInput.trim()}
                      onClick={handleApplyPromo}
                      className="h-11 rounded-[var(--radius-sm)] bg-[var(--sbf-ink)] px-4 text-sm font-bold text-white hover:bg-black disabled:opacity-40"
                    >
                      {promoLoading ? "…" : t.applyPromo}
                    </button>
                  )}
                </div>
                {appliedPromo && (
                  <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                    {appliedPromo.message}
                  </p>
                )}
                {promoError && (
                  <p className="mt-1.5 text-xs font-semibold text-red-700">{promoError}</p>
                )}
              </div>

              {/* Guest Checkout Fields */}
              <div className="space-y-3 rounded-[var(--radius-md)] border border-[var(--sbf-border)] p-4">
                <h3 className="font-display text-xl font-bold text-[var(--sbf-ink)]">
                  {t.checkoutTitle}
                </h3>

                <div>
                  <label
                    htmlFor="checkout-name"
                    className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--sbf-ink-muted)]"
                  >
                    {t.customerName} *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-base text-[var(--sbf-ink)]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--sbf-ink-muted)]"
                  >
                    {t.customerPhone} *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    dir="ltr"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                    className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-base tabular-nums text-[var(--sbf-ink)]"
                  />
                </div>

                {orderType === "delivery" && (
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--sbf-ink-muted)]"
                    >
                      {t.deliveryAddress} *
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={2}
                      required
                      minLength={6}
                      autoComplete="street-address"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 py-2.5 text-base text-[var(--sbf-ink)]"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="mb-1 block text-xs font-bold uppercase tracking-wide text-[var(--sbf-ink-muted)]"
                  >
                    {t.orderNotes}
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="h-11 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 text-sm text-[var(--sbf-ink)]"
                  />
                </div>
              </div>

              {/* Payment Method (COD via PaymentProvider abstraction) */}
              <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] p-3.5">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--sbf-ink-muted)]">
                  {t.paymentMethodLabel}
                </p>
                <div className="mt-2 flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--sbf-gold)] text-[var(--sbf-ink)]">
                    <Banknote className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[var(--sbf-ink)]">
                      {t.paymentCodTitle}
                    </p>
                    <p className="text-xs text-[var(--sbf-ink-muted)]">
                      {t.paymentCodDesc}
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Summary Breakdown */}
              <div className="space-y-2 rounded-[var(--radius-md)] bg-[var(--sbf-surface-muted)] p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[var(--sbf-ink-muted)]">{t.subtotal}</span>
                  <span className="font-semibold tabular-nums">{formatPkr(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>{t.discount}</span>
                    <span className="font-semibold tabular-nums">
                      - {formatPkr(discountAmount)}
                    </span>
                  </div>
                )}
                {orderType === "delivery" && (
                  <div className="flex justify-between">
                    <span className="text-[var(--sbf-ink-muted)]">{t.deliveryFee}</span>
                    <span className="font-semibold tabular-nums">
                      {deliveryFee === 0 ? t.freeDelivery : formatPkr(deliveryFee)}
                    </span>
                  </div>
                )}
                {Number(branch.tax_rate) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[var(--sbf-ink-muted)]">
                      {t.tax} ({branch.tax_rate}%)
                    </span>
                    <span className="font-semibold tabular-nums">{formatPkr(taxAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--sbf-border)] pt-2 text-base font-bold text-[var(--sbf-ink)]">
                  <span>{t.total}</span>
                  <span className="tabular-nums text-[var(--sbf-crimson)]">
                    {formatPkr(total)}
                  </span>
                </div>
              </div>

              {submitError && (
                <div className="flex items-start gap-2 rounded-[var(--radius-sm)] border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}
            </div>

            {/* Footer Confirm Button */}
            <div className="border-t border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-4">
              <button
                type="submit"
                disabled={submitting || belowMinimumDelivery}
                className="flex h-13 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-6 text-base font-bold text-white shadow-md transition hover:bg-[var(--sbf-crimson-hover)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span>{t.placingOrder}</span>
                  </>
                ) : (
                  <>
                    <span>{t.placeOrder}</span>
                    <span className="tabular-nums">· {formatPkr(total)}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
