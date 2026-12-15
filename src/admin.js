import "./admin.css";
import { createClient } from "@supabase/supabase-js";
import { STEP_NAMES, Q_TITLES, VAL } from "./labels.js";

const env = import.meta.env;
const root = document.getElementById("root");
const sb = env.VITE_SUPABASE_URL && env.VITE_SUPABASE_ANON_KEY
  ? createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pct = (a, b) => b > 0 ? Math.round(a / b * 1000) / 10 : 0;
const fp = x => (Number.isInteger(x) ? x : x.toFixed(1).replace(".", ",")) + "%";
const logo = '<div class="logo"><span class="t">TITÃ.</span><span class="p">CENTRAL</span></div>';

let state = { period: "7", stats: null, leads: [], q: "", open: null, at: null, timer: null };

/* ---------- período ---------- */
function range() {
  const now = new Date(), sod = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (state.period === "hoje") return sod;
  if (state.period === "7") return new Date(sod.getTime() - 6 * 864e5);
  if (state.period === "30") return new Date(sod.getTime() - 29 * 864e5);
  return null;
}

/* ---------- login ---------- */
function loginView(msg) {
  clearInterval(state.timer);
  root.innerHTML = `<div class="login"><form id="lf">${logo}
    <h1>Central do Protocolo Titã</h1><p>Acesso só para administradores.</p>
    <div class="fld"><label for="em">E-mail</label><input id="em" type="email" autocomplete="username" required></div>
    <div class="fld"><label for="pw">Senha</label><input id="pw" type="password" autocomplete="current-password" required></div>
    <button class="btn" id="bt">Entrar</button><div class="err" id="er">${esc(msg || "")}</div></form></div>`;
  if (!sb) { document.getElementById("er").textContent = "Supabase não configurado (.env)."; return; }
  document.getElementById("lf").onsubmit = async e => {
    e.preventDefault();
    const bt = document.getElementById("bt"), er = document.getElementById("er"); bt.disabled = true; er.textContent = "";
    const { error } = await sb.auth.signInWithPassword({ email: document.getElementById("em").value.trim(), password: document.getElementById("pw").value });
    if (error) { er.textContent = "E-mail ou senha incorretos."; bt.disabled = false; return; }
    start();
  };
}

/* ---------- dados ---------- */
async function load() {
  const from = range();
  const [s, l] = await Promise.all([
    sb.rpc("quiz_admin_stats", { p_from: from ? from.toISOString() : null, p_to: null }),
    (() => { let q = sb.from("quiz_leads").select("*").order("created_at", { ascending: false }).limit(500); if (from) q = q.gte("created_at", from.toISOString()); return q; })()
  ]);
  if (s.error) throw s.error;
  state.stats = s.data; state.leads = l.data || []; state.at = new Date();
}
async function start() {
  const { data } = await sb.auth.getSession();
  if (!data.session) return loginView();
  try { await load(); }
  catch (e) {
    if (e.code === "42501" || /permiss/i.test(e.message || "")) { await sb.auth.signOut(); return loginView("Esse e-mail não tem permissão de admin."); }
    root.innerHTML = `<div class="login"><div class="card" style="max-width:480px"><h2>Não deu pra carregar</h2><p class="sub" style="margin-top:8px">${esc(e.message || e)}<br><br>Confira se você rodou o <b>admin.sql</b> no Supabase.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div></div>`; return;
  }
  dash();
  clearInterval(state.timer);
  state.timer = setInterval(async () => { try { await load(); dash(true); } catch (e) {} }, 30000);
}

