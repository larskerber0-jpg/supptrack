const KEY = "supptrack-v2";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const iso = d => d.toLocaleDateString("sv");
const tag = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const mins = z => +z.slice(0, 2) * 60 + +z.slice(3);
const zahl = n => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
const euro = n => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

const ICON = {
  Kapsel: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="M9.8 9.6l4.6 4.6"/>',
  Tablette: '<circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/>',
  Pulver: '<path d="M4 11h11v2a5.5 5.5 0 01-11 0z"/><path d="M15 12h6"/><path d="M6 8c1-2 2 0 3.5-2S12 8 13 7"/>',
  Tropfen: '<path d="M12 3.5s6.5 7 6.5 11.3a6.5 6.5 0 01-13 0C5.500 10.500 12 3.500 12 3.500z"/>'
};
const NAV = {
  heute: ["Heute", '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'],
  produkte: ["Produkte", ICON.Kapsel],
  plan: ["Plan", '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>'],
  analyse: ["Analyse", '<path d="M5 20v-7M12 20V5M19 20v-11"/>'],
  mehr: ["Mehr", '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>']
};
const svg = (p, extra = "") => `<svg viewBox="0 0 24 24" ${extra}>${p}</svg>`;
const HR = '<svg class="hr" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg>';
const HAKEN = svg('<path d="M4.500 12.500l5 5L19.500 7"/>');
const FARBEN = { nacht: ["Nachtblau", "#080C14", "#55A6FF", "#8B7CFF"], orange: ["Schwarz-Orange", "#0B0C0F", "#FF8A55", "#FF4F6D"], mint: ["Dunkelgrün", "#071A19", "#A8F0CC", "#3FC9B0"], hell: ["Hell", "#F1F2F5", "#2F6FE4", "#7A5AF8"] };

