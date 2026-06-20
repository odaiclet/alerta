import { useState } from "react";
import { timeAgo } from "../utils.js";

const DEMO_CIRCLES = [
  { id: "1", child_name: "Carlos", code: "AB12CD34", lat: 10.4910, lng: -66.8750, lastSeen: new Date(Date.now() - 3 * 60000).toISOString(), safe: true },
  { id: "2", child_name: "María",  code: "XY98ZW12", lat: null, lng: null, lastSeen: null, safe: null },
];

export default function FamiliaPanel({ onClose, embedded = false }) {
  const [circles, setCircles] = useState(DEMO_CIRCLES);
  const [adding, setAdding]   = useState(false);
  const [newName, setNewName] = useState("");

  function addChild() {
    if (!newName.trim()) return;
    const code = Math.random().toString(36).slice(2, 10).toUpperCase();
    setCircles((prev) => [...prev, { id: Date.now().toString(), child_name: newName.trim(), code, lat: null, lng: null, lastSeen: null, safe: null }]);
    setNewName("");
    setAdding(false);
  }

  const containerStyle = embedded
    ? { flex: 1, background: "#0f0d18", display: "flex", flexDirection: "column", height: "100%" }
    : { position: "fixed", inset: 0, background: "#0a0a0a", zIndex: 3000, display: "flex", flexDirection: "column" };

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={{ padding: "16px 20px", borderBottom: "0.5px solid #1e1a2e", display: "flex", alignItems: "center", gap: 12 }}>
        {!embedded && (
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b6080", cursor: "pointer", fontSize: 20, padding: 0 }}>←</button>
        )}
        <div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#e8e0f0" }}>Familia</div>
          <div style={{ fontSize: 12, color: "#6b6080" }}>Ubicación privada de tus hijos</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
        {/* Privacy notice */}
        <div style={{ background: "#1a1600", border: "0.5px solid #FAC77544", borderRadius: 12, padding: 14, marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "#FAC775", lineHeight: 1.6 }}>
            La ubicación de tus hijos es <strong style={{ fontWeight: 500 }}>completamente privada</strong>. Nunca aparece en el mapa público.
          </div>
        </div>

        {circles.map((c) => (
          <div key={c.id} style={{ background: "#16131f", border: "0.5px solid #2a2535", borderRadius: 14, padding: 16, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1a1a2a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>👤</div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: "#e8e0f0" }}>{c.child_name}</div>
                  <div style={{ fontSize: 11, color: "#6b6080" }}>{c.lastSeen ? `Visto ${timeAgo(c.lastSeen)}` : "Sin ubicación aún"}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {c.lat && <div style={{ width: 8, height: 8, borderRadius: "50%", background: c.safe ? "#52B788" : "#E24B4A" }} />}
                <div style={{ fontSize: 18 }}>{c.lat ? (c.safe ? "🟢" : "🔴") : "⚫"}</div>
              </div>
            </div>

            {c.lat ? (
              <div style={{ background: "#0a1a0a", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#52B788" }}>
                📍 Ubicación activa · zona segura
              </div>
            ) : (
              <div style={{ background: "#1a1a1a", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 12, color: "#6b6080", marginBottom: 6 }}>Comparte este código con {c.child_name}</div>
                <div style={{ fontFamily: "monospace", fontSize: 16, color: "#FAC775", letterSpacing: "0.1em", fontWeight: 500 }}>{c.code}</div>
                <div style={{ fontSize: 11, color: "#444", marginTop: 4 }}>Deben ingresar este código en su app Alerta</div>
              </div>
            )}
          </div>
        ))}

        {adding ? (
          <div style={{ background: "#16131f", border: "0.5px solid #2a2535", borderRadius: 14, padding: 16, marginBottom: 10 }}>
            <div style={{ fontSize: 13, color: "#aaa", marginBottom: 10 }}>Nombre del hijo/a</div>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ej: Carlos"
              autoFocus
              style={{ width: "100%", background: "#0a0a0a", border: "0.5px solid #2a2535", borderRadius: 8, padding: "10px 12px", color: "#e8e0f0", fontSize: 14, boxSizing: "border-box", fontFamily: "inherit", marginBottom: 10 }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={addChild} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "#2D6A4F", border: "none", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Agregar</button>
              <button onClick={() => setAdding(false)} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "transparent", border: "0.5px solid #2a2535", color: "#6b6080", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAdding(true)} style={{ width: "100%", padding: "14px", borderRadius: 12, background: "transparent", border: "0.5px dashed #2a2535", color: "#6b6080", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
            + Agregar hijo/a
          </button>
        )}
      </div>
    </div>
  );
}
