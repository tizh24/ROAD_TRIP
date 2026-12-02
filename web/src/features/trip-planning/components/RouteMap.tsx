"use client";

import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, Polyline, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { previewRoute } from "@/features/trip-planning/api/trips";
import { trackAnalytics } from "@/lib/analytics/analytics";

type Stop = { id: string; name: string; latitude: number; longitude: number };
const numberedMarker = (index: number) => L.divIcon({ className: "route-marker", html: String(index + 1), iconSize: [24, 24], iconAnchor: [12, 12] });
function Fit({ points }: { points: [number, number][] }) { const map = useMap(); useEffect(() => { if (points.length) map.fitBounds(points, { padding: [24, 24] }); }, [map, points]); return null; }
export default function RouteMap({ stops }: { stops: readonly Stop[] }) {
  const points = stops.map((stop) => [stop.latitude, stop.longitude] as [number, number]);
  const [route, setRoute] = useState<[number, number][]>([]); const [summary, setSummary] = useState<string>();
  useEffect(() => { if (points.length < 2) { queueMicrotask(() => { setRoute([]); setSummary(undefined); }); return; } let active = true; const routeKey = stops.map((stop) => stop.id).join(":"); previewRoute(stops.map(({ latitude, longitude }) => ({ latitude, longitude }))).then((result) => { if (active) { setRoute(result.geometry.coordinates.map(([lng, lat]) => [lat, lng])); setSummary(`${Math.round(result.distanceMeters / 1000)} km · ${Math.round(result.durationSeconds / 60)} phút · ${result.source === "cache" ? "từ bộ nhớ đệm" : "từ nhà cung cấp"}`); trackAnalytics("route_calculated", { outcome: "success", stopCount: stops.length, source: result.source }, { dedupeKey: `${routeKey}:success` }); } }).catch(() => { if (active) { setSummary("Không thể tải tuyến đường; itinerary vẫn được lưu."); trackAnalytics("route_calculated", { outcome: "failure", stopCount: stops.length }, { dedupeKey: `${routeKey}:failure` }); } }); return () => { active = false; }; }, [stops, points.length]);
  if (!points.length) return <div className="grid h-full min-h-64 place-items-center rounded-2xl bg-primary-soft/50 p-6 text-center text-sm text-muted-foreground">Thêm ít nhất một điểm dừng để xem bản đồ.</div>;
  return <div className="flex h-full min-h-64 flex-col"><div className="min-h-64 flex-1 overflow-hidden rounded-2xl"><MapContainer center={points[0]} zoom={10} className="h-full w-full"><TileLayer attribution="© OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Fit points={points} />{stops.map((stop, index) => <Marker key={stop.id} position={[stop.latitude, stop.longitude]} icon={numberedMarker(index)} title={stop.name} />)}{route.length > 1 && <Polyline positions={route} pathOptions={{ color: "#0284c7", weight: 5, dashArray: "2 8", lineCap: "round" }} />}</MapContainer></div>{summary && <p className="mt-2 px-1 text-xs text-muted-foreground">{summary}</p>}</div>;
}
