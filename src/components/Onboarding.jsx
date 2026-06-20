import { useState } from "react";
import { LocateFixed, Loader2 } from "lucide-react";
import { CITIES } from "../constants.js";

// Custom radar-shield logo mark
function AlertaLogo({ size = 72 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer glow ring */}
      <circle cx="36" cy="36" r="34" fill="#1a0a0a" stroke="#E24B4A" strokeWidth="0.75" strokeOpacity="0.4" />
      {/* Radar arcs */}
      <circle cx="36" cy="36" r="24" stroke="#E24B4A" strokeWidth="0.6" strokeOpacity="0.25" fill="none" />
      <circle cx="36" cy="36" r="16" stroke="#E24B4A" strokeWidth="0.6" strokeOpacity="0.35" fill="none" />
      <circle cx="36" cy="36" r="8"  stroke="#E24B4A" strokeWidth="0.6" strokeOpacity="0.5"  fill="none" />
      {/* Cross-hairs */}
      <line x1="36" y1="12" x2="36" y2="60" stroke="#E24B4A" strokeWidth="0.5" strokeOpacity="0.2" />
      <line x1="12" y1="36" x2="60" y2="36" stroke="#E24B4A" strokeWidth="0.5" strokeOpacity="0.2" />
      {/* Radar sweep (static slice) */}
      <path d="M36 36 L56 22 A24 24 0 0 1 58 36 Z" fill="url(#sweep)" opacity="0.35" />
      {/* Center dot */}
      <circle cx="36" cy="36" r="3.5" fill="#E24B4A" />
      {/* Blip */}
      <circle cx="50" cy="26" r="2.5" fill="#E24B4A" opacity="0.9" />
      <circle cx="50" cy="26" r="5"   fill="#E24B4A" opacity="0.2" />
      <defs>
        <radialGradient id="sweep" cx="36" cy="36" r="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E24B4A" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#E24B4A" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

const ROLES = [
  { key: "resident", icon: "🏠", label: "Vivo en Venezuela",    sub: "Quiero saber qué pasa en mi zona" },
  { key: "diaspora", icon: "✈️", label: "Soy de la diáspora",   sub: "Quiero monitorear zonas en Venezuela" },
  { key: "parent",   icon: "👨‍👩‍👧", label: "Soy padre / madre", sub: "Quiero rastrear a mis hijos también" },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep]         = useState(0);
  const [city, setCity]         = useState("");
  const [address, setAddress]   = useState("");
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState("");
  const [role, setRole]         = useState("resident");

  function useGPS() {
    if (!navigator.geolocation) {
      setGpsError("Tu navegador no soporta geolocalización.");
      return;
    }
    setLocating(true);
    setGpsError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setAddress(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`);
        setStep(3);
      },
      (err) => {
        setLocating(false);
        if (err.code === 1) setGpsError("Permiso denegado. Activa la ubicación en tu navegador.");
        else if (err.code === 2) setGpsError("No se pudo determinar tu ubicación. Intenta de nuevo.");
        else setGpsError("Tiempo agotado. Intenta de nuevo o escribe tu barrio.");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  function finish() {
    const userData = { city, address, role, notificationsEnabled: true };
    localStorage.setItem("alerta_user", JSON.stringify(userData));
    onComplete(userData);
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: "#080610", display: "flex", flexDirection: "column", zIndex: 9999, fontFamily: "'SF Pro Display', 'Inter', system-ui, -apple-system, sans-serif" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "32px 28px", maxWidth: 460, margin: "0 auto", width: "100%" }}>

        {/* ── STEP 0: Welcome ── */}
        {step === 0 && (
          <div>
            <div style={{ marginBottom: 40, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <AlertaLogo size={72} />
              <div style={{ marginTop: 24 }}>
                <div style={{ fontSize: 34, fontWeight: 700, color: "#fff", letterSpacing: "-0.04em", lineHeight: 1.1 }}>
                  Alerta
                </div>
                <div style={{ fontSize: 12, color: "#E24B4A", fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", marginTop: 4 }}>
                  by Tierra AI
                </div>
              </div>
              <div style={{ fontSize: 15, color: "#8a84a0", lineHeight: 1.7, marginTop: 20, fontWeight: 400 }}>
                El mapa de seguridad ciudadana de Venezuela.<br />
                Reporta en un tap. Recibe alertas en tu zona.
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontSize: 11, color: "#4a4060", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600, marginBottom: 4 }}>
                ¿Cómo usarás la app?
              </div>
              {ROLES.map((r) => (
                <button key={r.key} onClick={() => { setRole(r.key); setStep(1); }} style={{
                  background: "#12101e", border: "0.5px solid #2a2535",
                  borderRadius: 14, padding: "14px 16px", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 14, textAlign: "left",
                  transition: "border-color 0.15s",
                }}>
                  <span style={{ fontSize: 22 }}>{r.icon}</span>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: "#e8e0f0", letterSpacing: "-0.01em" }}>{r.label}</div>
                    <div style={{ fontSize: 12, color: "#6b6080", marginTop: 2 }}>{r.sub}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 1: City ── */}
        {step === 1 && (
          <div>
            <button onClick={() => setStep(0)} style={{ background: "none", border: "none", color: "#6b6080", cursor: "pointer", fontSize: 13, marginBottom: 28, padding: 0, fontFamily: "inherit" }}>← Volver</button>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#e8e0f0", marginBottom: 6, letterSpacing: "-0.03em" }}>¿En qué ciudad?</div>
            <div style={{ fontSize: 13, color: "#6b6080", marginBottom: 28, lineHeight: 1.6 }}>
              {role === "diaspora" ? "La ciudad que quieres monitorear" : "Tu ciudad de residencia"}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {CITIES.map((c) => (
                <button key={c} onClick={() => { setCity(c); setStep(2); }} style={{
                  background: "#12101e", border: "0.5px solid #2a2535", borderRadius: 12,
                  padding: "13px 12px", color: "#c8c0d8", fontSize: 13, fontWeight: 500,
                  cursor: "pointer", textAlign: "left", fontFamily: "inherit",
                  letterSpacing: "-0.01em",
                }}>{c}</button>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 2: Address ── */}
        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)} style={{ background: "none", border: "none", color: "#6b6080", cursor: "pointer", fontSize: 13, marginBottom: 28, padding: 0, fontFamily: "inherit" }}>← Volver</button>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#e8e0f0", marginBottom: 6, letterSpacing: "-0.03em" }}>Tu dirección en {city}</div>
            <div style={{ fontSize: 13, color: "#6b6080", marginBottom: 28, lineHeight: 1.6 }}>
              Solo para enviarte alertas cercanas. No se comparte con nadie.
            </div>

            {/* GPS button */}
            <button onClick={useGPS} disabled={locating} style={{
              width: "100%", padding: "14px 16px", borderRadius: 13, marginBottom: 4,
              background: locating ? "#0f1a14" : "#122418",
              border: `0.5px solid ${locating ? "#2D6A4F88" : "#2D6A4F"}`,
              color: locating ? "#2D6A4F" : "#52B788",
              fontSize: 14, fontWeight: 500, cursor: locating ? "not-allowed" : "pointer",
              fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              transition: "all 0.2s",
            }}>
              {locating
                ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Obteniendo ubicación...</>
                : <><LocateFixed size={16} /> Usar mi ubicación actual</>
              }
            </button>

            {gpsError && (
              <div style={{ fontSize: 12, color: "#E24B4A", marginBottom: 12, padding: "8px 12px", background: "#1a0808", borderRadius: 8, lineHeight: 1.5 }}>
                {gpsError}
              </div>
            )}

            <div style={{ color: "#2a2535", fontSize: 12, textAlign: "center", margin: "14px 0" }}>— o escribe tu barrio —</div>

            <input
              value={address}
              onChange={(e) => { setAddress(e.target.value); setGpsError(""); }}
              placeholder="Ej: Altamira, Caracas"
              style={{
                width: "100%", background: "#12101e", border: "0.5px solid #2a2535",
                borderRadius: 12, padding: "13px 14px", color: "#e8e0f0",
                fontSize: 14, boxSizing: "border-box", fontFamily: "inherit",
                letterSpacing: "-0.01em",
              }}
            />
            <button
              onClick={() => setStep(3)}
              disabled={!address.trim()}
              style={{
                width: "100%", marginTop: 12, padding: "14px", borderRadius: 13,
                background: address.trim() ? "#E24B4A" : "#1a1626",
                border: "none", color: address.trim() ? "#fff" : "#3a3050",
                fontSize: 14, fontWeight: 600, cursor: address.trim() ? "pointer" : "not-allowed",
                fontFamily: "inherit", letterSpacing: "-0.01em", transition: "all 0.2s",
              }}>
              Continuar →
            </button>
          </div>
        )}

        {/* ── STEP 3: Notifications ── */}
        {step === 3 && (
          <div>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#12101e", border: "0.5px solid #2a2535", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, marginBottom: 24 }}>🔔</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: "#e8e0f0", marginBottom: 8, letterSpacing: "-0.03em" }}>Activar notificaciones</div>
            <div style={{ fontSize: 14, color: "#6b6080", marginBottom: 32, lineHeight: 1.7 }}>
              Cuando 3 o más personas reporten un incidente cerca de ti, te avisamos de inmediato. Sin ellas, la app funciona pero no puedes recibir alertas.
            </div>

            {role === "parent" && (
              <div style={{ background: "#1a1600", border: "0.5px solid #FAC77544", borderRadius: 12, padding: 16, marginBottom: 20 }}>
                <div style={{ fontSize: 13, color: "#FAC775", fontWeight: 600, marginBottom: 5 }}>👨‍👩‍👧 Modo Familia</div>
                <div style={{ fontSize: 12, color: "#a08040", lineHeight: 1.6 }}>Después, podrás agregar a tus hijos a tu círculo familiar para rastrear su ubicación de forma privada.</div>
              </div>
            )}

            <button onClick={finish} style={{
              width: "100%", padding: "14px", borderRadius: 13, marginBottom: 10,
              background: "#E24B4A", border: "none", color: "#fff",
              fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", letterSpacing: "-0.01em",
            }}>
              Activar notificaciones
            </button>
            <button onClick={finish} style={{
              width: "100%", padding: "14px", borderRadius: 13,
              background: "transparent", border: "0.5px solid #2a2535",
              color: "#4a4060", fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            }}>
              Ahora no
            </button>
          </div>
        )}
      </div>

      {/* Step dots */}
      <div style={{ padding: "0 28px 40px", display: "flex", gap: 6, justifyContent: "center" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: i === step ? 22 : 6, height: 6, borderRadius: 3, background: i === step ? "#E24B4A" : "#2a2535", transition: "all 0.25s ease" }} />
        ))}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