function beispiel() {
  const p = [
    { id: 1, n: "Magnesium Bisglycinat", f: "Kapsel", m: "2 Kapseln", zs: ["08:00"], tage: [], h: "#8B7CFF", v: 42, g: 60, preis: 16.9, w: [{ n: "Magnesium", a: 200, u: "mg" }] },
    { id: 2, n: "Omega-3", f: "Kapsel", m: "1 Kapsel", zs: ["08:00", "20:00"], tage: [], h: "#FFB454", v: 51, g: 90, preis: 19.9, w: [{ n: "EPA", a: 400, u: "mg" }, { n: "DHA", a: 300, u: "mg" }] },
    { id: 3, n: "Kreatin Monohydrat", f: "Pulver", m: "1 Messlöffel", zs: ["13:00"], tage: [1, 2, 3, 4, 5], h: "#3FD0C9", v: 9, g: 100, preis: 24.9, w: [{ n: "Kreatin", a: 5, u: "g" }] },
    { id: 4, n: "Vitamin D3", f: "Tropfen", m: "1 Tropfen", zs: ["20:00"], tage: [], h: "#FF6F91", v: 120, g: 365, preis: 11.9, w: [{ n: "Vitamin D3", a: 25, u: "µg" }] }];
  const log = {};
  for (let i = -29; i < 0; i++) {
    const d = tag(i), t = {};
    p.forEach(x => { if (x.tage.length && !x.tage.includes(d.getDay())) return; x.zs.forEach((z, j) => { const q = (Math.abs(i) * 7 + x.id * 3 + j * 5) % 11, k = x.id + "@" + z; if (q > 1) t[k] = "done"; else if (q === 1) t[k] = "skip"; }); });
    log[iso(d)] = t;
  }
  log[iso(tag(0))] = { "1@08:00": "done" };
  return { p, log, thema: "nacht", anim: "welle", hero: "ring", demo: true };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
S = S || beispiel();
S.p.forEach(x => { if (!x.zs) { x.zs = [x.z]; x.tage = []; delete x.z; } });
Object.values(S.log).forEach(t => Object.keys(t).forEach(k => { if (!k.includes("@")) { const x = S.p.find(q => q.id == k); if (x) t[k + "@" + x.zs[0]] = t[k]; delete t[k]; } }));
let tab = "heute", sel = iso(new Date()), span = 7, frisch = null, undo = null, tt;
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const aktiv = () => S.p.filter(x => !x.arch);
const tageVon = x => x.tage?.length ? x.tage : [0, 1, 2, 3, 4, 5, 6];
const geplant = d => { const w = new Date(d + "T12:00").getDay(); return aktiv().filter(x => tageVon(x).includes(w)).flatMap(x => x.zs.map(z => ({ ...x, z, k: x.id + "@" + z }))).sort((a, b) => a.z.localeCompare(b.z) || a.n.localeCompare(b.n)); };
const status = (k, d = sel) => S.log[d]?.[k];
const quote = d => { const t = S.log[d] || {}, p = geplant(d); return p.length ? p.filter(x => t[x.k] === "done").length / p.length : 0; };
const rate = x => x.zs.length * tageVon(x).length / 7;
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tageText = x => x.tage?.length && x.tage.length < 7 ? [1, 2, 3, 4, 5, 6, 0].filter(i => x.tage.includes(i)).map(i => TAGE[i]).join(" ") : "täglich";
const pill3d = (z = 1, cls = "") => `<div class="pill ${cls}" style="--z:${z}"><div class="pl">${Array.from({ length: 15 }, (_, i) => `<i style="transform:translateZ(${(i - 7) * 2.6}px);--b:${(Math.abs(i - 7) / 7).toFixed(2)}"></i>`).join("")}</div></div>`;
const zt = z => `<span class="zt"><input type="time" name="z" value="${z}" required><button type="button" data-zdel aria-label="Uhrzeit entfernen">✕</button></span>`;
const kreis = (r, w, q, farbe, klasse = "") => { const u = 2 * Math.PI * r; return `<circle class="${klasse}" cx="50%" cy="50%" r="${r}" stroke="${farbe}" stroke-width="${w}" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - q)}" ${q ? "" : 'opacity="0"'}/>`; };
let ringAlt = 0, feierFlag = false;

function kopf(kick, titel, rechts = "") { return `<div class="top"><div><div class="kick">${kick}</div><h1>${titel}</h1></div>${rechts}</div>`; }
const plus = `<button class="plus" data-neu aria-label="Produkt anlegen">${svg('<path d="M12 5v14M5 12h14"/>', 'width="24" height="24" style="stroke-width:2.6"')}</button>`;

function heute() {
  const p = geplant(sel), d = new Date(sel + "T12:00"), istHeute = sel === iso(new Date());
  const n = p.filter(x => status(x.k) === "done").length;
  const offen = p.filter(x => !status(x.k)), next = offen[0];
  let h = kopf(d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }), istHeute ? "Heute" : sel < iso(new Date()) ? "Rückblick" : "Ausblick", S.demo ? '<span class="tag">Beispieldaten</span>' : "");
  h += `<div class="week">${[-6, -5, -4, -3, -2, -1, 0].map(i => { const t = tag(i), k = iso(t); return `<button class="day ${k === sel ? "sel" : ""}" data-day="${k}">${t.toLocaleDateString("de-DE", { weekday: "short" }).slice(0, 2)}<span class="r"><svg width="32" height="32"><circle cx="16" cy="16" r="14" stroke="var(--ln)" stroke-width="3"/>${kreis(14, 3, quote(k), "var(--ac)")}</svg>${t.getDate()}</span></button>`; }).join("")}</div>`;
  if (S.demo) h += `<div class="card hint"><div class="grow"><strong>Das sind Beispieldaten</strong><div class="mu">Probier alles aus, dann starte mit deiner eigenen Routine.</div></div><button class="mini" data-leer>Selbst starten</button></div>`;
  if (!p.length) return h + `<div class="card empty">${pill3d(.9)}${aktiv().length ? "<strong>Heute ist nichts geplant</strong><p class=\"mu\">Für diesen Tag steht nichts in deiner Routine.</p>" : "<strong>Noch keine Produkte</strong><p class=\"mu\">Leg dein erstes Supplement an.</p><button class=\"cta\" data-neu>Produkt anlegen</button>"}</div>`;
  const u = 2 * Math.PI * 96;
  let oben = "";
  if (S.hero === "ring") { const N = p.length, U = 2 * Math.PI * 96, L = N === 1 ? U : Math.max(4, U / N - (N > 12 ? 18 : 24));
    oben = `<div class="ring"><svg width="218" height="218"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--ac)"/><stop offset="1" stop-color="var(--ac2)"/></linearGradient></defs>${p.map((x, i) => { const st = status(x.k); return `<circle class="sg ${st === "done" ? "on" : st === "skip" ? "sk" : ""}${frisch === x.k ? " neu" : ""}" cx="109" cy="109" r="96" stroke-width="16" stroke-linecap="round" fill="none" stroke-dasharray="${L} ${U - L}" stroke-dashoffset="${-(i * U / N + (N > 1 ? 12 : 0))}" style="--d:${(i * .09).toFixed(2)}s"/>`; }).join("")}</svg><div class="mid"><div class="num"><span data-count="${n}">${n}</span><em>/${p.length}</em></div><div class="mu">genommen</div></div></div>`; }
  if (S.hero === "zeit") oben = `<div class="kick">${next ? "Als Nächstes" : "Alles erledigt"}</div><div class="clock">${next ? next.z : "✓"}</div>`;
  const btn = next ? `<div class="next"><div class="mu">${next.z} Uhr · ${esc(next.m)}</div><strong>${esc(next.n)}</strong></div><button class="cta" data-take="${next.k}">Als genommen markieren</button><button class="link" data-skip="${next.k}">Heute überspringen</button>`
    : `<div class="next"><strong>Alles erledigt</strong><div class="mu">${n} von ${p.length} genommen</div></div>`;
  h += `<div class="card hero">${oben}${btn}</div>`;

  const von = Math.min(360, mins(p[0].z)), bis = Math.max(1320, mins(p[p.length - 1].z)), pos = m => ((m - von) / (bis - von) * 100).toFixed(2) + "%";
  const zeiten = [...new Set(p.map(x => x.z))], jetzt = new Date().getHours() * 60 + new Date().getMinutes();
  h += `<h2>Tagesband <small>${offen.length} offen</small></h2><div class="card" style="padding:20px 14px 14px"><div class="band"><div class="base"></div><div class="fill" style="width:${istHeute ? pos(Math.min(bis, Math.max(von, jetzt))) : sel < iso(new Date()) ? "100%" : "0"}"></div>` +
    (istHeute && jetzt > von && jetzt < bis ? `<div class="now" style="left:${pos(jetzt)}"><b>JETZT</b></div>` : "") +
    zeiten.map(z => { const g = p.filter(x => x.z === z); return `<span class="node ${istHeute && mins(z) <= jetzt && !g.every(x => status(x.k)) ? "due " : ""}${g.every(x => status(x.k) === "done") ? "done" : g.every(x => status(x.k)) ? "skip" : ""}" style="left:${pos(mins(z))}"></span><label style="left:${pos(mins(z))}">${z}</label>`; }).join("") + `</div></div>`;

  [["Morgens", 0, 660], ["Mittags", 660, 1020], ["Abends", 1020, 1440]].forEach(([name, a, b]) => {
    const g = p.filter(x => mins(x.z) >= a && mins(x.z) < b).sort((p1, p2) => !!status(p1.k) - !!status(p2.k));
    if (!g.length) return;
    h += `<div><h2>${name} <small>${g.filter(x => status(x.k) === "done").length} / ${g.length}</small></h2>${g.map(x => { const s = status(x.k), spaet = istHeute && !s && mins(x.z) + 60 < new Date().getHours() * 60 + new Date().getMinutes(); return `<div class="card item ${s ? "done" : ""} ${frisch === x.k ? "fresh" : ""}" data-key="${x.k}"><span class="ico" style="--h:${x.h}">${svg(ICON[x.f])}</span><button class="grow" data-info="${x.id}"><strong>${esc(x.n)}</strong><span class="mu">${x.z} · ${esc(x.m)}${s === "skip" ? " · übersprungen" : spaet ? ' · <span class="late">überfällig</span>' : ""}</span></button><button class="check ${s === "done" ? "on" : s === "skip" ? "skip" : ""} ${frisch === x.k ? "fresh" : ""}" ${s ? `data-take="${x.k}"` : `data-hold="${x.k}"`} aria-label="${esc(x.n)} abhaken">${s ? "" : HR}${s === "skip" ? svg('<path d="M7 12h10"/>') : HAKEN}</button></div>`; }).join("")}</div>`;
  });
  return h;
}

