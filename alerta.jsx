import { useState, useEffect, useRef, useCallback } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap, Circle } from "react-leaflet";
import { createClient } from "@supabase/supabase-js";
import "leaflet/dist/leaflet.css";

// ─── CONFIG ──────────────────────────────────────────────────────────────────
// Replace these with your actual Supabase credentials
const SUPABASE_URL = "https://your-project.supabase.co";
const SUPABASE_ANON_KEY = "your-anon-key";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const VE_CENTER = [7.8891, -66.1057];

const EVENT_TYPES = [
  { key: "robo",       label: "Robo",         icon: "🚨", color: "#E24B4A", bg: "#2a1010" },
  { key: "tiroteo",    label: "Tiroteo",       icon: "🔴", color: "#C0392B", bg: "#250d0d" },
  { key: "secuestro",  label: "Secuestro",     icon: "⚠️", color: "#A32D2D", bg: "#1e0a0a" },
  { key: "accidente",  label: "Accidente",     icon: "🚗", color: "#EF9F27", bg: "#261a06" },
  { key: "protesta",   label: "Vía bloqueada", icon: "🚧", color: "#BA7517", bg: "#1f1505" },
  { key: "falla_luz",  label: "Sin luz",       icon: "⚡", color: "#7F77DD", bg: "#130f2a" },
  { key: "falla_agua", label: "Sin agua",      icon: "💧", color: "#378ADD", bg: "#0a1626" },
];

const SEVERITY = { robo: 3, tiroteo: 3, secuestro: 3, accidente: 2, protesta: 2, falla_luz: 1, falla_agua: 1 };

function timeAgo(iso) {
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (m < 1) return "ahora mismo";
  if (m < 60) return `hace ${m} min`;
  return `hace ${Math.floor(m / 60)}h`;
}

