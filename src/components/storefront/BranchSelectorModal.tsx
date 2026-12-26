"use client";

import { useEffect } from "react";
import { MapPin, Phone, Clock, X, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { formatPkr, pickLocalized } from "@/lib/i18n/dictionaries";
import type { Branch } from "@/types/database";

interface BranchSelectorModalProps {
  open: boolean;
  branches: Branch[];
  currentBranchId: string;
  onSelect: (branch: Branch) => void;
  onClose: () => void;
}

export function BranchSelectorModal({
  open,
  branches,
  currentBranchId,
  onSelect,
  onClose,
}: BranchSelectorModalProps) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="branch-selector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-2xl bg-[var(--sbf-surface)] p-5 shadow-2xl sm:rounded-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--sbf-border)] pb-4">
          <div>
            <h2
              id="branch-selector-title"
              className="font-display text-2xl font-bold tracking-wide text-[var(--sbf-ink)]"
            >
              {t.selectBranchTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--sbf-ink-muted)]">
              {t.selectBranchSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--sbf-border)] text-[var(--sbf-ink-muted)] hover:bg-[var(--sbf-surface-muted)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 max-h-[70vh] overflow-y-auto">
          {branches.map((branch) => {
            const isSelected = branch.id === currentBranchId;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => onSelect(branch)}
                className={`w-full rounded-[var(--radius-md)] border p-4 text-start transition ${
                  isSelected
                    ? "border-[var(--sbf-crimson)] bg-[var(--sbf-crimson-soft)]"
                    : "border-[var(--sbf-border)] bg-[var(--sbf-surface)] hover:border-[var(--sbf-crimson-bright)]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[var(--sbf-ink)]">
                        {pickLocalized(lang, branch.name_en, branch.name_ur)}
                      </span>
                      {branch.lat === null && (
                        <span className="rounded-full bg-[var(--sbf-gold)]/30 px-2 py-0.5 text-xs font-semibold text-[var(--sbf-ink)]">
                          {t.coordsPendingBadge}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 flex items-start gap-1.5 text-sm text-[var(--sbf-ink-muted)]">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sbf-crimson)]" />
                      <span>
                        {pickLocalized(lang, branch.address_en, branch.address_ur)}
                      </span>
                    </p>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--sbf-crimson)]" />
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[var(--sbf-ink-muted)]">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Phone className="h-3.5 w-3.5" />
                    {branch.phone}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    {branch.opening_time.slice(0, 5)} – {branch.closing_time.slice(0, 5)}
                  </span>
                  <span className="tabular-nums">
                    {t.minOrderNotice}: {formatPkr(branch.minimum_order)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
