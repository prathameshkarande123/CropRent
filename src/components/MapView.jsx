import { MapContainer, TileLayer, CircleMarker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function Click({ onPick }) {
  useMapEvents({ click: (e) => onPick && onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function MapView({ center, markers = [], onPick, height = 340 }) {
  return (
    <div style={{ height, isolation: "isolate" }} className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <MapContainer center={[center.lat, center.lng]} zoom={11} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Click onPick={onPick} />
        {markers.map((m) => (
          <CircleMarker
            key={m.id}
            center={[m.lat, m.lng]}
            radius={m.r || 10}
            pathOptions={{ color: m.color, fillColor: m.color, fillOpacity: 0.7 }}
          >
            <Popup>{m.label}</Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}