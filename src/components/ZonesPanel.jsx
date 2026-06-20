import { useState } from "react";

const DEMO_ZONES = [
  { id: "1", label: "Casa de mamá, Petare",        lat: 10.4870, lng: -66.8120, radius_km: 2 },
  { id: "2", label: "Barrio El Paraíso, Maracaibo", lat: 10.6545, lng: -71.6237, radius_km: 2 },
];

export default function ZonesPanel({ onClose }) {
  const [zones, setZones] = useState(DEMO_ZONES);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newAddress, setNewAddress] = useState("");

  function addZone() {
    if (!newLabel.trim()) return;
    setZones((prev) => [...prev, { id: Date.now().toString(), label: newLabel.trim(), lat: 10.49, lng: -66.88, radius_km: 2 }]);
    setNewLabel("");
    setNewAddress("");
    setAdding(false);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "#0a0a0a", zIndex: 3000, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "16px 20px", borderBottom: "0.5px solid #1a1a1a", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 20, padding: 0 }}>←</button>
        <div>
          <div style={{ fontSize: 16, fontWeight: 500, color: "#fff" }}>Zonas vigiladas</div>
          <div style={{ fontSize: 12, color: "#555" }}>Recibe alertas de zonas específicas</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
        <div style={{ background: "#0a1626", border: "0.5px solid #378ADD44", borderRadius: 12, padding: 14, marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "#85B7EB", lineHeight: 1.6 }}>
            Ideal para la diáspora. Agrega la dirección de familia o amigos en Venezuela y recibe notificaciones cuando haya incidentes cerca.
          </div>
        </div>

        {zones.map((z) => (
          <div key={z.id} style={{ background: "#111", border: "0.5px solid #1e1e1e", borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: "#fff", marginBottom: 4 }}>{z.label}</div>
              <div style={{ fontSize: 12, color: "#555" }}>Radio: {z.radius_km}km · Alertas activas</div>
            </div>
            <button onClick={() => setZones((prev) => prev.filter((zz) => zz.id !== z.id))} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
        ))}

        {adding ? (
          <div style={{ background: "#111", border: "0.5px solid #1e1e1e", borderRadius: 12, padding: 14, marginBottom: 8 }}>
            <input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder='Nombre (ej: "Casa de mamá")' style={{ width: "100%", background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, boxSizing: "border-box", fontFamily: "inherit", marginBottom: 8 }} />
            <input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} placeholder="Dirección o barrio" style={{ width: "100%", background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, boxSizing: "border-box", fontFamily: "inherit", marginBottom: 10 }} />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={addZone} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "#2D6A4F", border: "none", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Guardar zona</button>
              <button onClick={() => setAdding(false)} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "transparent", border: "0.5px solid #333", color: "#666", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAdding(true)} style={{ width: "100%", padding: "14px", borderRadius: 12, background: "transparent", border: "0.5px dashed #333", color: "#666", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
            + Agregar zona
          </button>
        )}
      </div>
    </div>
  );
}