function produkte() {
  const p = aktiv().sort((a, b) => a.n.localeCompare(b.n)), arch = S.p.filter(x => x.arch);
  let h = kopf(`${p.length} aktiv`, "Produkte", plus);
  h += p.map(x => `<button class="card item" style="width:100%;--h:${x.h}" data-info="${x.id}"><span class="ico">${svg(ICON[x.f])}</span><span class="grow"><strong>${esc(x.n)}</strong><span class="mu">${esc(x.m)} · ${x.zs.join(", ")} · ${tageText(x)}</span>${x.v != null && x.g ? `<div class="bar"><i style="width:${Math.min(100, x.v / x.g * 100)}%"></i></div>` : ""}</span></button>`).join("") || `<div class="card empty">${pill3d(.9)}<p class="mu">Noch keine Produkte.</p></div>`;
  if (arch.length) h += `<h2>Archiv</h2>` + arch.map(x => `<button class="card item done" style="width:100%;--h:${x.h}" data-info="${x.id}"><span class="ico">${svg(ICON[x.f])}</span><span class="grow"><strong>${esc(x.n)}</strong></span></button>`).join("");
  return h;
}

function plan() {
  const p = aktiv().flatMap(x => x.zs.map(z => ({ ...x, z }))).sort((a, b) => a.z.localeCompare(b.z) || a.n.localeCompare(b.n));
  let h = kopf("Deine Routine", "Plan", plus);
  [...new Set(p.map(x => x.z))].forEach(z => {
    h += `<div><h2>${z} Uhr</h2><div class="card" style="padding:4px 18px">${p.filter(x => x.z === z).map(x => `<div class="line"><span>${esc(x.n)}<div class="mu">${tageText(x)} · ${esc(x.m)}</div></span><button class="link" style="padding:0" data-edit="${x.id}">Ändern</button></div>`).join("")}</div></div>`;
  });
  return h + `<div><button class="cta ghost" data-ics>Erinnerungen in den iPhone-Kalender</button><p class="mu" style="margin:10px 4px 0">Erstellt für jede Uhrzeit einen täglichen Termin mit Hinweis.</p></div>`;
}

