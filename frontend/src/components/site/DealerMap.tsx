import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { DealerLocation } from "@/lib/types";

const GUJARAT_CENTER: L.LatLngExpression = [22.6, 71.8];

/** OpenStreetMap + Leaflet map of approved dealers; `focus` pans to one dealer. */
export default function DealerMap({ dealers, focus }: { dealers: DealerLocation[]; focus?: string | null }) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef<Record<string, L.CircleMarker>>({});

  useEffect(() => {
    if (!el.current || map.current) return;
    map.current = L.map(el.current, { scrollWheelZoom: false }).setView(GUJARAT_CENTER, 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map.current);
    layer.current = L.layerGroup().addTo(map.current);
    return () => {
      map.current?.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    if (!map.current || !layer.current) return;
    layer.current.clearLayers();
    markers.current = {};
    dealers.forEach((d) => {
      const m = L.circleMarker([d.lat, d.lng], { radius: 9, color: "#ffffff", weight: 3, fillColor: "#168B45", fillOpacity: 1 })
        .bindPopup(`<strong>${escapeHtml(d.firm_name)}</strong><br/>${escapeHtml(d.city)}, ${escapeHtml(d.district)}<br/><span style="color:#4B6E5B">${escapeHtml(d.business_type)}</span>`)
        .addTo(layer.current!);
      markers.current[d.id] = m;
    });
    if (dealers.length > 1) map.current.fitBounds(L.latLngBounds(dealers.map((d) => [d.lat, d.lng] as L.LatLngTuple)).pad(0.2));
    else if (dealers.length === 1) map.current.setView([dealers[0].lat, dealers[0].lng], 10);
  }, [dealers]);

  useEffect(() => {
    const m = focus ? markers.current[focus] : null;
    if (m && map.current) {
      map.current.setView(m.getLatLng(), 11, { animate: true });
      m.openPopup();
    }
  }, [focus]);

  return <div ref={el} className="h-full min-h-[26rem] w-full" data-testid="dealer-map" role="region" aria-label="Map of Ecolife dealers" />;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
