export const VE_CENTER = [10.4880, -66.8791]; // Caracas

export const EVENT_TYPES = [
  { key: "robo",       label: "Robo",         icon: "🚨", color: "#E24B4A", bg: "#2a1010" },
  { key: "tiroteo",    label: "Tiroteo",       icon: "🔴", color: "#C0392B", bg: "#250d0d" },
  { key: "secuestro",  label: "Secuestro",     icon: "⚠️", color: "#A32D2D", bg: "#1e0a0a" },
  { key: "accidente",  label: "Accidente",     icon: "🚗", color: "#EF9F27", bg: "#261a06" },
  { key: "protesta",   label: "Vía bloqueada", icon: "🚧", color: "#BA7517", bg: "#1f1505" },
  { key: "falla_luz",  label: "Sin luz",       icon: "⚡", color: "#7F77DD", bg: "#130f2a" },
  { key: "falla_agua", label: "Sin agua",      icon: "💧", color: "#378ADD", bg: "#0a1626" },
];

export const SEVERITY = {
  robo: 3, tiroteo: 3, secuestro: 3,
  accidente: 2, protesta: 2,
  falla_luz: 1, falla_agua: 1,
};

export const SEVERITY_LABEL = {
  3: "Crítico",
  2: "Advertencia",
  1: "Info",
};

export const SEVERITY_COLOR = {
  3: { bg: "#3a1010", text: "#E24B4A", border: "#E24B4A44" },
  2: { bg: "#2a1e06", text: "#EF9F27", border: "#EF9F2744" },
  1: { bg: "#0a1626", text: "#378ADD", border: "#378ADD44" },
};

export const CITIES = [
  "Caracas", "Maracaibo", "Valencia", "Barquisimeto",
  "Maracay", "Ciudad Guayana", "Barcelona", "Maturín", "Otra",
];

export const EVENT_DESCRIPTION = {
  robo:       "Robo reportado en la zona",
  tiroteo:    "Tiroteo activo",
  secuestro:  "Secuestro reportado",
  accidente:  "Accidente vial",
  protesta:   "Vía bloqueada",
  falla_luz:  "Corte eléctrico",
  falla_agua: "Falla en el servicio de agua",
};

export const DEMO_EVENTS = [
  { id: "1", event_type: "tiroteo",    lat: 10.4880, lng: -66.8791, street: "Av. Libertador", dist_km: 0.3, created_at: new Date(Date.now() -  2 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "2", event_type: "accidente",  lat: 10.4820, lng: -66.8850, street: "Autopista Prados del Este", dist_km: 0.8, created_at: new Date(Date.now() -  7 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "3", event_type: "robo",       lat: 10.4855, lng: -66.8810, street: "Av. Francisco de Miranda", dist_km: 1.1, created_at: new Date(Date.now() - 14 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "4", event_type: "falla_agua", lat: 10.5010, lng: -66.9100, street: "Calle El Bosque", dist_km: 1.6, created_at: new Date(Date.now() - 31 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "5", event_type: "falla_luz",  lat: 10.4660, lng: -66.8600, street: "Av. Sucre", dist_km: 2.0, created_at: new Date(Date.now() - 45 * 60000).toISOString(), expires_at: new Date(Date.now() + 5 * 3600000).toISOString() },
  { id: "6", event_type: "protesta",   lat: 10.4865, lng: -66.8795, street: "Calle Real de Chacao", dist_km: 2.4, created_at: new Date(Date.now() - 60 * 60000).toISOString(), expires_at: new Date(Date.now() + 4 * 3600000).toISOString() },
  { id: "7", event_type: "secuestro",  lat: 10.5200, lng: -66.9300, street: "Av. Principal de Los Ruices", dist_km: 3.1, created_at: new Date(Date.now() - 90 * 60000).toISOString(), expires_at: new Date(Date.now() + 3 * 3600000).toISOString() },
];
