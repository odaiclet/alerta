import { useState, useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { Map, User, HeartHandshake } from "lucide-react";
import { supabase, hasSupabaseConfig } from "./lib/supabase.js";
import {
  VE_CENTER, EVENT_TYPES, SEVERITY, SEVERITY_LABEL, SEVERITY_COLOR,
  DEMO_EVENTS, EVENT_DESCRIPTION,
} from "./constants.js";
import { timeAgo, distanceM, getEventConfig } from "./utils.js";
import Onboarding from "./components/Onboarding.jsx";
import ReportSheet from "./components/ReportSheet.jsx";
import FamiliaPanel from "./components/FamiliaPanel.jsx";

function MapRecenter({ center }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, 14, { animate: true }); }, [center]);
  return null;
}

const DEMO_FAMILIA = [
  { id: "1", child_name: "Carlos", safe: true,  online: true },
  { id: "2", child_name: "María",  safe: true,  online: true },
];

function AlertCard({ ev }) {
  const cfg   = getEventConfig(ev.event_type, EVENT_TYPES);
  const sev   = SEVERITY[ev.event_type];
  const sc    = SEVERITY_COLOR[sev];
  const label = SEVERITY_LABEL[sev];
  const desc  = EVENT_DESCRIPTION[ev.event_type];
  const dist  = ev.dist_km != null ? `${ev.dist_km} km` : null;

  return (
    <div style={{
      background: "#16131f", border: "0.5px solid #2a2535",
      borderRadius: 16, padding: "14px 16px", marginBottom: 8,
      display: "flex", alignItems: "flex-start", gap: 14,
    }}>
      {/* Icon */}
      <div style={{
        width: 40, height: 40, borderRadius: 10, flexShrink: 0, marginTop: 2,
        background: cfg.bg, border: `0.5px solid ${cfg.color}44`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
      }}>
        {cfg.icon}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: "#e8e0f0", marginBottom: 3, lineHeight: 1.3 }}>
          {desc}
        </div>
        <div style={{ fontSize: 12, color: "#6b6080", display: "flex", alignItems: "center", gap: 4 }}>
          {dist && <span>{dist}</span>}
          {dist && ev.street && <span>·</span>}
          {ev.street && <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ev.street}</span>}
        </div>
      </div>

      {/* Right: time + badge */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0 }}>
        <div style={{ fontSize: 11, color: "#6b6080", whiteSpace: "nowrap" }}>{timeAgo(ev.created_at)}</div>
        <div style={{
          fontSize: 11, fontWeight: 500, padding: "3px 8px", borderRadius: 20,
          background: sc.bg, color: sc.text, border: `0.5px solid ${sc.border}`,
          whiteSpace: "nowrap",
        }}>
          {label}
        </div>
      </div>
    </div>
  );
}

