import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, CircleMarker, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIconRetina from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const locationIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

function Recenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], zoom);
  }, [center.lat, center.lng, map, zoom]);
  return null;
}

function Click({ onPick }) {
  useMapEvents({ click: (e) => onPick && onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

export default function MapView({ center, markers = [], onPick, height = 340, zoom = 14 }) {
  return (
    <div style={{ height, isolation: "isolate" }} className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
      <MapContainer center={[center.lat, center.lng]} zoom={zoom} style={{ height: "100%", width: "100%" }}>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Recenter center={center} zoom={zoom} />
        <Click onPick={onPick} />
        {markers.map((m) => (
          m.pin ? (
            <Marker
              key={m.id}
              position={[m.lat, m.lng]}
              icon={locationIcon}
              draggable={Boolean(onPick)}
              eventHandlers={{
                dragend: (event) => {
                  const position = event.target.getLatLng();
                  onPick?.(position.lat, position.lng);
                },
              }}
            >
              <Popup>{m.label}</Popup>
            </Marker>
          ) : (
            <CircleMarker
              key={m.id}
              center={[m.lat, m.lng]}
              radius={m.r || 10}
              pathOptions={{ color: m.color, fillColor: m.color, fillOpacity: 0.7 }}
            >
              <Popup>{m.label}</Popup>
            </CircleMarker>
          )
        ))}
      </MapContainer>
    </div>
  );
}