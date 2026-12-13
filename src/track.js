// Tudo que muda do quiz (link, preço) e tudo que conversa com Supabase / Pixel fica aqui.
import { createClient } from "@supabase/supabase-js";

// ===== EDITE AQUI =====
export const CHECKOUT = "https://pay.cakto.com.br/3bm83zd_1435255";
export const PRECO = "49,90";
// ======================

const env = import.meta.env;
const sb = env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
  ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: false } })
  : null;
if (!sb) console.warn("[quiz] Supabase não configurado (.env). O quiz funciona, mas não salva dados.");

// id único dessa visita (ajuda a juntar eventos e lead da mesma pessoa)
function sid() {
  try {
    let v = sessionStorage.getItem("tq_sid");
    if (!v) { v = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)); sessionStorage.setItem("tq_sid", v); }
    return v;
  } catch (e) { return "sem-storage"; }
}

// utm_source, utm_campaign etc. que vieram no link do anúncio
function utms() {
  const out = {}, p = new URLSearchParams(location.search);
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck", "fbclid"].forEach(k => { if (p.get(k)) out[k] = p.get(k); });
  try {
    if (Object.keys(out).length) sessionStorage.setItem("tq_utm", JSON.stringify(out));
    else return JSON.parse(sessionStorage.getItem("tq_utm") || "{}");
  } catch (e) {}
  return out;
}

// manda os mesmos utm pro checkout da Cakto (pra você saber de qual anúncio veio a venda)
export function checkoutUrl() {
  const u = new URL(CHECKOUT);
  Object.entries(utms()).forEach(([k, v]) => u.searchParams.set(k, v));
  return u.toString();
}

export function track(event, step, meta) {
  if (!sb) return;
  const m = Object.assign({}, meta || {});
  if ((event === "step" && step === 0) || event === "checkout_click") m.utm = utms();
  sb.from("quiz_events").insert({ session_id: sid(), event, step: step ?? null, meta: m })
    .then(({ error }) => { if (error) console.warn("[quiz] evento:", error.message); });
}

export function saveLead(d) {
  if (!sb) return;
  sb.from("quiz_leads").insert({
    session_id: sid(), nome: d.nome, whatsapp: d.whatsapp, whatsapp_optin: d.whatsapp_optin,
    nivel: d.nivel, indice: d.indice, potencial: d.potencial, respostas: d.respostas,
    utm: utms(), user_agent: navigator.userAgent.slice(0, 300)
  }).then(({ error }) => { if (error) console.warn("[quiz] lead:", error.message); });
}

// Meta Pixel: só liga se você colocar o ID no .env (VITE_META_PIXEL_ID)
const PIXEL = env.VITE_META_PIXEL_ID;
if (PIXEL) {
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  window.fbq("init", PIXEL); window.fbq("track", "PageView");
}
export function pixel(name) { if (PIXEL && window.fbq) window.fbq("track", name); }