function analyse() {
  const p = aktiv();
  const tage = Array.from({ length: span }, (_, i) => tag(i - span + 1));
  const alle = tage.flatMap(t => geplant(iso(t)).map(x => status(x.k, iso(t))));
  const genommen = alle.filter(s => s === "done").length, skip = alle.filter(s => s === "skip").length;
  let h = kopf("Ohne Bewertung, nur Zahlen", "Analyse");
  h += `<div class="seg">${[7, 30].map(n => `<button class="${span === n ? "on" : ""}" data-span="${n}">${n} Tage</button>`).join("")}</div>`;
  h += `<div class="card" style="margin-top:12px"><div class="mu">Abgehakt pro Tag</div><div class="chart ${span > 7 ? "m" : ""}">${tage.map((t, i) => { const q = quote(iso(t)); return `<div class="col"><i class="${q ? "" : "zero"}" style="height:${q * 100}%;animation-delay:${i * (span > 7 ? .012 : .05)}s"></i>${span === 7 ? t.toLocaleDateString("de-DE", { weekday: "short" }).slice(0, 2) : ""}</div>`; }).join("")}</div></div>`;
  h += `<div class="stats" style="margin-top:10px"><div class="card stat"><b data-count="${genommen}">${genommen}</b><span class="mu">genommen</span></div><div class="card stat"><b data-count="${skip}">${skip}</b><span class="mu">übersprungen</span></div></div>`;
  const summe = {};
  geplant(iso(new Date())).filter(x => status(x.k, iso(new Date())) === "done").forEach(x => x.w.forEach(w => { const k = w.n + "|" + w.u; summe[k] = (summe[k] || 0) + w.a; }));
  h += `<div><h2>Wirkstoffe heute <small>aus deinen Angaben</small></h2><div class="card" style="padding:6px 18px">${Object.entries(summe).map(([k, a]) => { const [n, u] = k.split("|"); return `<div class="line"><span>${esc(n)}</span><b>${zahl(a)} ${esc(u)}</b></div>`; }).join("") || '<div class="line mu">Heute noch nichts abgehakt.</div>'}</div></div>`;
  const vorrat = p.filter(x => x.v != null).map(x => ({ ...x, tg: Math.floor(x.v / rate(x)) })).sort((a, b) => a.tg - b.tg);
  h += `<div><h2>Vorrat <small>bei täglicher Einnahme</small></h2><div class="card">${vorrat.map(x => `<div style="margin:6px 0 14px;--h:${x.h}"><div style="display:flex;justify-content:space-between"><span>${esc(x.n)}</span><b>${x.tg} Tage</b></div><div class="bar"><i style="width:${Math.min(100, x.tg / 90 * 100)}%"></i></div></div>`).join("") || '<span class="mu">Kein Vorrat erfasst.</span>'}</div></div>`;
  const monat = p.reduce((s, x) => s + (x.preis && x.g ? x.preis / x.g * rate(x) * 30 : 0), 0);
  h += `<div><h2>Kosten</h2><div class="card stat"><b data-count="${monat}" data-eur>${euro(monat)}</b><span class="mu">pro 30 Tage, aus Preis und Packungsgröße</span></div></div>`;
  return h;
}

