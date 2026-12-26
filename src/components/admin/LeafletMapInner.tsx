"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface LeafletMapInnerProps {
  lat: number | null;
  lng: number | null;
  radiusKm: number;
  onChangeCoords: (lat: number, lng: number) => void;
}

const LAHORE_DEFAULT: [number, number] = [31.48, 74.35];

function createPinIcon() {
  return L.divIcon({
    className: "sbf-map-pin",
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#9b332e;border:3px solid #f7cb26;box-shadow:0 3px 8px rgba(0,0,0,.35);"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

export default function LeafletMapInner({
  lat,
  lng,
  radiusKm,
  onChangeCoords,
}: LeafletMapInnerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const onChangeRef = useRef(onChangeCoords);
  onChangeRef.current = onChangeCoords;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      lat !== null && lng !== null ? [lat, lng] : LAHORE_DEFAULT;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: lat !== null && lng !== null ? 15 : 11,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      onChangeRef.current(
        Number(e.latlng.lat.toFixed(7)),
        Number(e.latlng.lng.toFixed(7))
      );
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      circleRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng)) {
      const pos: [number, number] = [lat, lng];

      if (!markerRef.current) {
        const marker = L.marker(pos, {
          draggable: true,
          icon: createPinIcon(),
        }).addTo(map);

        marker.on("dragend", () => {
          const ll = marker.getLatLng();
          onChangeRef.current(
            Number(ll.lat.toFixed(7)),
            Number(ll.lng.toFixed(7))
          );
        });
        markerRef.current = marker;
      } else {
        markerRef.current.setLatLng(pos);
      }

      if (!circleRef.current) {
        circleRef.current = L.circle(pos, {
          radius: radiusKm * 1000,
          color: "#9b332e",
          fillColor: "#9b332e",
          fillOpacity: 0.08,
          weight: 1.5,
        }).addTo(map);
      } else {
        circleRef.current.setLatLng(pos);
        circleRef.current.setRadius(radiusKm * 1000);
      }

      map.setView(pos, Math.max(map.getZoom(), 14), { animate: true });
    }
  }, [lat, lng, radiusKm]);

  return (
    <div
      ref={containerRef}
      className="h-72 w-full rounded-[var(--radius-md)] border border-[var(--sbf-border)] z-0"
    />
  );
}