function distanceM(lat1, lng1, lat2, lng2) {
  const R = 6371000, dLat = (lat2 - lat1) * Math.PI / 180, dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// ─── DEMO DATA ───────────────────────────────────────────────────────────────
const DEMO_EVENTS = [
  { id: "1", event_type: "robo",      lat: 10.4880, lng: -66.8791, created_at: new Date(Date.now() - 8 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "2", event_type: "tiroteo",   lat: 10.4820, lng: -66.8850, created_at: new Date(Date.now() - 22 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "3", event_type: "robo",      lat: 10.4855, lng: -66.8810, created_at: new Date(Date.now() - 4 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "4", event_type: "falla_luz", lat: 10.5010, lng: -66.9100, created_at: new Date(Date.now() - 45 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "5", event_type: "accidente", lat: 10.4660, lng: -66.8600, created_at: new Date(Date.now() - 15 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "6", event_type: "robo",      lat: 10.4865, lng: -66.8795, created_at: new Date(Date.now() - 2 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "7", event_type: "falla_agua",lat: 10.5200, lng: -66.9300, created_at: new Date(Date.now() - 90 * 60000).toISOString(), expires_at: new Date(Date.now() + 3 * 3600000).toISOString() },
  { id: "8", event_type: "protesta",  lat: 10.4720, lng: -66.8450, created_at: new Date(Date.now() - 35 * 60000).toISOString(), expires_at: new Date(Date.now() + 4 * 3600000).toISOString() },
];

// ─── MAP RECENTER ─────────────────────────────────────────────────────────────
function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, 14, { animate: true }); }, [center]);
  return null;
}

// ─── ONBOARDING ──────────────────────────────────────────────────────────────
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0); // 0=welcome, 1=city, 2=address, 3=notifications
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [locating, setLocating] = useState(false);
  const [role, setRole] = useState("resident"); // resident | diaspora | parent

  const CITIES = ["Caracas", "Maracaibo", "Valencia", "Barquisimeto", "Maracay", "Ciudad Guayana", "Barcelona", "Maturín", "Otra"];

  function useGPS() {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); setAddress(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`); setStep(3); },
      () => { setLocating(false); },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  function finish() {
    const userData = { city, address, role, notificationsEnabled: true };
    localStorage.setItem("alerta_user", JSON.stringify(userData));
    onComplete(userData);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "#0a0a0a", display: "flex", flexDirection: "column", zIndex: 9999 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "32px 24px", maxWidth: 480, margin: "0 auto", width: "100%" }}>

        {step === 0 && (
          <div>
            <div style={{ marginBottom: 32 }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🚨</div>
              <div style={{ fontSize: 28, fontWeight: 500, color: "#fff", marginBottom: 8, letterSpacing: "-0.02em" }}>Alerta</div>
              <div style={{ fontSize: 13, color: "#666", marginBottom: 24, lineHeight: 1.6 }}>by Tierra</div>
              <div style={{ fontSize: 16, color: "#ccc", lineHeight: 1.7 }}>El mapa de seguridad ciudadana de Venezuela. Reporta en un tap. Recibe alertas en tu zona.</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { key: "resident", icon: "🏠", label: "Vivo en Venezuela", sub: "Quiero saber qué pasa en mi zona" },
                { key: "diaspora", icon: "✈️", label: "Soy de la diáspora",  sub: "Quiero monitorear zonas en Venezuela" },
                { key: "parent",   icon: "👨‍👩‍👧", label: "Soy padre / madre",  sub: "Quiero rastrear a mis hijos también" },
              ].map(r => (
                <button key={r.key} onClick={() => { setRole(r.key); setStep(1); }} style={{
                  background: role === r.key ? "#1a1a1a" : "#111",
                  border: `0.5px solid ${role === r.key ? "#555" : "#222"}`,
                  borderRadius: 12, padding: "14px 16px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 14, textAlign: "left",
                }}>
                  <span style={{ fontSize: 24 }}>{r.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "#fff" }}>{r.label}</div>
                    <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>{r.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <button onClick={() => setStep(0)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 13, marginBottom: 24, padding: 0 }}>← Volver</button>
            <div style={{ fontSize: 20, fontWeight: 500, color: "#fff", marginBottom: 8 }}>¿En qué ciudad?</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 24 }}>
              {role === "diaspora" ? "La ciudad que quieres monitorear" : "Tu ciudad de residencia"}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {CITIES.map(c => (
                <button key={c} onClick={() => { setCity(c); setStep(2); }} style={{
                  background: "#111", border: "0.5px solid #222", borderRadius: 10,
                  padding: "12px 10px", color: "#ccc", fontSize: 13, cursor: "pointer",
                  textAlign: "left", fontFamily: "inherit",
                }}>{c}</button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 13, marginBottom: 24, padding: 0 }}>← Volver</button>
            <div style={{ fontSize: 20, fontWeight: 500, color: "#fff", marginBottom: 8 }}>Tu dirección en {city}</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 24 }}>Usamos esto para enviarte alertas cercanas. No se comparte con nadie.</div>

            <button onClick={useGPS} disabled={locating} style={{
              width: "100%", padding: "14px", borderRadius: 12, marginBottom: 12,
              background: "#1a2a1a", border: "0.5px solid #2D6A4F", color: "#52B788",
              fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
            }}>
              {locating ? "Obteniendo ubicación..." : "📍 Usar mi ubicación actual"}
            </button>

            <div style={{ color: "#444", fontSize: 12, textAlign: "center", marginBottom: 12 }}>— o escribe tu barrio —</div>

            <input
              value={address}
              onChange={e => setAddress(e.target.value)}
              placeholder="Ej: Altamira, Caracas"
              style={{
                width: "100%", background: "#111", border: "0.5px solid #333", borderRadius: 10,
                padding: "12px 14px", color: "#fff", fontSize: 14, boxSizing: "border-box", fontFamily: "inherit",
              }}
            />
            <button
              onClick={() => setStep(3)}
              disabled={!address.trim()}
              style={{
                width: "100%", marginTop: 12, padding: "14px", borderRadius: 12,
                background: address.trim() ? "#2D6A4F" : "#1a1a1a",
                border: "none", color: address.trim() ? "#fff" : "#444",
                fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
              }}>
              Continuar →
            </button>
          </div>
        )}

        {step === 3 && (
          <div>
            <div style={{ fontSize: 40, marginBottom: 20 }}>🔔</div>
            <div style={{ fontSize: 20, fontWeight: 500, color: "#fff", marginBottom: 8 }}>Activar notificaciones</div>
            <div style={{ fontSize: 13, color: "#666", marginBottom: 32, lineHeight: 1.7 }}>
              Cuando 3 o más personas reporten un incidente cerca de ti, te avisamos de inmediato. Sin notificaciones, la app funciona pero no puedes recibir alertas.
            </div>

            {role === "parent" && (
              <div style={{ background: "#1a1600", border: "0.5px solid #FAC775", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: "#FAC775", fontWeight: 500, marginBottom: 6 }}>👨‍👩‍👧 Modo Familia</div>
                <div style={{ fontSize: 12, color: "#a08040", lineHeight: 1.6 }}>Después de registrarte, podrás agregar a tus hijos a tu círculo familiar para rastrear su ubicación de forma privada.</div>
              </div>
            )}

            <button onClick={finish} style={{
              width: "100%", padding: "14px", borderRadius: 12, marginBottom: 10,
              background: "#E24B4A", border: "none", color: "#fff",
              fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit",
            }}>
              Activar notificaciones
            </button>
            <button onClick={finish} style={{
              width: "100%", padding: "14px", borderRadius: 12,
              background: "transparent", border: "0.5px solid #222", color: "#666",
              fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            }}>
              Ahora no
            </button>
          </div>
        )}
      </div>

      <div style={{ padding: "0 24px 32px", display: "flex", gap: 6, justifyContent: "center" }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{ width: i === step ? 20 : 6, height: 6, borderRadius: 3, background: i === step ? "#E24B4A" : "#222", transition: "all 0.2s" }} />
        ))}
      </div>
    </div>
  );
}

// ─── REPORT SHEET ─────────────────────────────────────────────────────────────
function ReportSheet({ onClose, onSubmit }) {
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
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 2000 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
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
              {EVENT_TYPES.map(et => (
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

// ─── FAMILIA MODE ─────────────────────────────────────────────────────────────
function FamiliaPanel({ onClose }) {
  const [circles, setCircles] = useState([
    { id: "1", child_name: "Carlos", code: "AB12CD34", lat: 10.4910, lng: -66.8750, lastSeen: new Date(Date.now() - 3 * 60000).toISOString(), safe: true },
    { id: "2", child_name: "María",  code: "XY98ZW12", lat: null, lng: null, lastSeen: null, safe: null },
  ]);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  function addChild() {
    if (!newName.trim()) return;
    const code = Math.random().toString(36).slice(2, 10).toUpperCase();
    setCircles(prev => [...prev, { id: Date.now().toString(), child_name: newName.trim(), code, lat: null, lng: null, lastSeen: null, safe: null }]);
    setNewName("");
    setAdding(false);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "#0a0a0a", zIndex: 3000, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "16px 20px", borderBottom: "0.5px solid #1a1a1a", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: 20, padding: 0 }}>←</button>
        <div>
          <div style={{ fontSize: 16, fontWeight: 500, color: "#fff" }}>Familia</div>
          <div style={{ fontSize: 12, color: "#555" }}>Ubicación privada de tus hijos</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
        <div style={{ background: "#1a1600", border: "0.5px solid #FAC77544", borderRadius: 12, padding: 14, marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "#FAC775", lineHeight: 1.6 }}>
            La ubicación de tus hijos es <strong style={{ fontWeight: 500 }}>completamente privada</strong>. Nunca aparece en el mapa público. Solo tú la ves.
          </div>
        </div>

        {circles.map(c => (
          <div key={c.id} style={{ background: "#111", border: "0.5px solid #1e1e1e", borderRadius: 14, padding: 16, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1a1a2a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
                  👤
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: "#fff" }}>{c.child_name}</div>
                  <div style={{ fontSize: 11, color: "#555" }}>
                    {c.lastSeen ? `Visto ${timeAgo(c.lastSeen)}` : "Sin ubicación aún"}
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 20 }}>{c.lat ? (c.safe ? "🟢" : "🔴") : "⚫"}</div>
            </div>

            {c.lat ? (
              <div style={{ background: "#0a1a0a", borderRadius: 8, padding: "8px 12px", fontSize: 12, color: "#52B788" }}>
                📍 Ubicación activa · zona segura
              </div>
            ) : (
              <div style={{ background: "#1a1a1a", borderRadius: 8, padding: "10px 12px" }}>
                <div style={{ fontSize: 12, color: "#555", marginBottom: 6 }}>Comparte este código con {c.child_name}</div>
                <div style={{ fontFamily: "monospace", fontSize: 16, color: "#FAC775", letterSpacing: "0.1em", fontWeight: 500 }}>{c.code}</div>
                <div style={{ fontSize: 11, color: "#444", marginTop: 4 }}>Deben ingresar este código en su app Alerta</div>
              </div>
            )}
          </div>
        ))}

        {adding ? (
          <div style={{ background: "#111", border: "0.5px solid #1e1e1e", borderRadius: 14, padding: 16, marginBottom: 10 }}>
            <div style={{ fontSize: 13, color: "#aaa", marginBottom: 10 }}>Nombre del hijo/a</div>
            <input
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="Ej: Carlos"
              autoFocus
              style={{ width: "100%", background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 14, boxSizing: "border-box", fontFamily: "inherit", marginBottom: 10 }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={addChild} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "#2D6A4F", border: "none", color: "#fff", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Agregar</button>
              <button onClick={() => setAdding(false)} style={{ flex: 1, padding: "10px", borderRadius: 8, background: "transparent", border: "0.5px solid #333", color: "#666", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>Cancelar</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setAdding(true)} style={{ width: "100%", padding: "14px", borderRadius: 12, background: "transparent", border: "0.5px dashed #333", color: "#666", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
            + Agregar hijo/a
          </button>
        )}
      </div>
    </div>
  );
}

// ─── WATCHED ZONES PANEL ──────────────────────────────────────────────────────
function ZonesPanel({ onClose }) {
  const [zones, setZones] = useState([
    { id: "1", label: "Casa de mamá, Petare", lat: 10.4870, lng: -66.8120, radius_km: 2 },
    { id: "2", label: "Barrio El Paraíso, Maracaibo", lat: 10.6545, lng: -71.6237, radius_km: 2 },
  ]);
  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newAddress, setNewAddress] = useState("");

  function addZone() {
    if (!newLabel.trim()) return;
    setZones(prev => [...prev, { id: Date.now().toString(), label: newLabel.trim(), lat: 10.49, lng: -66.88, radius_km: 2 }]);
    setNewLabel(""); setNewAddress(""); setAdding(false);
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

        {zones.map(z => (
          <div key={z.id} style={{ background: "#111", border: "0.5px solid #1e1e1e", borderRadius: 12, padding: 14, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: "#fff", marginBottom: 4 }}>{z.label}</div>
              <div style={{ fontSize: 12, color: "#555" }}>Radio: {z.radius_km}km · Alertas activas</div>
            </div>
            <button onClick={() => setZones(prev => prev.filter(zz => zz.id !== z.id))} style={{ background: "none", border: "none", color: "#444", cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>
        ))}

        {adding ? (
          <div style={{ background: "#111", border: "0.5px solid #1e1e1e", borderRadius: 12, padding: 14, marginBottom: 8 }}>
            <input value={newLabel} onChange={e => setNewLabel(e.target.value)} placeholder='Nombre (ej: "Casa de mamá")' style={{ width: "100%", background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, boxSizing: "border-box", fontFamily: "inherit", marginBottom: 8 }} />
            <input value={newAddress} onChange={e => setNewAddress(e.target.value)} placeholder="Dirección o barrio" style={{ width: "100%", background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 8, padding: "10px 12px", color: "#fff", fontSize: 13, boxSizing: "border-box", fontFamily: "inherit", marginBottom: 10 }} />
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

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]           = useState(() => {
    try { return JSON.parse(localStorage.getItem("alerta_user") || "null"); } catch { return null; }
  });
  const [events, setEvents]       = useState(DEMO_EVENTS);
  const [showReport, setShowReport] = useState(false);
  const [showFamilia, setShowFamilia] = useState(false);
  const [showZones, setShowZones] = useState(false);
  const [activeFilter, setFilter] = useState(null);
  const [newAlert, setNewAlert]   = useState(null);
  const [mapCenter, setMapCenter] = useState(null);

  // Filter events
  const filtered = activeFilter ? events.filter(e => e.event_type === activeFilter) : events;

  // Stats
  const critical = events.filter(e => SEVERITY[e.event_type] === 3).length;

  function handleNewReport(event) {
    setEvents(prev => [event, ...prev]);
    setMapCenter([event.lat, event.lng]);
    // Simulate cluster notification if 3+ same-area reports
    const nearby = events.filter(e =>
      SEVERITY[e.event_type] >= 2 &&
      distanceM(event.lat, event.lng, e.lat, e.lng) < 500 &&
      Date.now() - new Date(e.created_at).getTime() < 600000
    );
    if (nearby.length >= 2) {
      setTimeout(() => {
        setNewAlert({ type: event.event_type, count: nearby.length + 1 });
        setTimeout(() => setNewAlert(null), 5000);
      }, 1500);
    }
  }

  if (!user) return <Onboarding onComplete={setUser} />;

  const cfg = key => EVENT_TYPES.find(e => e.key === key) || EVENT_TYPES[0];

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0a0a0a", position: "relative", fontFamily: "system-ui, -apple-system, sans-serif" }}>

      {/* Map */}
      <MapContainer center={VE_CENTER} zoom={12} style={{ width: "100%", height: "100%" }} zoomControl={false} attributionControl={false}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
        {mapCenter && <MapRecenter center={mapCenter} />}

        {filtered.map(ev => {
          const c = cfg(ev.event_type);
          const r = SEVERITY[ev.event_type] === 3 ? 12 : SEVERITY[ev.event_type] === 2 ? 9 : 6;
          return (
            <CircleMarker key={ev.id} center={[ev.lat, ev.lng]} radius={r}
              pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.75, weight: 1.5 }}>
              <Popup>
                <div style={{ fontFamily: "system-ui", minWidth: 180 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 18 }}>{c.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{c.label}</div>
                      <div style={{ fontSize: 11, color: "#888" }}>{timeAgo(ev.created_at)}</div>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: "#999" }}>{ev.lat.toFixed(4)}, {ev.lng.toFixed(4)}</div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Header */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 1000, padding: "14px 16px", background: "linear-gradient(to bottom, rgba(0,0,0,0.9), transparent)", pointerEvents: "none" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 18 }}>🚨</span>
            <span style={{ fontSize: 17, fontWeight: 600, color: "#fff", letterSpacing: "-0.02em" }}>Alerta</span>
            <span style={{ fontSize: 11, color: "#555", marginLeft: 2 }}>Venezuela</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, pointerEvents: "all" }}>
            {user.role === "parent" && (
              <button onClick={() => setShowFamilia(true)} style={{ background: "#1a1600", border: "0.5px solid #FAC77544", borderRadius: 8, padding: "6px 10px", color: "#FAC775", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
                👨‍👩‍👧 Familia
              </button>
            )}
            <button onClick={() => setShowZones(true)} style={{ background: "#0a1626", border: "0.5px solid #378ADD44", borderRadius: 8, padding: "6px 10px", color: "#378ADD", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
              📍 Zonas
            </button>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ position: "absolute", top: 64, left: "50%", transform: "translateX(-50%)", zIndex: 1000, pointerEvents: "none" }}>
        <div style={{ background: "rgba(10,10,10,0.88)", backdropFilter: "blur(8px)", borderRadius: 20, padding: "5px 14px", border: "0.5px solid #1e1e1e", display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 12, color: critical > 0 ? "#E24B4A" : "#555", fontWeight: critical > 0 ? 500 : 400 }}>
            {critical > 0 ? `🔴 ${critical} crítico${critical !== 1 ? "s" : ""}` : "✓ Sin alertas críticas"}
          </span>
          <span style={{ color: "#222" }}>·</span>
          <span style={{ fontSize: 12, color: "#555" }}>{filtered.length} activos</span>
        </div>
      </div>

      {/* Filter bar */}
      <div style={{ position: "absolute", bottom: 100, left: 0, right: 0, zIndex: 1000, padding: "0 16px", display: "flex", gap: 6, overflowX: "auto" }}>
        <button onClick={() => setFilter(null)} style={{ padding: "6px 12px", borderRadius: 20, fontSize: 12, whiteSpace: "nowrap", cursor: "pointer", border: "none", background: !activeFilter ? "#E24B4A" : "rgba(10,10,10,0.88)", color: !activeFilter ? "#fff" : "#888", fontFamily: "inherit" }}>
          Todos
        </button>
        {EVENT_TYPES.map(et => (
          <button key={et.key} onClick={() => setFilter(et.key === activeFilter ? null : et.key)} style={{ padding: "6px 12px", borderRadius: 20, fontSize: 12, whiteSpace: "nowrap", cursor: "pointer", border: "none", background: activeFilter === et.key ? et.color : "rgba(10,10,10,0.88)", color: activeFilter === et.key ? "#fff" : "#888", fontFamily: "inherit" }}>
            {et.icon} {et.label}
          </button>
        ))}
      </div>

      {/* Report button */}
      <button onClick={() => setShowReport(true)} style={{ position: "absolute", bottom: 32, right: 20, zIndex: 1000, padding: "14px 20px", borderRadius: 16, background: "#E24B4A", color: "#fff", border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 4px 24px rgba(226,75,74,0.35)", display: "flex", alignItems: "center", gap: 8 }}>
        🚨 Reportar
      </button>

      {/* Home zone indicator */}
      {user.address && (
        <div style={{ position: "absolute", bottom: 32, left: 20, zIndex: 1000 }}>
          <div style={{ background: "rgba(10,10,10,0.88)", border: "0.5px solid #1e1e1e", borderRadius: 10, padding: "8px 12px" }}>
            <div style={{ fontSize: 11, color: "#555" }}>Tu zona</div>
            <div style={{ fontSize: 12, color: "#aaa", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.address}</div>
          </div>
        </div>
      )}

      {/* Cluster notification toast */}
      {newAlert && (
        <div style={{ position: "absolute", top: 100, left: "50%", transform: "translateX(-50%)", zIndex: 2000, background: "#1a0808", border: "0.5px solid #E24B4A", borderRadius: 12, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10, whiteSpace: "nowrap", animation: "fadeIn 0.3s ease" }}>
          <span style={{ fontSize: 18 }}>{cfg(newAlert.type).icon}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "#E24B4A" }}>Alerta en tu zona</div>
            <div style={{ fontSize: 12, color: "#888" }}>{newAlert.count} reportes cerca de ti</div>
          </div>
        </div>
      )}

      {/* Panels */}
      {showReport  && <ReportSheet onClose={() => setShowReport(false)} onSubmit={handleNewReport} />}
      {showFamilia && <FamiliaPanel onClose={() => setShowFamilia(false)} />}
      {showZones   && <ZonesPanel onClose={() => setShowZones(false)} />}

      <style>{`
        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from { opacity: 0; transform: translateX(-50%) translateY(-8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        ::-webkit-scrollbar { display: none; }
        .leaflet-container { background: #0a0a0a; }
        .leaflet-popup-content-wrapper { background: #111; border: 0.5px solid #222; border-radius: 12px; box-shadow: none; color: #fff; }
        .leaflet-popup-tip { background: #111; }
        .leaflet-popup-close-button { color: #555 !important; }
        input:focus { outline: none; border-color: #555 !important; }
        button:active { opacity: 0.85; }
      `}</style>
    </div>
  );
}
