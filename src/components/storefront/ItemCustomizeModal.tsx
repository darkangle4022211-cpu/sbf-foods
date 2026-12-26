"use client";

import { useEffect, useState } from "react";
import { Minus, Plus, X, Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { formatPkr, pickLocalized } from "@/lib/i18n/dictionaries";
import { DishVisual } from "./DishVisual";
import type {
  BranchAddon,
  CartAddon,
  CartItem,
  DealView,
  MenuItemView,
} from "@/types/database";

interface ItemCustomizeModalProps {
  item: MenuItemView | null;
  deal: DealView | null;
  categorySlug?: string;
  addons: BranchAddon[];
  onAdd: (cartItem: CartItem) => void;
  onClose: () => void;
}

export function ItemCustomizeModal({
  item,
  deal,
  categorySlug,
  addons,
  onAdd,
  onClose,
}: ItemCustomizeModalProps) {
  const { lang, t } = useLanguage();
  const isOpen = Boolean(item || deal);

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!isOpen) return;
    if (item?.variants && item.variants.length > 0) {
      const firstAvail = item.variants.find((v) => v.is_available) ?? item.variants[0];
      setSelectedVariantId(firstAvail.id);
    } else {
      setSelectedVariantId("");
    }
    setSelectedAddonIds([]);
    setNotes("");
    setQuantity(1);
  }, [isOpen, item, deal]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeVariant = item?.variants.find((v) => v.id === selectedVariantId);
  const basePrice = deal
    ? deal.price
    : item?.has_variants
      ? activeVariant?.price ?? 0
      : item?.single_price ?? 0;

  const availableAddons = addons.filter((a) => a.is_available);
  const selectedAddons: CartAddon[] = availableAddons
    .filter((a) => selectedAddonIds.includes(a.id))
    .map((a) => ({
      id: a.id,
      name_en: a.name_en,
      name_ur: a.name_ur,
      price: a.price,
    }));

  const addonsSum = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const lineTotal = (basePrice + addonsSum) * quantity;

  const titleEn = deal ? deal.name_en : item!.name_en;
  const titleUr = deal ? deal.name_ur : item!.name_ur;
  const descEn = deal ? deal.description_en : item!.description_en;
  const descUr = deal ? deal.description_ur : item!.description_ur;
  const imageUrl = deal ? deal.image_url : item!.image_url;
  const allowAddons = deal ? true : item!.allow_addons;

  const canAdd = deal
    ? deal.is_available
    : item!.has_variants
      ? Boolean(activeVariant && activeVariant.is_available)
      : item!.is_available;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    if (!canAdd) return;
    const addonSignature = [...selectedAddonIds].sort().join(",");
    const noteTrim = notes.trim();
    const cartKey = deal
      ? `deal:${deal.id}:${addonSignature}:${noteTrim}`
      : `item:${item!.id}:${activeVariant?.id ?? "base"}:${addonSignature}:${noteTrim}`;

    onAdd({
      cartKey,
      kind: deal ? "deal" : "item",
      itemId: item?.id,
      variantId: activeVariant?.id,
      dealId: deal?.id,
      title_en: titleEn,
      title_ur: titleUr,
      variant_en: deal ? descEn : activeVariant?.name_en ?? null,
      variant_ur: deal ? descUr : activeVariant?.name_ur ?? null,
      unitPrice: basePrice,
      addons: selectedAddons,
      notes: noteTrim || undefined,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl bg-[var(--sbf-surface)] shadow-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 border-b border-[var(--sbf-border)] p-4 sm:p-5">
          <DishVisual
            imageUrl={imageUrl}
            alt={pickLocalized(lang, titleEn, titleUr)}
            categorySlug={categorySlug}
            isDeal={Boolean(deal)}
            className="h-20 w-20 shrink-0"
            sizes="96px"
          />
          <div className="min-w-0 flex-1">
            <h2
              id="customize-modal-title"
              className="font-display text-2xl font-bold leading-tight text-[var(--sbf-ink)]"
            >
              {pickLocalized(lang, titleEn, titleUr)}
            </h2>
            {(descEn || descUr) && (
              <p className="mt-1 text-sm text-[var(--sbf-ink-muted)]">
                {pickLocalized(lang, descEn, descUr)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--sbf-border)] text-[var(--sbf-ink-muted)] hover:bg-[var(--sbf-surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {item?.has_variants && item.variants.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sbf-ink-muted)]">
                {t.selectSize}
              </h3>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {item.variants.map((variant) => {
                  const selected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      disabled={!variant.is_available}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex min-h-[48px] items-center justify-between rounded-[var(--radius-sm)] border px-3.5 py-2.5 text-start text-sm font-semibold transition ${
                        !variant.is_available
                          ? "cursor-not-allowed border-[var(--sbf-border)] bg-[var(--sbf-surface-muted)] opacity-55"
                          : selected
                            ? "border-[var(--sbf-crimson)] bg-[var(--sbf-crimson-soft)] text-[var(--sbf-crimson)]"
                            : "border-[var(--sbf-border)] bg-[var(--sbf-surface)] text-[var(--sbf-ink)] hover:border-[var(--sbf-crimson-bright)]"
                      }`}
                    >
                      <span>{pickLocalized(lang, variant.name_en, variant.name_ur)}</span>
                      <span className="tabular-nums font-bold">
                        {variant.is_available ? formatPkr(variant.price) : t.soldOut}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {allowAddons && availableAddons.length > 0 && (
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--sbf-ink-muted)]">
                {t.optionalAddons}
              </h3>
              <div className="mt-2.5 space-y-2">
                {availableAddons.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`flex min-h-[46px] w-full items-center justify-between rounded-[var(--radius-sm)] border px-3.5 py-2 text-sm font-medium transition ${
                        checked
                          ? "border-[var(--sbf-crimson)] bg-[var(--sbf-crimson-soft)] text-[var(--sbf-ink)]"
                          : "border-[var(--sbf-border)] bg-[var(--sbf-surface)] text-[var(--sbf-ink)]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded border ${
                            checked
                              ? "border-[var(--sbf-crimson)] bg-[var(--sbf-crimson)] text-white"
                              : "border-[var(--sbf-border)] bg-white"
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </span>
                        <span>{pickLocalized(lang, addon.name_en, addon.name_ur)}</span>
                      </span>
                      <span className="tabular-nums font-semibold text-[var(--sbf-crimson)]">
                        + {formatPkr(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="item-kitchen-notes"
              className="block text-sm font-bold uppercase tracking-wider text-[var(--sbf-ink-muted)]"
            >
              {t.specialInstructions}
            </label>
            <textarea
              id="item-kitchen-notes"
              rows={2}
              maxLength={250}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.specialInstructionsPlaceholder}
              className="mt-2 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] px-3.5 py-2.5 text-sm text-[var(--sbf-ink)] placeholder:text-[var(--sbf-ink-muted)]/60"
            />
          </div>
        </div>

        <div className="border-t border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex items-center rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-12 w-11 items-center justify-center text-[var(--sbf-ink)] hover:bg-[var(--sbf-surface-muted)]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center text-base font-bold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                className="flex h-12 w-11 items-center justify-center text-[var(--sbf-ink)] hover:bg-[var(--sbf-surface-muted)]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!canAdd}
              onClick={handleConfirm}
              className="flex h-12 flex-1 items-center justify-between rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-5 text-base font-bold text-white shadow-sm transition hover:bg-[var(--sbf-crimson-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{canAdd ? t.addItemToOrder : t.soldOut}</span>
              <span className="tabular-nums">{formatPkr(lineTotal)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
