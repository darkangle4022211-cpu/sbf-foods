"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MapPin, Link2, Hash, Search, Loader2, CheckCircle2 } from "lucide-react";

const LeafletMapInner = dynamic(() => import("./LeafletMapInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 w-full items-center justify-center rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-surface-muted)] text-sm text-[var(--sbf-ink-muted)]">
      Loading OpenStreetMap preview…
    </div>
  ),
});

interface BranchLocationPickerProps {
  lat: number | null;
  lng: number | null;
  plusCode: string | null;
  radiusKm: number;
  onChange: (coords: { lat: number | null; lng: number | null; plus_code?: string | null }) => void;
}

export function BranchLocationPicker({
  lat,
  lng,
  plusCode,
  radiusKm,
  onChange,
}: BranchLocationPickerProps) {
  const [linkOrCode, setLinkOrCode] = useState(plusCode || "");
  const [addressQuery, setAddressQuery] = useState("");
  const [addressResults, setAddressResults] = useState<
    Array<{ displayName: string; lat: number; lng: number }>
  >([]);
  const [resolving, setResolving] = useState(false);
  const [searching, setSearching] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResolveLinkOrCode = async () => {
    if (!linkOrCode.trim()) return;
    setResolving(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/resolve-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input: linkOrCode.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not resolve location.");
        return;
      }
      onChange({
        lat: data.lat,
        lng: data.lng,
        plus_code: data.fullCode ?? plusCode,
      });
      setFeedback(`Resolved (${data.source}): ${data.lat}, ${data.lng}`);
    } catch {
      setError("Failed to resolve location.");
    } finally {
      setResolving(false);
    }
  };

  const handleAddressSearch = async () => {
    if (addressQuery.trim().length < 3) return;
    setSearching(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/geocode?q=${encodeURIComponent(addressQuery.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Address search failed.");
        return;
      }
      setAddressResults(data.results || []);
      if ((data.results || []).length === 0) {
        setError("No matching places found in Pakistan. Try adding 'Lahore'.");
      }
    } catch {
      setError("Failed to search address.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-4 rounded-[var(--radius-md)] border border-[var(--sbf-border)] bg-[var(--sbf-bg)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="flex items-center gap-1.5 text-sm font-bold text-[var(--sbf-ink)]">
            <MapPin className="h-4 w-4 text-[var(--sbf-crimson)]" />
            <span>Branch Map Location (5 Input Methods)</span>
          </h4>
          <p className="text-xs text-[var(--sbf-ink-muted)]">
            Click/drag map pin, paste a Google Maps link or Plus Code, search an address, or type coordinates directly.
          </p>
        </div>
        {lat !== null && lng !== null && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold tabular-nums text-emerald-900">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lat.toFixed(6)}, {lng.toFixed(6)}
          </span>
        )}
      </div>

      {/* Method 2 & 3: Google Maps Link or Plus Code */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[var(--sbf-ink-muted)]">
            <Link2 className="h-3.5 w-3.5" />
            <Hash className="h-3.5 w-3.5" />
            <span>Google Maps Link or Plus Code</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={linkOrCode}
              onChange={(e) => setLinkOrCode(e.target.value)}
              placeholder="maps.app.goo.gl/... or C9C7+V4 Lahore"
              className="h-10 flex-1 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs"
            />
            <button
              type="button"
              disabled={resolving || !linkOrCode.trim()}
              onClick={handleResolveLinkOrCode}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-crimson)] px-3.5 text-xs font-bold text-white hover:bg-[var(--sbf-crimson-hover)] disabled:opacity-40"
            >
              {resolving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Resolve</span>
            </button>
          </div>
        </div>

        {/* Method 5: Nominatim Address Search */}
        <div>
          <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[var(--sbf-ink-muted)]">
            <Search className="h-3.5 w-3.5" />
            <span>Search by Address (Nominatim)</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={addressQuery}
              onChange={(e) => setAddressQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleAddressSearch();
                }
              }}
              placeholder="e.g. Purana Kahna, Ferozepur Road, Lahore"
              className="h-10 flex-1 rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs"
            />
            <button
              type="button"
              disabled={searching || addressQuery.trim().length < 3}
              onClick={handleAddressSearch}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--sbf-ink)] px-3.5 text-xs font-bold text-white hover:bg-black disabled:opacity-40"
            >
              {searching && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {addressResults.length > 0 && (
        <div className="max-h-36 overflow-y-auto rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white divide-y divide-[var(--sbf-border)]">
          {addressResults.map((r, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                onChange({ lat: r.lat, lng: r.lng, plus_code: plusCode });
                setAddressResults([]);
                setFeedback(`Pinned: ${r.displayName}`);
              }}
              className="block w-full px-3 py-2 text-left text-xs hover:bg-[var(--sbf-crimson-soft)]"
            >
              <span className="font-semibold text-[var(--sbf-ink)]">{r.displayName}</span>
              <span className="ml-2 tabular-nums text-[var(--sbf-ink-muted)]">
                ({r.lat.toFixed(5)}, {r.lng.toFixed(5)})
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Method 4: Direct Lat / Lng Inputs */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--sbf-ink-muted)]">
            Latitude
          </label>
          <input
            type="number"
            step="any"
            value={lat ?? ""}
            onChange={(e) => {
              const v = e.target.value === "" ? null : Number(e.target.value);
              onChange({
                lat: v !== null && Number.isFinite(v) ? v : null,
                lng,
                plus_code: plusCode,
              });
            }}
            placeholder="31.4221875"
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs tabular-nums"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-[var(--sbf-ink-muted)]">
            Longitude
          </label>
          <input
            type="number"
            step="any"
            value={lng ?? ""}
            onChange={(e) => {
              const v = e.target.value === "" ? null : Number(e.target.value);
              onChange({
                lat,
                lng: v !== null && Number.isFinite(v) ? v : null,
                plus_code: plusCode,
              });
            }}
            placeholder="74.3628125"
            className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--sbf-border)] bg-white px-3 text-xs tabular-nums"
          />
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-semibold text-emerald-700">{feedback}</p>
      )}
      {error && <p className="text-xs font-semibold text-red-700">{error}</p>}

      {/* Method 1: Click or Drag Pin on Live Map Preview */}
      <LeafletMapInner
        lat={lat}
        lng={lng}
        radiusKm={radiusKm}
        onChangeCoords={(newLat, newLng) =>
          onChange({ lat: newLat, lng: newLng, plus_code: plusCode })
        }
      />
    </div>
  );
}