function MapTab({ events, user, onReport, mapCenter }) {
  const critical  = events.filter((e) => SEVERITY[e.event_type] === 3).length;
  const warning   = events.filter((e) => SEVERITY[e.event_type] === 2).length;
  const recent    = [...events].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Map */}
      <div style={{ flex: "0 0 52%", position: "relative" }}>
        <MapContainer
          center={VE_CENTER} zoom={14}
          style={{ width: "100%", height: "100%" }}
          zoomControl={false} attributionControl={false}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          {mapCenter && <MapRecenter center={mapCenter} />}
          {events.map((ev) => {
            const c = getEventConfig(ev.event_type, EVENT_TYPES);
            const r = SEVERITY[ev.event_type] === 3 ? 11 : SEVERITY[ev.event_type] === 2 ? 8 : 5;
            return (
              <CircleMarker key={ev.id} center={[ev.lat, ev.lng]} radius={r}
                pathOptions={{ color: c.color, fillColor: c.color, fillOpacity: 0.8, weight: 1.5 }}>
                <Popup>
                  <div style={{ fontFamily: "system-ui", minWidth: 160 }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{EVENT_DESCRIPTION[ev.event_type]}</div>
                    <div style={{ fontSize: 11, color: "#888", marginTop: 4 }}>{timeAgo(ev.created_at)}</div>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Your area pill — top left */}
        <div style={{ position: "absolute", top: 14, left: 14, zIndex: 1000 }}>
          <div style={{
            background: "rgba(18,15,28,0.92)", backdropFilter: "blur(8px)",
            border: "0.5px solid #2a2535", borderRadius: 20,
            padding: "8px 14px", display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#52B788", flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 10, color: "#6b6080", lineHeight: 1 }}>Tu zona</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#e8e0f0", lineHeight: 1.3 }}>
                {user?.city || "Caracas"}
              </div>
            </div>
          </div>
        </div>

        {/* Stats pills — bottom left of map */}
        <div style={{ position: "absolute", bottom: 14, left: 14, zIndex: 1000, display: "flex", gap: 6 }}>
          {critical > 0 && (
            <div style={{ background: "rgba(18,15,28,0.92)", backdropFilter: "blur(8px)", border: "0.5px solid #E24B4A44", borderRadius: 20, padding: "5px 12px", display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#E24B4A" }} />
              <span style={{ fontSize: 12, color: "#E24B4A", fontWeight: 500 }}>{critical} crítico{critical !== 1 ? "s" : ""}</span>
            </div>
          )}
          {warning > 0 && (
            <div style={{ background: "rgba(18,15,28,0.92)", backdropFilter: "blur(8px)", border: "0.5px solid #EF9F2744", borderRadius: 20, padding: "5px 12px", display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#EF9F27" }} />
              <span style={{ fontSize: 12, color: "#EF9F27", fontWeight: 500 }}>{warning} advertencia{warning !== 1 ? "s" : ""}</span>
            </div>
          )}
        </div>

        {/* FAB report button — bottom right of map */}
        <button onClick={onReport} style={{
          position: "absolute", bottom: 14, right: 14, zIndex: 1000,
          width: 54, height: 54, borderRadius: "50%",
          background: "#6c4fa3", border: "none",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", boxShadow: "0 4px 20px rgba(108,79,163,0.45)",
          fontSize: 22,
        }}>
          🚨
        </button>
      </div>

      {/* Bottom sheet */}
      <div style={{
        flex: 1, background: "#0f0d18",
        borderRadius: "20px 20px 0 0",
        overflow: "hidden", display: "flex", flexDirection: "column",
        borderTop: "0.5px solid #2a2535",
      }}>
        {/* Drag handle */}
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px" }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: "#2a2535" }} />
        </div>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 20px 12px" }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#e8e0f0" }}>Alertas cercanas</div>
          <button style={{ background: "none", border: "none", color: "#7f77dd", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>
            Ver todas
          </button>
        </div>

        {/* Alert list */}
        <div style={{ flex: 1, overflowY: "auto", padding: "0 16px 8px" }}>
          {recent.map((ev) => <AlertCard key={ev.id} ev={ev} />)}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("alerta_user") || "null"); } catch { return null; }
  });
  const [events, setEvents]         = useState(DEMO_EVENTS);
  const [activeTab, setActiveTab]   = useState("map");
  const [showReport, setShowReport] = useState(false);
  const [mapCenter, setMapCenter]   = useState(null);

  const allFamilySafe = DEMO_FAMILIA.every((m) => m.safe && m.online);

  useEffect(() => {
    if (!hasSupabaseConfig || !supabase) return;
    supabase
      .from("events")
      .select("*")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .then(({ data }) => { if (data?.length) setEvents(data); });

    const channel = supabase
      .channel("events")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "events" }, ({ new: ev }) => {
        setEvents((prev) => [ev, ...prev]);
      })
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, []);

  function handleNewReport(event) {
    setEvents((prev) => [event, ...prev]);
    setMapCenter([event.lat, event.lng]);
  }

  if (!user) return <Onboarding onComplete={setUser} />;

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#0f0d18", display: "flex", flexDirection: "column", fontFamily: "system-ui, -apple-system, sans-serif", overflow: "hidden" }}>

      {/* Tab content */}
      {activeTab === "map" && (
        <MapTab events={events} user={user} onReport={() => setShowReport(true)} mapCenter={mapCenter} />
      )}

      {activeTab === "familia" && (
        <div style={{ flex: 1, overflow: "hidden" }}>
          <FamiliaPanel onClose={() => setActiveTab("map")} embedded />
        </div>
      )}

      {activeTab === "profile" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
          <div style={{ fontSize: 48 }}>👤</div>
          <div style={{ fontSize: 16, color: "#e8e0f0", fontWeight: 500 }}>{user.city || "Caracas"}</div>
          <div style={{ fontSize: 13, color: "#6b6080" }}>{user.role === "parent" ? "Padre / Madre" : user.role === "diaspora" ? "Diáspora" : "Residente"}</div>
          <button
            onClick={() => { localStorage.removeItem("alerta_user"); setUser(null); }}
            style={{ marginTop: 24, padding: "10px 20px", borderRadius: 10, background: "transparent", border: "0.5px solid #2a2535", color: "#6b6080", fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}
          >
            Cerrar sesión
          </button>
        </div>
      )}

      {/* Bottom nav */}
      <div style={{
        height: 64, background: "#0a0812",
        borderTop: "0.5px solid #1e1a2e",
        display: "flex", alignItems: "center",
        flexShrink: 0,
      }}>
        {[
          {
            key: "map",
            icon: <Map size={22} />,
            label: "Mapa",
          },
          {
            key: "familia",
            icon: (
              <div style={{ position: "relative", display: "inline-flex" }}>
                <HeartHandshake size={22} />
                {allFamilySafe && (
                  <div style={{
                    position: "absolute", top: -2, right: -3,
                    width: 8, height: 8, borderRadius: "50%",
                    background: "#52B788", border: "1.5px solid #0a0812",
                  }} />
                )}
              </div>
            ),
            label: "Familia",
          },
          {
            key: "profile",
            icon: <User size={22} />,
            label: "Perfil",
          },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                flex: 1, height: "100%", background: "none", border: "none",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 4, cursor: "pointer", fontFamily: "inherit",
                color: active ? "#c4b5fd" : "#4a4060",
              }}
            >
              <div style={{
                padding: "6px 16px", borderRadius: 12,
                background: active ? "#2a1f44" : "transparent",
                transition: "background 0.15s",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {tab.icon}
              </div>
              <span style={{ fontSize: 11, fontWeight: active ? 500 : 400 }}>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {showReport && <ReportSheet onClose={() => setShowReport(false)} onSubmit={handleNewReport} />}

      <style>{`
        @keyframes spin   { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { display: none; }
        .leaflet-container { background: #0f0d18; }
        .leaflet-popup-content-wrapper { background: #16131f; border: 0.5px solid #2a2535; border-radius: 12px; box-shadow: none; color: #e8e0f0; }
        .leaflet-popup-tip { background: #16131f; }
        .leaflet-popup-close-button { color: #6b6080 !important; }
        input:focus { outline: none; border-color: #555 !important; }
        button:active { opacity: 0.85; }
      `}</style>
    </div>
  );
}
