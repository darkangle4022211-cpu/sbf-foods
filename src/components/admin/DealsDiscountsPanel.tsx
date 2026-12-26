"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";
import type { Branch, DiscountCodeRecord, UserRoleRecord } from "@/types/database";

interface DealRow {
  id: string;
  slug: string;
  name_en: string;
  description_en: string;
  default_price: number;
  is_global: boolean;
  needs_review: boolean;
  needs_review_note: string | null;
}

interface DealBranchRow {
  deal_id: string;
  branch_id: string;
  price: number;
  description_override_en: string | null;
  is_available: boolean;
  is_visible: boolean;
}

export function DealsDiscountsPanel({
  admin,
  branches,
}: {
  admin: UserRoleRecord;
  branches: Branch[];
}) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    admin.role === "branch_manager" && admin.branch_id
      ? admin.branch_id
      : branches[0]?.id ?? ""
  );

  const [deals, setDeals] = useState<DealRow[]>([]);
  const [dealBranches, setDealBranches] = useState<DealBranchRow[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCodeRecord[]>([]);

  const [newDeal, setNewDeal] = useState({
    name_en: "",
    description_en: "",
    default_price: 999,
    is_global: admin.role === "super_admin",
  });

  const [newCode, setNewCode] = useState({
    code: "",
    type: "percentage" as "percentage" | "fixed",
    value: 10,
    min_order: 500,
    max_discount: "",
    usage_limit: "",
    expires_at: "",
    branch_id: "",
  });

  const loadAll = useCallback(async () => {
    const [dRes, discRes] = await Promise.all([
      fetch(`/api/admin/deals?branchId=${encodeURIComponent(selectedBranchId)}`),
      fetch("/api/admin/discounts"),
    ]);
    if (dRes.ok) {
      const dd = await dRes.json();
      setDeals(dd.deals || []);
      setDealBranches(dd.dealBranches || []);
    }
    if (discRes.ok) {
      const dc = await discRes.json();
      setDiscounts(dc.discounts || []);
    }
  }, [selectedBranchId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newDeal,
        slug: newDeal.name_en.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        branch_ids: newDeal.is_global ? undefined : [selectedBranchId],
      }),
    });
    if (res.ok) {
      setNewDeal({
        name_en: "",
        description_en: "",
        default_price: 999,
        is_global: admin.role === "super_admin",
      });
      await loadAll();
    } else {
      const d = await res.json();
      alert(d.error || "Failed to create deal");
    }
  };

  const handleSaveDealBranch = async (
    dealId: string,
    payload: {
      price: number;
      description_override_en: string;
      is_available: boolean;
      is_visible: boolean;
    }
  ) => {
    await fetch("/api/admin/deals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deal_id: dealId,
        branch_id: selectedBranchId,
        price: payload.price,
        description_override_en: payload.description_override_en.trim() || null,
        is_available: payload.is_available,
        is_visible: payload.is_visible,
      }),
    });
    await loadAll();
  };

  const handleCreateDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCode.code.trim().toUpperCase(),
        type: newCode.type,
        value: Number(newCode.value),
        min_order: Number(newCode.min_order),
        max_discount: newCode.max_discount ? Number(newCode.max_discount) : null,
        usage_limit: newCode.usage_limit ? Number(newCode.usage_limit) : null,
        expires_at: newCode.expires_at
          ? new Date(newCode.expires_at).toISOString()
          : null,
        branch_id: newCode.branch_id || null,
        is_active: true,
      }),
    });
    if (res.ok) {
      setNewCode({
        code: "",
        type: "percentage",
        value: 10,
        min_order: 500,
        max_discount: "",
        usage_limit: "",
        expires_at: "",
        branch_id: "",
      });
      await loadAll();
    } else {
      const d = await res.json();
      alert(d.error || "Failed to create code");
    }
  };

  const dbMap = new Map(dealBranches.map((db) => [db.deal_id, db]));

  return (
    <div className="space-y-8">
      {/* DEALS SECTION */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold uppercase text-[var(--sbf-ink)]">
              Deals &amp; Branch Overrides
            </h2>
            <p className="text-xs text-[var(--sbf-ink-muted)]">
              Customize deal price, contents, or availability per branch.
            </p>
          </div>
          {admin.role === "super_admin" && (
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs font-bold"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name_en}
                </option>
              ))}
            </select>
          )}
        </div>

        <form
          onSubmit={handleCreateDeal}
          className="grid grid-cols-1 gap-2.5 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4 sm:grid-cols-5"
        >
          <input
            required
            placeholder="Deal title (e.g. Deal 19)"
            value={newDeal.name_en}
            onChange={(e) => setNewDeal({ ...newDeal, name_en: e.target.value })}
            className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
          />
          <input
            required
            placeholder="Items included…"
            value={newDeal.description_en}
            onChange={(e) =>
              setNewDeal({ ...newDeal, description_en: e.target.value })
            }
            className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs sm:col-span-2"
          />
          <input
            type="number"
            min="0"
            required
            value={newDeal.default_price}
            onChange={(e) =>
              setNewDeal({ ...newDeal, default_price: Number(e.target.value) })
            }
            className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-3 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Add Deal</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {deals.map((d) => {
            const ov = dbMap.get(d.id);
            return (
              <DealRowEditor
                key={`${d.id}-${selectedBranchId}`}
                deal={d}
                override={ov}
                onSave={(payload) => handleSaveDealBranch(d.id, payload)}
              />
            );
          })}
        </div>
      </section>

      {/* DISCOUNT CODES SECTION */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold uppercase text-[var(--sbf-ink)]">
          Discount Codes
        </h2>

        {admin.role === "super_admin" && (
          <form
            onSubmit={handleCreateDiscount}
            className="grid grid-cols-1 gap-2.5 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-4 sm:grid-cols-4"
          >
            <input
              required
              placeholder="CODE (e.g. LAHORE15)"
              value={newCode.code}
              onChange={(e) =>
                setNewCode({ ...newCode, code: e.target.value.toUpperCase() })
              }
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs font-bold uppercase"
            />
            <select
              value={newCode.type}
              onChange={(e) =>
                setNewCode({
                  ...newCode,
                  type: e.target.value as "percentage" | "fixed",
                })
              }
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed PKR</option>
            </select>
            <input
              type="number"
              min="1"
              required
              placeholder="Value"
              value={newCode.value}
              onChange={(e) => setNewCode({ ...newCode, value: Number(e.target.value) })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <input
              type="number"
              min="0"
              placeholder="Min Order PKR"
              value={newCode.min_order}
              onChange={(e) =>
                setNewCode({ ...newCode, min_order: Number(e.target.value) })
              }
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <input
              type="number"
              min="1"
              placeholder="Usage Limit (optional)"
              value={newCode.usage_limit}
              onChange={(e) => setNewCode({ ...newCode, usage_limit: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <input
              type="datetime-local"
              value={newCode.expires_at}
              onChange={(e) => setNewCode({ ...newCode, expires_at: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            />
            <select
              value={newCode.branch_id}
              onChange={(e) => setNewCode({ ...newCode, branch_id: e.target.value })}
              className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-xs"
            >
              <option value="">All Branches</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name_en}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center gap-1 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>Create Code</span>
            </button>
          </form>
        )}

        <div className="space-y-2">
          {discounts.map((dc) => (
            <div
              key={dc.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-3.5 text-xs"
            >
              <div>
                <span className="rounded bg-[var(--sbf-gold)] px-2 py-0.5 font-extrabold text-[var(--sbf-ink)]">
                  {dc.code}
                </span>
                <span className="ml-2 font-semibold">
                  {dc.type === "percentage" ? `${dc.value}% off` : `Rs. ${dc.value} off`}
                </span>
                <span className="ml-2 text-[var(--sbf-ink-muted)]">
                  Min: Rs. {dc.min_order} · Used: {dc.used_count}
                  {dc.usage_limit ? `/${dc.usage_limit}` : ""}
                </span>
              </div>

              {admin.role === "super_admin" && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch("/api/admin/discounts", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ id: dc.id, is_active: !dc.is_active }),
                      });
                      await loadAll();
                    }}
                    className={`rounded px-2.5 py-1 font-bold ${
                      dc.is_active
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {dc.is_active ? "Active" : "Paused"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/discounts?id=${dc.id}`, {
                        method: "DELETE",
                      });
                      await loadAll();
                    }}
                    className="rounded p-1.5 text-red-700 hover:bg-red-50"
                    aria-label="Delete code"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function DealRowEditor({
  deal,
  override,
  onSave,
}: {
  deal: DealRow;
  override?: DealBranchRow;
  onSave: (payload: {
    price: number;
    description_override_en: string;
    is_available: boolean;
    is_visible: boolean;
  }) => Promise<void>;
}) {
  const [price, setPrice] = useState(override?.price ?? deal.default_price);
  const [desc, setDesc] = useState(override?.description_override_en ?? "");
  const [available, setAvailable] = useState(override?.is_available ?? true);
  const [visible, setVisible] = useState(
    override ? override.is_visible : deal.is_global
  );
  const [saved, setSaved] = useState(false);

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-white p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-bold text-[var(--sbf-ink)]">{deal.name_en}</span>
          <span className="ml-2 text-[var(--sbf-ink-muted)]">{deal.description_en}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="text"
            placeholder="Branch description override (optional)"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="h-8 w-52 rounded border border-[var(--sbf-border)] px-2 text-xs"
          />
          <input
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="h-8 w-20 rounded border border-[var(--sbf-border)] px-2 text-xs font-bold tabular-nums"
          />
          <label className="inline-flex items-center gap-1 font-semibold">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
            />
            In Stock
          </label>
          <label className="inline-flex items-center gap-1 font-semibold">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />
            Visible
          </label>
          <button
            type="button"
            onClick={async () => {
              await onSave({
                price,
                description_override_en: desc,
                is_available: available,
                is_visible: visible,
              });
              setSaved(true);
              window.setTimeout(() => setSaved(false), 1500);
            }}
            className="inline-flex h-8 items-center gap-1 rounded bg-[var(--sbf-ink)] px-3 font-bold text-white"
          >
            {saved && <Check className="h-3.5 w-3.5 text-emerald-400" />}
            <span>{saved ? "Saved" : "Save"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