/* ---------- painel ---------- */
function dash(keepScroll) {
  const y = scrollY, S = state.stats, T = S.totals;
  const stepN = {}; S.steps.forEach(x => stepN[x.step] = x.n);
  const V = T.visitors || 0, n = i => stepN[i] || 0;

  const kpi = (k, v, s, cls) => `<div class="card kpi ${cls || ""}"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  const kpis = [
    kpi("Acessos", V, `pessoas que abriram o quiz`),
    kpi("Iniciaram", n(1), `<b>${fp(pct(n(1), V))}</b> dos acessos`),
    kpi("Terminaram o quiz", T.leads, `<b>${fp(pct(T.leads, V))}</b> dos acessos${T.leads_whatsapp ? ` · ${T.leads_whatsapp} deixaram WhatsApp (antes)` : ""}`),
    kpi("Viram o resultado", n(21), `<b>${fp(pct(n(21), V))}</b> dos acessos`),
    kpi("Viram a oferta", n(22), `<b>${fp(pct(n(22), V))}</b> dos acessos`),
    kpi("Clicaram no checkout", T.clicks, `<b>${fp(pct(T.clicks, V))}</b> dos acessos · <b>${fp(pct(T.clicks, n(22)))}</b> de quem viu a oferta`, "y")
  ].join("");

  /* funil */
  const SKIP = 19, pv = i => (i - 1 === SKIP ? i - 2 : i - 1);
  let worst = { i: -1, d: 0 };
  for (let i = 1; i <= 22; i++) { if (i === SKIP) continue; const p = n(pv(i)); if (p >= 5) { const d = (p - n(i)) / p; if (d > worst.d) worst = { i, d }; } }
  const rows = STEP_NAMES.map((nm, i) => {
    if (i === SKIP) return "";
    const drop = i > 0 && n(pv(i)) > 0 ? Math.round((n(pv(i)) - n(i)) / n(pv(i)) * 100) : null;
    const cls = i === worst.i ? "worst" : drop !== null && drop >= 15 ? "bad" : "";
    return `<div class="fr ${i === worst.i ? "mark" : ""}"><span class="n0">${i}</span><span class="nm" title="${esc(nm)}">${esc(nm)}</span>
      <span class="tr"><i style="width:${V ? n(i) / V * 100 : 0}%"></i></span><span class="num">${n(i)}</span><span class="pc">${fp(pct(n(i), V))}</span>
      <span class="dr ${cls}">${drop === null ? "" : "−" + drop + "%"}</span></div>`;
  }).join("");
  const garg = worst.i > 0
    ? `<div class="gargalo">Maior saída: entre <b>${esc(STEP_NAMES[pv(worst.i)])}</b> e <b>${esc(STEP_NAMES[worst.i])}</b>. Perdeu <b>${n(pv(worst.i)) - n(worst.i)} pessoas (−${Math.round(worst.d * 100)}%)</b> nessa passagem. Vale olhar essa tela primeiro.</div>` : "";

  /* diário */
  const D = S.daily, mx = Math.max(1, ...D.map(d => d.visitors), ...D.map(d => d.leads));
  const bw = Math.max(6, Math.min(22, 560 / Math.max(1, D.length) / 3.4)), gap = 560 / Math.max(1, D.length);
  const bars = D.map((d, i) => {
    const x = 50 + i * gap + gap / 2 - bw * 1.5, h = v => v / mx * 150, lab = d.day.slice(8, 10) + "/" + d.day.slice(5, 7);
    return `<g><title>${lab}: ${d.visitors} acessos, ${d.leads} terminaram, ${d.clicks} cliques</title>
     <rect x="${x}" y="${170 - h(d.visitors)}" width="${bw}" height="${h(d.visitors)}" rx="3" fill="#fff"/>
     <rect x="${x + bw + 2}" y="${170 - h(d.leads)}" width="${bw}" height="${h(d.leads)}" rx="3" fill="#FFD60A"/>
     <rect x="${x + 2 * bw + 4}" y="${170 - h(d.clicks)}" width="${bw}" height="${h(d.clicks)}" rx="3" fill="#8a8a8a"/>
     <text x="${50 + i * gap + gap / 2}" y="190" fill="#9a9a9a" font-size="10.5" text-anchor="middle">${lab}</text></g>`;
  }).join("");
  const grid = [0, .5, 1].map(f => `<line x1="44" x2="620" y1="${170 - f * 150}" y2="${170 - f * 150}" stroke="rgba(255,255,255,.08)"/><text x="38" y="${174 - f * 150}" fill="#777" font-size="10" text-anchor="end">${Math.round(mx * f)}</text>`).join("");
  const daily = D.length ? `<svg class="chart" viewBox="0 0 640 200">${grid}${bars}</svg>
    <div class="lg"><span style="--c:#fff">Acessos</span><span style="--c:#FFD60A">Contatos</span><span style="--c:#8a8a8a">Cliques no checkout</span></div>` : `<div class="empty">Sem dados nesse período.</div>`;

  /* origens */
  const org = S.origins.length ? `<div class="tw"><table><tr><th>Origem</th><th class="r">Acessos</th><th class="r">Terminaram</th><th class="r">% terminou</th><th class="r">Cliques</th><th class="r">% clique</th></tr>` +
    S.origins.map(o => `<tr><td><b>${esc(o.src)}</b>${o.camp !== "-" ? `<br><span style="color:#888;font-size:12px">${esc(o.camp)}</span>` : ""}</td><td class="r">${o.visitors}</td><td class="r">${o.leads}</td><td class="r">${fp(pct(o.leads, o.visitors))}</td><td class="r">${o.clicks}</td><td class="r">${fp(pct(o.clicks, o.visitors))}</td></tr>`).join("") + `</table></div>` : `<div class="empty">Sem dados nesse período.</div>`;

  /* perfil */
  const by = {}; S.answers.forEach(a => (by[a.q] = by[a.q] || []).push(a));
  const prof = ["nivel", "obj", "area", "idade", "corpo", "exp", "tentou", "local", "dias", "tempo", "alim", "obst", "comp"].filter(q => by[q]).map(q => {
    const L = by[q].sort((a, b) => b.n - a.n);
    return `<div class="pq"><h3>${Q_TITLES[q]}</h3>${L.map(a => `<div class="pb"><span>${esc((VAL[q] || {})[a.val] || a.val)}</span><em>${fp(pct(a.n, T.leads))} <span style="color:#777;font-weight:400">(${a.n})</span></em><div class="t"><i style="width:${pct(a.n, T.leads)}%"></i></div></div>`).join("")}</div>`;
  }).join("");

  /* leads */
  const q = state.q.toLowerCase(), LL = state.leads.filter(l => !q || (l.nome || "").toLowerCase().includes(q) || (l.whatsapp || "").includes(q) || JSON.stringify(l.utm || {}).toLowerCase().includes(q));
  const fmt = d => new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
  const lrows = LL.map(l => {
    const dg = (l.whatsapp || "").replace(/\D/g, ""), r = l.respostas || {};
    const det = Object.keys(Q_TITLES).filter(k => k !== "nivel" && r[k] !== undefined).map(k => {
      const v = Array.isArray(r[k]) ? r[k].map(x => (VAL[k] || {})[x] || x).join(", ") : ((VAL[k] || {})[r[k]] || r[k]); return `<b>${Q_TITLES[k]}:</b> ${esc(v)}`; }).join(" &nbsp;·&nbsp; ");
    return `<tr class="lead" data-id="${l.id}"><td>${fmt(l.created_at)}</td><td><b>${esc(l.nome)}</b></td>
      <td>${dg ? `<a class="wa" target="_blank" rel="noopener" href="https://wa.me/55${dg}" onclick="event.stopPropagation()">${esc(l.whatsapp)}</a>` : `<span style="color:#666">não informou</span>`}</td>
      <td><span class="pill">${esc(l.nivel || "-")}</span></td><td class="r">${l.indice ?? ""}</td><td>${esc((l.utm || {}).utm_source || "direto")}</td>
      <td>${l.whatsapp_optin ? `<span class="pill y">aceitou</span>` : `<span style="color:#666">não</span>`}</td></tr>
      ${state.open === l.id ? `<tr class="det"><td colspan="7">${det || "Sem respostas."}</td></tr>` : ""}`;
  }).join("");
  const leads = `<div class="tools"><input id="sq" placeholder="Buscar por nome, WhatsApp ou origem" value="${esc(state.q)}"><button class="btn ghost" id="cp">Copiar contatos</button></div>
    ${LL.length ? `<div class="tw lt"><table><tr><th>Quando</th><th>Nome</th><th>WhatsApp</th><th>Nível</th><th class="r">Índice</th><th>Origem</th><th>Lembretes</th></tr>${lrows}</table></div>` : `<div class="empty">Nenhum contato nesse período.</div>`}
    ${state.leads.length >= 500 ? `<p class="foot">Mostrando os 500 mais recentes.</p>` : ""}`;

  root.innerHTML = `<header><div class="hd">${logo}
    <span class="live"><i></i><b>${T.online}</b> ${T.online === 1 ? "pessoa" : "pessoas"} agora</span>
    <div class="tabs">${[["hoje", "Hoje"], ["7", "7 dias"], ["30", "30 dias"], ["tudo", "Tudo"]].map(([k, t]) => `<button data-p="${k}" class="${state.period === k ? "on" : ""}">${t}</button>`).join("")}</div>
    <button class="btn ghost" id="rf">Atualizar</button><button class="btn ghost" id="lo">Sair</button></div></header>
  <main>
    <div class="kpis">${kpis}</div>
    <div class="two">
      <div class="card"><h2>Até onde as pessoas chegam</h2><p class="sub">Cada linha é uma etapa. A porcentagem é sobre todos que abriram o quiz. A última coluna mostra quanto se perdeu em relação à etapa anterior.</p>${garg}
        <div class="fr hd2"><span></span><span>Etapa</span><span></span><span style="text-align:right">Pessoas</span><span style="text-align:right">% total</span><span style="text-align:right">Saída</span></div>${rows}</div>
      <div style="display:grid;gap:18px;align-content:start">
        <div class="card"><h2>Por dia</h2><p class="sub">Acessos, quem terminou o quiz e cliques no checkout.</p>${daily}</div>
        <div class="card"><h2>De onde vêm</h2><p class="sub">Pelos links com utm do anúncio. Sem utm aparece como "direto".</p>${org}</div>
      </div></div>
    <div class="card"><h2>Perfil de quem terminou o quiz</h2><p class="sub">Porcentagem sobre ${T.leads} ${T.leads === 1 ? "pessoa" : "pessoas"} no período. Índice Titã médio: <b style="color:#fff">${T.indice_medio ?? "-"}</b>. Aceitaram lembretes no WhatsApp: <b style="color:#fff">${T.optin}</b>.</p>${prof ? `<div class="prof">${prof}</div>` : `<div class="empty">Sem contatos nesse período.</div>`}</div>
    <div class="card"><h2>Contatos</h2><p class="sub">Clique numa linha pra ver as respostas. Clique no número pra chamar no WhatsApp.</p>${leads}</div>
    <p class="foot">Atualizado às ${state.at.toLocaleTimeString("pt-BR")} · atualiza sozinho a cada 30 segundos</p>
  </main>`;

  root.querySelectorAll(".tabs button").forEach(b => b.onclick = async () => { state.period = b.dataset.p; state.open = null; try { await load(); dash(); } catch (e) { toast("Erro ao carregar"); } });
  document.getElementById("rf").onclick = async () => { try { await load(); dash(true); toast("Atualizado"); } catch (e) { toast("Erro ao atualizar"); } };
  document.getElementById("lo").onclick = async () => { await sb.auth.signOut(); loginView(); };
  root.querySelectorAll("tr.lead").forEach(tr => tr.onclick = () => { state.open = state.open === tr.dataset.id ? null : tr.dataset.id; dash(true); });
  const sq = document.getElementById("sq"); sq.oninput = () => { state.q = sq.value; const p = sq.selectionStart; dash(true); const n2 = document.getElementById("sq"); n2.focus(); n2.setSelectionRange(p, p); };
  document.getElementById("cp").onclick = () => copy(LL.filter(l => l.whatsapp).map(l => `${l.nome} - ${l.whatsapp}`).join("\n"));
  if (keepScroll) scrollTo(0, y);
}
function copy(t) {
  if (!t) return toast("Nenhum contato pra copiar");
  const ok = () => toast("Contatos copiados");
  try { navigator.clipboard.writeText(t).then(ok, fb); } catch (e) { fb(); }
  function fb() { const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Não consegui copiar"); } a.remove(); }
}
function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }

if (!sb) loginView(); else start();
