import { useState } from "react";
import { EVENT_TYPES } from "../constants.js";
import { supabase, hasSupabaseConfig } from "../lib/supabase.js";

export default function ReportSheet({ onClose, onSubmit }) {
  const [selected, setSelected] = useState(null);
  const [locating, setLocating] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function submit(eventType) {
    setSelected(eventType);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const event = {
          id: Date.now().toString(),
          event_type: eventType,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          created_at: new Date().toISOString(),
          expires_at: new Date(Date.now() + 6 * 3600000).toISOString(),
        };

        if (hasSupabaseConfig && supabase) {
          await supabase.from("events").insert({
            event_type: event.event_type,
            lat: event.lat,
            lng: event.lng,
            expires_at: event.expires_at,
          });
        }

        setLocating(false);
        setSubmitted(true);
        onSubmit(event);
        setTimeout(onClose, 2000);
      },
      () => {
        setLocating(false);
        setSelected(null);
        alert("No se pudo obtener tu ubicación. Activa el GPS.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 2000 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: "#111", borderRadius: "20px 20px 0 0", padding: "8px 0 0", width: "100%", maxWidth: 480, border: "0.5px solid #222" }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: "#333", margin: "8px auto 20px" }} />

        {submitted ? (
          <div style={{ textAlign: "center", padding: "20px 24px 40px" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>✓</div>
            <div style={{ fontSize: 18, fontWeight: 500, color: "#fff", marginBottom: 6 }}>Reporte enviado</div>
            <div style={{ fontSize: 13, color: "#666" }}>Tu alerta ya está en el mapa</div>
          </div>
        ) : locating ? (
          <div style={{ textAlign: "center", padding: "20px 24px 40px" }}>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>Obteniendo ubicación...</div>
            <div style={{ width: 32, height: 32, border: "2px solid #333", borderTop: "2px solid #E24B4A", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto" }} />
          </div>
        ) : (
          <div style={{ padding: "0 16px 32px" }}>
            <div style={{ fontSize: 16, fontWeight: 500, color: "#fff", marginBottom: 4, paddingLeft: 8 }}>¿Qué está pasando?</div>
            <div style={{ fontSize: 12, color: "#555", marginBottom: 16, paddingLeft: 8 }}>Tu ubicación se captura automáticamente</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {EVENT_TYPES.map((et) => (
                <button key={et.key} onClick={() => submit(et.key)} style={{
                  background: et.bg, border: `0.5px solid ${et.color}44`,
                  borderRadius: 12, padding: "16px 12px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 10, textAlign: "left",
                }}>
                  <span style={{ fontSize: 22 }}>{et.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: et.color }}>{et.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