function mehr() {
  const seg = (k, l) => `<div class="seg">${l.map(([v, t]) => `<button class="${S[k] === v ? "on" : ""}" data-set="${k}" data-v="${v}">${t}</button>`).join("")}</div>`;
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  return kopf("Mach sie zu deiner", "Mehr") + (ios ? `<div class="card hint" style="margin-bottom:6px"><div><strong>Als App installieren</strong><div class="mu">Unten in Safari auf Teilen tippen, dann „Zum Home-Bildschirm“. Danach startet SuppTrack im Vollbild.</div></div></div>` : "") +
    `<div><h2 style="margin-top:4px">Farbe</h2><div class="swatches">${Object.entries(FARBEN).map(([k, [n, bg, a, b]]) => `<button class="sw ${S.thema === k ? "on" : ""}" data-set="thema" data-v="${k}"><span style="background:${bg};--p:${a};--q:${b}"></span><strong>${n}</strong></button>`).join("")}</div></div>` +
    `<div><h2>Animation beim Abhaken</h2>${seg("anim", [["welle", "Welle"], ["konfetti", "Konfetti"], ["funken", "Funken"], ["aus", "Ruhig"]])}</div>` +
    `<div><h2>Startansicht</h2>${seg("hero", [["ring", "Ring"], ["zeit", "Große Uhrzeit"], ["kompakt", "Kompakt"]])}</div>` +
    `<div><h2>Deine Daten</h2><button class="cta ghost" data-export>Sicherung speichern</button><button class="cta ghost" data-import>Sicherung laden</button><button class="cta ghost" data-leer>${S.demo ? "Beispiele löschen und selbst starten" : "Alle Daten löschen"}</button></div>` +
    `<div><p class="mu" style="margin-top:18px">Alles bleibt auf diesem Gerät. Kein Konto, kein Tracking. SuppTrack gibt keine Gesundheits- oder Dosierungsempfehlungen.</p></div>`;
}

const segL = N => N === 1 ? 603.19 : Math.max(4, 603.19 / N - (N > 12 ? 18 : 24));
function segPunkt(i, N, rect) {
  const U = 603.19, s0 = i * U / N + (N > 1 ? 12 : 0) + segL(N) / 2, th = (s0 / U * 360 - 90) * Math.PI / 180, R = 96 * rect.width / 218;
  return [rect.x + rect.width / 2 + R * Math.cos(th), rect.y + rect.height / 2 + R * Math.sin(th)];
}
function flug(r0, key) {
  if (S.anim === "aus") return;
  const x0 = r0.x + r0.width / 2, y0 = r0.y + r0.height / 2, ring = $(".ring");
  let x1, y1, ziel = "ring";
  const rr = ring?.getBoundingClientRect();
  if (rr && rr.top > 40 && rr.bottom < innerHeight - 90) { const l = geplant(sel), i = l.findIndex(q => q.k === key); [x1, y1] = segPunkt(i, l.length, rr); }
  else { const n = $("#nav button"), q = n.getBoundingClientRect(); x1 = q.x + q.width / 2; y1 = q.y + 14; ziel = "nav"; }
  const f = document.createElement("div"); f.className = "fly"; document.body.append(f);
  const mx = (x0 + x1) / 2 + (x1 > x0 ? 30 : -30), my = Math.min(y0, y1) - 80, t = (x, y, rot, sc) => `translate(${x - 17}px,${y - 8}px) rotate(${rot}deg) scale(${sc})`;
  f.animate([{ transform: t(x0, y0, 0, .8), offset: 0 }, { transform: t(mx, my, 220, 1.6), offset: .45 }, { transform: t(x1, y1, 440, .35), opacity: .85, offset: 1 }], { duration: 650, easing: "cubic-bezier(.4,.05,.3,1)", fill: "forwards" })
    .onfinish = () => { f.remove(); effekt(x1, y1); if (ziel === "nav") $("#nav button.on svg")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 400 }); };
}
function mitFlip(fn) {
  const first = {}; document.querySelectorAll(".item[data-key]").forEach(e => first[e.dataset.key] = e.getBoundingClientRect().top);
  fn();
  document.querySelectorAll(".item[data-key]").forEach(e => { const d = first[e.dataset.key] - e.getBoundingClientRect().top; if (d) e.animate([{ transform: `translateY(${d}px)`, zIndex: 2 }, { transform: "none", zIndex: 2 }], { duration: 560, easing: "cubic-bezier(.3,1.25,.4,1)" }); });
}
function zaehl() {
  document.querySelectorAll("[data-count]").forEach(el => {
    const to = +el.dataset.count, eur = el.dataset.eur !== undefined, t0 = performance.now(); if (!to) return;
    const f = t => { const k = Math.min(1, (t - t0) / 900), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = eur ? euro(v) : Math.round(v); if (k < 1) requestAnimationFrame(f); };
    el.textContent = eur ? euro(0) : "0"; requestAnimationFrame(f);
  });
}
function render(neu) {
  document.documentElement.dataset.t = S.thema; { const hr = new Date().getHours(); document.documentElement.dataset.z = hr < 5 || hr >= 21 ? "nacht" : hr < 11 ? "morgen" : hr < 17 ? "tag" : "abend"; }
  $('meta[name="theme-color"]').content = FARBEN[S.thema][1];
  const app = $("#app");
  app.className = neu === "tag" ? "in tag" : neu ? "in" : "";
  app.innerHTML = { heute, produkte, plan, analyse, mehr }[tab]();
  const nv = $("#nav"); if (!nv.children.length) nv.innerHTML = Object.entries(NAV).map(([k, [l, i]]) => `<button data-tab="${k}">${svg(i)}${l}</button>`).join("");
  [...nv.children].forEach(b => b.classList.toggle("on", b.dataset.tab === tab)); nv.style.setProperty("--i", Object.keys(NAV).indexOf(tab));
  const arc = $(".arc");
  if (arc) { arc.getBoundingClientRect(); arc.style.strokeDashoffset = arc.dataset.to; const p = geplant(sel); ringAlt = p.length ? p.filter(x => status(x.k) === "done").length / p.length : 0; if (ringAlt) arc.removeAttribute("opacity"); }
  frisch = null;
  if (neu === true) zaehl();
  if (feierFlag) { feierFlag = false; setTimeout(() => { const hh = $(".hero"); if (hh) { hh.classList.add("feier"); const q = hh.getBoundingClientRect(); if (S.anim !== "aus") { effekt(q.x + q.width / 2, q.y + 120, "konfetti"); setTimeout(() => effekt(q.x + q.width / 2, q.y + 120, "funken"), 260); } } }, 650); }
}

