"use client";

import { useState } from "react";
import { Plus, Edit3, Trash2, MapPin, AlertTriangle, Loader2 } from "lucide-react";
import { BranchLocationPicker } from "./BranchLocationPicker";
import type { Branch } from "@/types/database";

interface BranchesPanelProps {
  branches: Branch[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  id: "",
  slug: "",
  name_en: "",
  name_ur: "",
  tagline_en: "",
  address_en: "",
  landmark_note_en: "",
  phone: "",
  whatsapp_phone: "",
  complaint_phone: "0300-9141699",
  plus_code: "",
  lat: null as number | null,
  lng: null as number | null,
  delivery_radius_km: 5,
  delivery_fee: 150,
  minimum_order: 500,
  tax_rate: 0,
  opening_time: "11:00",
  closing_time: "23:00",
  offers_delivery: true,
  offers_pickup: true,
  is_active: true,
  placeholder_fields: [] as string[],
};

export function BranchesPanel({ branches, onRefresh }: BranchesPanelProps) {
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openEdit = (b: Branch) => {
    setError(null);
    setEditing({
      id: b.id,
      slug: b.slug,
      name_en: b.name_en,
      name_ur: b.name_ur || "",
      tagline_en: b.tagline_en || "",
      address_en: b.address_en,
      landmark_note_en: b.landmark_note_en || "",
      phone: b.phone,
      whatsapp_phone: b.whatsapp_phone,
      complaint_phone: b.complaint_phone || "",
      plus_code: b.plus_code || "",
      lat: b.lat,
      lng: b.lng,
      delivery_radius_km: Number(b.delivery_radius_km),
      delivery_fee: b.delivery_fee,
      minimum_order: b.minimum_order,
      tax_rate: Number(b.tax_rate),
      opening_time: b.opening_time.slice(0, 5),
      closing_time: b.closing_time.slice(0, 5),
      offers_delivery: b.offers_delivery,
      offers_pickup: b.offers_pickup,
      is_active: b.is_active,
      placeholder_fields: b.placeholder_fields || [],
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);

    const payload = {
      slug: editing.slug.trim().toLowerCase(),
      name_en: editing.name_en.trim(),
      name_ur: editing.name_ur.trim() || null,
      tagline_en: editing.tagline_en.trim() || null,
      address_en: editing.address_en.trim(),
      landmark_note_en: editing.landmark_note_en.trim() || null,
      phone: editing.phone.trim(),
      whatsapp_phone: editing.whatsapp_phone.trim(),
      complaint_phone: editing.complaint_phone.trim() || null,
      plus_code: editing.plus_code.trim() || null,
      lat: editing.lat,
      lng: editing.lng,
      delivery_radius_km: Number(editing.delivery_radius_km),
      delivery_fee: Number(editing.delivery_fee),
      minimum_order: Number(editing.minimum_order),
      tax_rate: Number(editing.tax_rate),
      opening_time: editing.opening_time,
      closing_time: editing.closing_time,
      offers_delivery: editing.offers_delivery,
      offers_pickup: editing.offers_pickup,
      is_active: editing.is_active,
      // Clear placeholder markers once edited/pinned
      placeholder_fields:
        editing.lat !== null && editing.lng !== null
          ? editing.placeholder_fields.filter((f) => f !== "lat" && f !== "lng")
          : editing.placeholder_fields,
    };

    try {
      const url = editing.id
        ? `/api/admin/branches/${editing.id}`
        : "/api/admin/branches";
      const res = await fetch(url, {
        method: editing.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save branch.");
        return;
      }
      setEditing(null);
      await onRefresh();
    } catch {
      setError("Network error saving branch.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (branch: Branch) => {
    if (!window.confirm(`Delete branch "${branch.name_en}"?`)) return;
    const res = await fetch(`/api/admin/branches/${branch.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Could not delete branch.");
      return;
    }
    await onRefresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold uppercase text-[var(--sbf-ink)]">
            Branches &amp; Map Locations
          </h2>
          <p className="text-xs text-[var(--sbf-ink-muted)]">
            New branches automatically inherit the master catalog and shared deals.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ ...EMPTY_FORM });
          }}
          className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-4 text-xs font-bold text-white hover:bg-[var(--sbf-crimson-hover)]"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Branch</span>
        </button>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {branches.map((b) => (
          <div
            key={b.id}
            className="flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface)] p-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-[var(--sbf-ink)]">
                    {b.name_en}
                  </h3>
                  <p className="text-xs text-[var(--sbf-ink-muted)]">{b.address_en}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    b.is_active
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {b.is_active ? "Active" : "Disabled"}
                </span>
              </div>

              {(b.lat === null || b.lng === null) && (
                <div className="mt-3 flex items-center gap-2 rounded-[var(--radius-sm)] border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>
                    Map coordinates not pinned yet — edit branch to pin location.
                  </span>
                </div>
              )}

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--sbf-ink-muted)]">
                <p>
                  <strong>Phone:</strong> {b.phone}
                </p>
                <p>
                  <strong>WhatsApp:</strong> {b.whatsapp_phone}
                </p>
                <p>
                  <strong>Radius:</strong> {b.delivery_radius_km} km
                </p>
                <p>
                  <strong>Min Order:</strong> Rs. {b.minimum_order}
                </p>
                <p>
                  <strong>Delivery Fee:</strong> Rs. {b.delivery_fee}
                </p>
                <p>
                  <strong>Hours:</strong> {b.opening_time.slice(0, 5)} –{" "}
                  {b.closing_time.slice(0, 5)}
                </p>
              </div>

              {b.lat !== null && b.lng !== null && (
                <p className="mt-2 inline-flex items-center gap-1 text-xs tabular-nums text-emerald-800">
                  <MapPin className="h-3.5 w-3.5" />
                  {b.lat.toFixed(6)}, {b.lng.toFixed(6)}
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[var(--sbf-border)] pt-3">
              <button
                type="button"
                onClick={() => handleDelete(b)}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-sm)] border border-red-200 px-3 text-xs font-bold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
              <button
                type="button"
                onClick={() => openEdit(b)}
                className="inline-flex h-9 items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--sbf-ink)] px-3.5 text-xs font-bold text-white hover:bg-black"
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>Edit &amp; Pin Location</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[var(--radius-lg)] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--sbf-border)] px-5 py-4">
              <h3 className="font-display text-2xl font-bold uppercase text-[var(--sbf-ink)]">
                {editing.id ? `Edit ${editing.name_en}` : "Add New Branch"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-md px-3 py-1 text-xs font-bold text-[var(--sbf-ink-muted)] hover:bg-[var(--sbf-surface-muted)]"
              >
                Close
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Branch Name (EN) *</label>
                  <input
                    required
                    value={editing.name_en}
                    onChange={(e) => setEditing({ ...editing, name_en: e.target.value })}
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">URL Slug *</label>
                  <input
                    required
                    value={editing.slug}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="e.g. johar-town"
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Branch Name (UR)</label>
                  <input
                    dir="rtl"
                    value={editing.name_ur}
                    onChange={(e) => setEditing({ ...editing, name_ur: e.target.value })}
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Tagline</label>
                  <input
                    value={editing.tagline_en}
                    onChange={(e) => setEditing({ ...editing, tagline_en: e.target.value })}
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">Full Address *</label>
                  <input
                    required
                    value={editing.address_en}
                    onChange={(e) => setEditing({ ...editing, address_en: e.target.value })}
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Phone *</label>
                  <input
                    required
                    value={editing.phone}
                    onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">WhatsApp Number *</label>
                  <input
                    required
                    value={editing.whatsapp_phone}
                    onChange={(e) =>
                      setEditing({ ...editing, whatsapp_phone: e.target.value })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
              </div>

              {/* 5-Method Map Location Input */}
              <BranchLocationPicker
                lat={editing.lat}
                lng={editing.lng}
                plusCode={editing.plus_code}
                radiusKm={editing.delivery_radius_km}
                onChange={({ lat, lng, plus_code }) =>
                  setEditing((prev) =>
                    prev
                      ? { ...prev, lat, lng, plus_code: plus_code ?? prev.plus_code }
                      : prev
                  )
                }
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-bold">Radius (km)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={editing.delivery_radius_km}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        delivery_radius_km: Number(e.target.value),
                      })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Delivery Fee (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.delivery_fee}
                    onChange={(e) =>
                      setEditing({ ...editing, delivery_fee: Number(e.target.value) })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Min Order (PKR)</label>
                  <input
                    type="number"
                    min="0"
                    value={editing.minimum_order}
                    onChange={(e) =>
                      setEditing({ ...editing, minimum_order: Number(e.target.value) })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={editing.tax_rate}
                    onChange={(e) =>
                      setEditing({ ...editing, tax_rate: Number(e.target.value) })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Opens</label>
                  <input
                    type="time"
                    value={editing.opening_time}
                    onChange={(e) =>
                      setEditing({ ...editing, opening_time: e.target.value })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Closes</label>
                  <input
                    type="time"
                    value={editing.closing_time}
                    onChange={(e) =>
                      setEditing({ ...editing, closing_time: e.target.value })
                    }
                    className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-3 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-bold">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_active}
                    onChange={(e) =>
                      setEditing({ ...editing, is_active: e.target.checked })
                    }
                  />
                  Active Branch
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.offers_delivery}
                    onChange={(e) =>
                      setEditing({ ...editing, offers_delivery: e.target.checked })
                    }
                  />
                  Offers Delivery
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.offers_pickup}
                    onChange={(e) =>
                      setEditing({ ...editing, offers_pickup: e.target.checked })
                    }
                  />
                  Offers Pickup
                </label>
              </div>

              {error && (
                <p className="rounded-[var(--radius-sm)] bg-red-50 p-3 text-xs font-semibold text-red-800">
                  {error}
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-[var(--sbf-border)] px-5 py-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] px-4 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-5 text-xs font-bold text-white hover:bg-[var(--sbf-crimson-hover)] disabled:opacity-50"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>Save Branch</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