function effekt(x, y, art = S.anim) {
  const farben = ["var(--ac)", "var(--ac2)", "var(--tx)", "#FFD166", "#FF6F91"];
  const teil = (cls, css) => { const e = document.createElement("div"); e.className = cls; e.style.cssText = css; document.body.append(e); return e; };
  if (art === "welle") [0, 130].forEach(d => teil("wave", `left:${x - 22}px;top:${y - 22}px;width:44px;height:44px`).animate([{ transform: "scale(1)", opacity: .9 }, { transform: "scale(6)", opacity: 0 }], { duration: 750, delay: d, easing: "ease-out", fill: "both" }).onfinish = e => e.target.effect.target.remove());
  if (art === "konfetti" || art === "funken") {
    const funke = art === "funken", n = funke ? 18 : 40;
    for (let i = 0; i < n; i++) {
      const a = funke ? i / n * 6.283 : Math.random() * 6.283, r = funke ? 75 : 50 + Math.random() * 130;
      const e = teil("bit", `left:${x}px;top:${y}px;width:${funke ? 3 : 7}px;height:${funke ? 16 : 11}px;background:${funke ? "var(--ac)" : farben[i % 5]}`);
      const ende = funke ? `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${a + 1.571}rad) scaleY(.1)` : `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 110}px) rotate(${Math.random() * 800}deg)`;
      e.animate([{ transform: funke ? `rotate(${a + 1.571}rad)` : "none", opacity: 1 }, { transform: ende, opacity: 0 }], { duration: funke ? 550 : 1100, easing: "cubic-bezier(.15,.7,.35,1)" }).onfinish = () => e.remove();
    }
  }
}

function toast(text, zurueck) {
  undo = zurueck;
  const t = $("#toast");
  t.innerHTML = `<span>${esc(text)}</span>${zurueck ? "<button data-undo>Rückgängig</button>" : ""}`;
  t.classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 3500);
}

function setze(id, wert, el) {
  const x = S.p.find(q => q.id === +id.split("@")[0]), t = S.log[sel] ||= {}, alt = t[id], vAlt = x.v;
  const neu = alt === wert || (wert === "done" && alt) ? undefined : wert;
  if (x.v != null) { if (alt === "done") x.v++; if (neu === "done" && x.v > 0) x.v--; }
  if (neu) t[id] = neu; else delete t[id];
  const r0 = el.getBoundingClientRect(); if (neu === "done") frisch = id;
  feierFlag = neu === "done" && geplant(sel).every(q => S.log[sel]?.[q.k] === "done");
  save(); mitFlip(() => render()); if (neu === "done") flug(r0, id);
  toast(neu === "done" ? `${x.n} genommen` : neu === "skip" ? "Übersprungen" : "Wieder offen", () => { if (alt) t[id] = alt; else delete t[id]; x.v = vAlt; save(); mitFlip(() => render()); });
}

const sheet = html => { $("#sheet").innerHTML = html ? `<div class="panel"><div class="grip"></div>${html}</div>` : ""; $("#sheet").classList.toggle("open", !!html); };

function info(id) {
  const x = S.p.find(q => q.id === id);
  sheet(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;--h:${x.h}"><span class="ico">${svg(ICON[x.f])}</span><div><h3 style="margin:0">${esc(x.n)}</h3><span class="mu">${x.zs.join(", ")} Uhr · ${tageText(x)} · ${esc(x.m)}</span></div></div>
  <div class="card" style="padding:6px 18px">${x.w.map(w => `<div class="line"><span>${esc(w.n)}</span><b>${zahl(w.a)} ${esc(w.u)}</b></div>`).join("")}<div class="line"><span>Vorrat</span><b>${x.v == null ? "–" : x.v + " Portionen"}</b></div><div class="line"><span>Preis</span><b>${x.preis ? euro(x.preis) : "–"}</b></div></div>
  <button class="cta" data-edit="${id}">Bearbeiten</button><button class="cta ghost" data-arch="${id}">${x.arch ? "Wieder aktivieren" : "Archivieren"}</button><button class="link" style="width:100%" data-zu>Schließen</button>`);
}

function form(id) {
  const x = S.p.find(q => q.id === id) || { f: "Kapsel", zs: ["08:00"], tage: [], w: [] }, w = x.w[0] || {};
  const feld = (l, n, v, a = "") => `<label class="f"><span>${l}</span><input name="${n}" value="${esc(v ?? "")}" ${a}></label>`;
  sheet(`<h3>${id ? "Bearbeiten" : "Neues Produkt"}</h3><form id="form" data-id="${id || ""}">
  ${feld("Name", "n", x.n, 'required placeholder="z. B. Zink" autocomplete="off"')}
  <div class="f"><span>Form</span><div class="forms">${Object.keys(ICON).map(f => `<label><input type="radio" name="f" value="${f}" ${x.f === f ? "checked" : ""}><div>${svg(ICON[f])}${f}</div></label>`).join("")}</div></div>
  ${feld("Menge", "m", x.m, 'required placeholder="1 Kapsel"')}
  <div class="f"><span>Uhrzeiten</span><div class="zeiten" id="zeiten">${x.zs.map(zt).join("")}</div><button type="button" class="link" data-zeit>+ Uhrzeit</button></div>
  <div class="f"><span>An diesen Tagen</span><div class="tage">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" name="tag" value="${i}" ${!x.tage.length || x.tage.includes(i) ? "checked" : ""}><div>${TAGE[i]}</div></label>`).join("")}</div></div>
  <div class="three">${feld("Wirkstoff", "wn", w.n, 'placeholder="optional"')}${feld("Menge", "wa", w.a, 'type="number" step="any" min="0"')}${feld("Einheit", "wu", w.u || "mg")}</div>
  <div class="three">${feld("Preis €", "preis", x.preis, 'type="number" step="any" min="0"')}${feld("Packung", "g", x.g, 'type="number" min="1"')}${feld("Vorrat", "v", x.v, 'type="number" min="0"')}</div>
  <button class="cta">Speichern</button></form><button class="link" style="width:100%" data-zu>Abbrechen</button>`);
}

function laden(name, typ, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: typ })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function kalender() {
  const d = iso(new Date()).replaceAll("-", ""), BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const ev = aktiv().flatMap(x => x.zs.map(z => `BEGIN:VEVENT\r\nUID:supptrack-${x.id}-${z.replace(":", "")}\r\nDTSTAMP:${d}T000000Z\r\nDTSTART:${d}T${z.replace(":", "")}00\r\nDURATION:PT5M\r\nRRULE:FREQ=${x.tage?.length ? "WEEKLY;BYDAY=" + x.tage.map(i => BY[i]).join(",") : "DAILY"}\r\nSUMMARY:${x.n.replace(/[,;\\\r\n]/g, " ")} nehmen\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:SuppTrack\r\nEND:VALARM\r\nEND:VEVENT`)).join("\r\n");
  laden("supptrack.ics", "text/calendar", `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SuppTrack//DE\r\n${ev}\r\nEND:VCALENDAR`);
}

document.addEventListener("click", e => {
  if (e.target.id === "sheet") return sheet("");
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; sel = iso(new Date()); ringAlt = 0; render(true); scrollTo(0, 0); }
  else if (d.day) { sel = d.day; render("tag"); }
  else if (d.take) setze(d.take, "done", b);
  else if (d.skip) setze(d.skip, "skip", b);
  else if (d.set) { S[d.set] = d.v; save(); render(); if (d.set === "anim") { const r = b.getBoundingClientRect(); effekt(r.x + r.width / 2, r.y); } }
  else if (d.span) { span = +d.span; render(); }
  else if (d.info) info(+d.info);
  else if (d.edit) form(+d.edit);
  else if (d.neu !== undefined) form();
  else if (d.zeit !== undefined) $("#zeiten").insertAdjacentHTML("beforeend", zt("12:00"));
  else if (d.zdel !== undefined) { if ($("#zeiten").children.length > 1) b.parentElement.remove(); }
  else if (d.zu !== undefined) sheet("");
  else if (d.arch) { const x = S.p.find(q => q.id === +d.arch); x.arch = !x.arch; save(); sheet(""); render(); }
  else if (d.undo !== undefined) { undo?.(); $("#toast").classList.remove("show"); }
  else if (d.ics !== undefined) kalender();
  else if (d.export !== undefined) laden(`supptrack-sicherung-${iso(new Date())}.json`, "application/json", JSON.stringify(S));
  else if (d.import !== undefined) {
    const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
    i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (!Array.isArray(j.p) || !j.log || !FARBEN[j.thema] || !j.p.every(x => Number.isFinite(x.id) && ICON[x.f] && /^#[0-9a-fA-F]{6}$/.test(x.h) && Array.isArray(x.w) && /^\d\d:\d\d$/.test(x.z) && (x.v == null || Number.isFinite(x.v)))) throw 0; S = j; save(); render(true); toast("Sicherung geladen"); } catch { toast("Das ist keine gültige Sicherung"); } };
    i.click();
  }
  else if (d.leer !== undefined) { if (!confirm("Wirklich alle Einträge löschen?")) return; S = { ...S, p: [], log: {}, demo: false }; save(); tab = "heute"; render(true); }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  const fd = new FormData(e.target), f = Object.fromEntries(fd), id = +e.target.dataset.id, zs = [...new Set(fd.getAll("z").filter(Boolean))].sort(), tg = fd.getAll("tag").map(Number);
  const num = v => v === "" ? null : +v;
  const alt = S.p.find(q => q.id === id);
  const daten = { n: f.n.trim(), f: f.f, m: f.m.trim(), zs, tage: tg.length === 7 || !tg.length ? [] : tg, preis: num(f.preis), g: num(f.g), v: num(f.v), w: f.wn.trim() ? [{ n: f.wn.trim(), a: +f.wa || 0, u: f.wu.trim() }, ...(alt?.w.slice(1) || [])] : [] };
  if (alt) Object.assign(alt, daten);
  else S.p.push({ id: Date.now(), h: ["#8B7CFF", "#FFB454", "#3FD0C9", "#FF6F91", "#55A6FF", "#7ED957"][S.p.length % 6], ...daten });
  save(); sheet(""); render(true); toast("Gespeichert");
});
let hold = null, hinweis = false;
addEventListener("pointerdown", e => {
  const b = e.target.closest("[data-hold]"); if (!b) return;
  b.classList.add("holding");
  hold = { b, t: setTimeout(() => { const k = b.dataset.hold; hold = null; b.classList.remove("holding"); navigator.vibrate?.(15); setze(k, "done", b); }, 480) };
});
const loslassen = () => { if (!hold) return; clearTimeout(hold.t); hold.b.classList.remove("holding"); hold = null; if (!hinweis) { hinweis = true; toast("Zum Abhaken kurz gedrückt halten"); } };
["pointerup", "pointercancel", "pointerleave"].forEach(n => addEventListener(n, loslassen, true));
addEventListener("selectstart", e => { if (hold || (e.target.parentElement || e.target).closest?.(".item, .hero, nav")) e.preventDefault(); });
addEventListener("contextmenu", e => { if (e.target.closest("[data-hold]")) e.preventDefault(); });
setInterval(() => { if (tab === "heute" && !hold && !$("#sheet").classList.contains("open") && document.visibilityState === "visible") render(); }, 30000);
let drag = null;
addEventListener("touchstart", e => { const p = e.target.closest(".panel"); if (p && p.scrollTop <= 0 && !e.target.closest("input")) drag = { y: e.touches[0].clientY, p, dy: 0 }; }, { passive: true });
addEventListener("touchmove", e => { if (!drag) return; drag.dy = e.touches[0].clientY - drag.y; if (drag.dy > 0) { drag.p.style.transition = "none"; drag.p.style.transform = `translateY(${drag.dy}px)`; } }, { passive: true });
addEventListener("touchend", () => { if (!drag) return; const { p, dy } = drag; drag = null; p.style.transition = "transform .3s"; if (dy > 120) { p.style.transform = "translateY(100%)"; setTimeout(() => sheet(""), 250); } else p.style.transform = ""; });
const intro = $("#intro"); intro.firstElementChild.insertAdjacentHTML("afterbegin", pill3d(1.25));
if (sessionStorage.intro) intro.remove(); else { sessionStorage.intro = 1; setTimeout(() => intro.classList.add("weg"), 2500); setTimeout(() => intro.remove(), 3100); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
render(true);
