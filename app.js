const KEY = "supptrack-v2";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const iso = d => d.toLocaleDateString("sv");
const tag = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; };
const mins = z => +z.slice(0, 2) * 60 + +z.slice(3);
const zahl = n => n.toLocaleString("de-DE", { maximumFractionDigits: 3 });
const euro = n => n.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

const ICON = {
  Kapsel: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-40 12 12)"/><path d="M9.8 9.6l4.6 4.6"/>',
  Tablette: '<circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/>',
  Pulver: '<path d="M4 11h11v2a5.5 5.5 0 01-11 0z"/><path d="M15 12h6"/><path d="M6 8c1-2 2 0 3.5-2S12 8 13 7"/>',
  Tropfen: '<path d="M12 3.5s6.5 7 6.5 11.3a6.5 6.5 0 01-13 0C5.500 10.500 12 3.500 12 3.500z"/>'
};
const NAV = {
  heute: ["Start", '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'],
  produkte: ["Supplements", ICON.Kapsel],
  plan: ["Einnahmeplan", '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4"/>'],
  dosis: ["Dosis", '<rect x="5" y="3.500" width="14" height="17" rx="3"/><path d="M8.500 8h7M8.500 12.500h2M13.500 12.500h2M8.500 16.500h2M13.500 16.500h2"/>'],
  mehr: ["Mehr", '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>']
};
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800"/>';
const TZ = [
  ["Morgens", '<path d="M3.500 18h17M7 18a5 5 0 0110 0M12 6.500v3M5.300 10.300l1.900 1.900M18.700 10.300l-1.900 1.900"/>'],
  ["Mittags", SUN],
  ["Nachmittags", '<circle cx="8.500" cy="8.500" r="3"/><path d="M8.500 2.500V4M2.500 8.500H4M4.300 4.300l1 1M12.700 4.300l-1 1"/><path d="M8 20h9a3.500 3.500 0 00.3-7A5 5 0 008.600 13.600 3.200 3.200 0 008 20z"/>'],
  ["Abends", '<path d="M19.500 14.500A8 8 0 019.500 4.500a8 8 0 1010 10z"/>'],
  ["Nacht", '<path d="M17 13.500A6.500 6.500 0 0110.500 7a6.500 6.500 0 106.500 6.500z"/><path d="M18 4v3.500M16.200 5.700h3.600M21 11v2M20 12h2"/>']
];
const TZD = [["07:00", "10:00"], ["12:00", "14:00"], ["15:00", "17:00"], ["18:00", "20:00"], ["21:30", "23:00"]];
const tzIdx = m => m < 300 || m >= 1320 ? 4 : m < 660 ? 0 : m < 840 ? 1 : m < 1080 ? 2 : 3;
const svg = (p, extra = "") => `<svg viewBox="0 0 24 24" ${extra}>${p}</svg>`;
const HR = '<svg class="hr" viewBox="0 0 44 44"><circle cx="22" cy="22" r="20"/></svg>';
const HAKEN = svg('<path d="M4.500 12.500l5 5L19.500 7"/>');
const FARBEN = { nacht: ["Blau", "#080C14", "#55A6FF", "#8B7CFF"], hell: ["Weiß", "#F1F2F5", "#2F6FE4", "#7A5AF8"], schwarz: ["Schwarz", "#000000", "#F2F2F2", "#8E8E93"] };

function beispiel() {
  S = {};
  const p = [
    { id: 1, n: "Magnesium Bisglycinat", f: "Kapsel", m: "2 Kapseln", mn: 2, zs: ["08:00"], sp: { "08:00": "10:00" }, tage: [], h: "#8B7CFF", v: 42, g: 60, w: [{ n: "Magnesium", a: 200, u: "mg" }] },
    { id: 2, n: "Omega-3", f: "Kapsel", m: "1 Kapsel", mn: 1, zs: ["08:00", "20:00"], sp: {}, tage: [], h: "#FFB454", v: 51, g: 90, w: [{ n: "EPA", a: 400, u: "mg" }, { n: "DHA", a: 300, u: "mg" }] },
    { id: 3, n: "Kreatin Monohydrat", f: "Pulver", m: "5 g", mn: 5, mu: "g", zs: ["13:00"], sp: {}, tage: [], h: "#3FD0C9", v: 9, g: 100, w: [{ n: "Kreatin", a: 5, u: "g" }] },
    { id: 4, n: "Vitamin D3", f: "Tropfen", m: "0,04 ml", mn: 0.04, mu: "ml", zs: ["20:00"], sp: {}, tage: [], int: 5, start: iso(tag(-5)), h: "#FF6F91", v: 120, g: 365, w: [{ n: "Vitamin D3", a: 20, u: "µg" }] }];
  const log = {};
  for (let i = -29; i < 0; i++) {
    const d = tag(i), t = {};
    p.forEach(x => { if (!faellig(x, iso(d))) return; x.zs.forEach((z, j) => { const q = (Math.abs(i) * 7 + x.id * 3 + j * 5) % 11, k = x.id + "@" + z; if (q > 1) t[k] = "done"; else if (q === 1) t[k] = "skip"; }); });
    log[iso(d)] = t;
  }
  log[iso(tag(0))] = { "1@08:00": "done" };
  return { p, log, thema: "nacht", anim: "welle", hero: "ring", demo: true, name: "" };
}
function migriere() {
  S.p.forEach(x => { if (!x.zs) { x.zs = [x.z]; x.tage = []; delete x.z; } x.sp ||= {}; x.tage ||= []; x.start ||= iso(new Date()); });
  Object.values(S.log).forEach(t => Object.keys(t).forEach(k => { if (!k.includes("@")) { const x = S.p.find(q => q.id == k); if (x) t[k + "@" + x.zs[0]] = t[k]; delete t[k]; } }));
  if (!FARBEN[S.thema]) S.thema = "nacht";
  S.name ||= ""; delete S.train; S.p.forEach(x => delete x.tr);
  const belegt = []; S.p.forEach(x => { if (belegt.includes(x.h)) x.h = freieFarbe(belegt); belegt.push(x.h); });
}
let S;
let tab = "heute", sel = iso(new Date()), span = 7, frisch = null, undo = null, tt;
const PALETTE = ["#8B7CFF", "#FFB454", "#3FD0C9", "#FF6F91", "#55A6FF", "#7ED957", "#FFD166", "#FF8A65", "#B388FF", "#4DD0E1", "#F06292", "#AED581"];
const freieFarbe = belegt => { const f = PALETTE.find(c => !belegt.includes(c.toLowerCase()) && !belegt.includes(c)); if (f) return f; for (let i = 0; ; i++) { const c = hex((i * 137.508 + 20) % 360); if (!belegt.includes(c)) return c; } };
const hex = h => "#" + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, v = .65 - .26 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, "0"); }).join("");
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const aktiv = () => S.p.filter(x => !x.arch);
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tageDiff = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5);
function faellig(x, d) {
  const w = new Date(d + "T12:00").getDay();
  const df = tageDiff(x.start || d, d);
  if (x.zyk && (df < 0 || Math.floor(df / 7) % (x.zyk.an + x.zyk.pause) >= x.zyk.an)) return false;
  if (x.int > 1) return df >= 0 && df % x.int === 0;
  return !x.tage?.length || x.tage.includes(w);
}
const zTxt = (x, z) => x.sp?.[z] ? z + "–" + x.sp[z] : z;
const geplant = d => aktiv().filter(x => faellig(x, d)).flatMap(x => x.zs.map(z => ({ ...x, z, k: x.id + "@" + z, zeit: zTxt(x, z) }))).sort((a, b) => a.z.localeCompare(b.z) || a.n.localeCompare(b.n));
const status = (k, d = sel) => S.log[d]?.[k];
const quote = d => { const t = S.log[d] || {}, p = geplant(d); return p.length ? p.filter(x => t[x.k] === "done").length / p.length : 0; };
const anteil = x => { let n = 0; for (let i = 0; i < 28; i++) if (faellig(x, iso(tag(i)))) n++; return n / 28; };
const rate = x => x.zs.length * anteil(x);
const tageText = x => {
  const t = [];
  if (x.int > 1) t.push(`alle ${x.int} Tage`); else if (x.tage?.length && x.tage.length < 7) t.push([1, 2, 3, 4, 5, 6, 0].filter(i => x.tage.includes(i)).map(i => TAGE[i]).join(" ")); else t.push("täglich");
  if (x.zyk) t.push(`${x.zyk.an} Wo. an, ${x.zyk.pause} Wo. Pause`);
  return t.join(" · ");
};
const naechste = x => { for (let i = 0; i < 400; i++) { const t = tag(i); if (faellig(x, iso(t))) return i === 0 ? "heute" : i === 1 ? "morgen" : t.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }); } return "–"; };
const MEH = { Kapsel: ["Kapsel", "Kapseln"], Tablette: ["Tablette", "Tabletten"] };
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
S = S || beispiel();
migriere();
const pill3d = (z = 1, cls = "") => `<div class="pill ${cls}" style="--z:${z}"><div class="pl">${Array.from({ length: 15 }, (_, i) => `<i style="transform:translateZ(${(i - 7) * 2.6}px);--b:${(Math.abs(i - 7) / 7).toFixed(2)}"></i>`).join("")}</div></div>`;
const zt = (z, b = "") => `<span class="zt"><input type="time" name="z" value="${z}" required aria-label="von"><i>–</i><input type="time" name="zb" value="${b}" aria-label="bis, optional"><button type="button" data-zdel aria-label="Zeit entfernen">✕</button></span>`;
const kreis = (r, w, q, farbe, klasse = "") => { const u = 2 * Math.PI * r; return `<circle class="${klasse}" cx="50%" cy="50%" r="${r}" stroke="${farbe}" stroke-width="${w}" stroke-dasharray="${u}" stroke-dashoffset="${u * (1 - q)}" ${q ? "" : 'opacity="0"'}/>`; };
let ringAlt = 0, feierFlag = false;

function kopf(kick, titel, rechts = "") { return `<div class="top"><div><div class="kick">${kick}</div><h1>${titel}</h1></div>${rechts}</div>`; }
const plus = `<button class="plus" data-neu aria-label="Produkt anlegen">${svg('<path d="M12 5v14M5 12h14"/>', 'width="24" height="24" style="stroke-width:2.6"')}</button>`;

let gruss = Date.now() + 8000, wpos = null;
const montag = d => { const t = new Date(d); t.setHours(12, 0, 0, 0); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return t; };
function wochen() {
  const m0 = montag(new Date()), tageBtn = w => Array.from({ length: 7 }, (_, i) => { const t = new Date(m0); t.setDate(t.getDate() + w * 7 + i); const k = iso(t); return `<button class="day ${k === sel ? "sel" : ""} ${k === iso(new Date()) ? "jetzt" : ""}" data-day="${k}">${t.toLocaleDateString("de-DE", { weekday: "short" }).slice(0, 2)}<span class="r"><svg width="32" height="32"><circle cx="16" cy="16" r="14" stroke="var(--ln)" stroke-width="3"/>${kreis(14, 3, k <= iso(new Date()) ? quote(k) : 0, "var(--ac)")}</svg>${t.getDate()}</span></button>`; }).join("");
  return `<div class="wwrap"><div class="weeks" id="weeks">${[-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(w => `<div class="week" data-w="${w}">${tageBtn(w)}</div>`).join("")}</div></div>`;
}
function wochenStart() {
  const w = $("#weeks"), zk = $("#zur"); if (!w) { zk.hidden = true; return; }
  const aktuell = 8 * w.clientWidth;
  w.scrollLeft = wpos ?? aktuell;
  const pruef = () => { wpos = w.scrollLeft; zk.hidden = sel === iso(new Date()) && Math.abs(w.scrollLeft - 8 * w.clientWidth) < w.clientWidth / 2; };
  w.addEventListener("scroll", pruef, { passive: true }); pruef();
}
function streak() {
  let n = 0;
  for (let i = 0; i > -400; i--) {
    const k = iso(tag(i)), p = geplant(k).filter(x => (x.start || k) <= k || S.log[k]?.[x.k]);
    if (!p.length) { if (i < -60 && !Object.keys(S.log).some(d => d < k)) break; continue; }
    const alle = p.every(x => S.log[k]?.[x.k] === "done");
    if (alle) n++; else if (i < 0) break;
  }
  return n;
}
function heute() {
  const p = geplant(sel), d = new Date(sel + "T12:00"), istHeute = sel === iso(new Date());
  const n = p.filter(x => status(x.k) === "done").length;
  const offen = p.filter(x => !status(x.k)), next = offen[0], jetzt = new Date().getHours() * 60 + new Date().getMinutes();
  let h = kopf(d.toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }), istHeute ? (Date.now() < gruss ? "Hallo 👋" : "Heute") : sel < iso(new Date()) ? "Rückblick" : "Ausblick", S.demo ? '<span class="tag">Beispieldaten</span>' : "");
  h += wochen();
  if (istHeute && streak() > 0) h += `<div class="streak"><span>🔥</span><b>${streak()}</b> ${streak() === 1 ? "Tag" : "Tage"} in Folge</div>`;
  if (S.demo) h += `<div class="card hint"><div class="grow"><strong>Das sind Beispieldaten</strong><div class="mu">Probier alles aus, dann starte mit deiner eigenen Routine.</div></div><button class="mini" data-leer>Selbst starten</button></div>`;
  if (!p.length) return h + `<div class="card empty">${pill3d(.9)}${aktiv().length ? "<strong>Heute ist nichts geplant</strong><p class=\"mu\">Für diesen Tag steht nichts in deiner Routine.</p>" : "<strong>Noch keine Supplements</strong><p class=\"mu\">Leg dein erstes Supplement an.</p><button class=\"cta\" data-neu>Supplement anlegen</button>"}</div>`;
  let oben = "";
  if (S.hero === "ring") { const N = p.length, U = 2 * Math.PI * 96, L = N === 1 ? U : Math.max(4, U / N - (N > 12 ? 18 : 24));
    oben = `<div class="ring"><svg width="218" height="218"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--ac)"/><stop offset="1" stop-color="var(--ac2)"/></linearGradient></defs>${p.map((x, i) => { const st = status(x.k); return `<circle class="sg ${st === "done" ? "on" : st === "skip" ? "sk" : ""}${frisch === x.k ? " neu" : ""}" cx="109" cy="109" r="96" stroke-width="16" stroke-linecap="round" fill="none" stroke-dasharray="${L} ${U - L}" stroke-dashoffset="${-(i * U / N + (N > 1 ? 12 : 0))}" style="--d:${(i * .09).toFixed(2)}s"/>`; }).join("")}</svg><div class="mid"><div class="num"><span data-count="${n}">${n}</span><em>/${p.length}</em></div><div class="mu">genommen</div></div></div>`; }
  if (S.hero === "zeit") oben = `<div class="kick">${next ? "Als Nächstes" : "Alles erledigt"}</div><div class="clock">${next ? next.z : "✓"}</div>`;
  const btn = next ? `<div class="next"><div class="mu">Als Nächstes · ${next.zeit} Uhr · ${esc(next.m)}</div><strong>${esc(next.n)}</strong></div>`
    : `<div class="next"><strong>Alles erledigt</strong><div class="mu">${n} von ${p.length} genommen</div></div>`;
  h += `<div class="card hero">${oben}${btn}</div>` + ziele();
  TZ.forEach(([name, ico], i) => {
    const g = p.filter(x => tzIdx(mins(x.z)) === i).sort((p1, p2) => !!status(p1.k) - !!status(p2.k));
    if (!g.length) return;
    h += `<div><h2><span class="tzh">${svg(ico, 'width="21" height="21"')}${name}</span><small>${g.filter(x => status(x.k) === "done").length} / ${g.length}</small></h2>${g.map(x => { const s = status(x.k), ende = x.sp?.[x.z] ? mins(x.sp[x.z]) : mins(x.z) + 60, spaet = istHeute && !s && ende < jetzt; return `<div class="card item ${s ? "done" : ""} ${frisch === x.k ? "fresh" : ""}" data-key="${x.k}"><span class="ico" style="--h:${x.h}">${svg(ICON[x.f])}</span><button class="grow" data-info="${x.id}" data-ikey="${x.k}"><strong>${esc(x.n)}</strong><span class="mu">${x.zeit} · ${esc(x.m)}${s === "skip" ? " · übersprungen" : spaet ? ' · <span class="late">überfällig</span>' : ""}</span></button><button class="check ${s === "done" ? "on" : s === "skip" ? "skip" : ""} ${frisch === x.k ? "fresh" : ""}" ${sel > iso(new Date()) ? 'disabled' : s === "done" ? 'aria-disabled="true"' : s ? `data-take="${x.k}"` : `data-hold="${x.k}"`} aria-label="${esc(x.n)} abhaken">${s ? "" : HR}${s === "skip" ? svg('<path d="M7 12h10"/>') : HAKEN}</button></div>`; }).join("")}</div>`;
  });
  return h;
}

function produkte() {
  const p = aktiv().sort((a, b) => a.n.localeCompare(b.n)), arch = S.p.filter(x => x.arch);
  let h = kopf(`${p.length} aktiv`, "Supplements", plus);
  h += p.map(x => `<button class="card item" style="width:100%;--h:${x.h}" data-info="${x.id}"><span class="ico">${svg(ICON[x.f])}</span><span class="grow"><strong>${esc(x.n)}</strong><span class="mu">${esc(x.m)} · ${x.zs.map(z => zTxt(x, z)).join(", ")} · ${tageText(x)}</span>${x.v != null && x.g ? `<div class="bar"><i style="width:${Math.min(100, x.v / x.g * 100)}%"></i></div>` : ""}</span></button>`).join("") || `<div class="card empty">${pill3d(.9)}<p class="mu">Noch keine Supplements.</p></div>`;
  if (arch.length) h += `<h2>Archiv</h2>` + arch.map(x => `<button class="card item done" style="width:100%;--h:${x.h}" data-info="${x.id}"><span class="ico">${svg(ICON[x.f])}</span><span class="grow"><strong>${esc(x.n)}</strong></span></button>`).join("");
  return h;
}

function termine(x, n = 3) {
  const l = [];
  for (let i = 1; i < 120 && l.length < n; i++) { const t = tag(i); if (faellig(x, iso(t))) l.push(t.toLocaleDateString("de-DE", { weekday: "short", day: "numeric", month: "numeric" })); }
  return l.join(" · ");
}
function plan() {
  const p = aktiv().flatMap(x => x.zs.map(z => ({ ...x, z }))).sort((a, b) => a.z.localeCompare(b.z) || a.n.localeCompare(b.n));
  let h = kopf("Alles im Voraus", "Einnahmeplan", plus);
  TZ.forEach(([name, ico], i) => {
    const g = p.filter(x => tzIdx(mins(x.z)) === i); if (!g.length) return;
    h += `<div><h2><span class="tzh t${i}">${svg(ico, 'width="21" height="21"')}${name}</span></h2><div class="card" style="padding:4px 18px">${g.map(x => `<div class="line" style="--h:${x.h}"><span><i class="punkt"></i>${esc(x.n)}<div class="mu">${zTxt(x, x.z)} · ${esc(x.m)} · ${tageText(x)}</div><div class="mu">Nächste: ${termine(x) || "–"}</div></span><button class="link" style="padding:0" data-edit="${x.id}">Ändern</button></div>`).join("")}</div></div>`;
  });
  if (!p.length) h += `<div class="card empty"><p class="mu">Noch nichts geplant.</p></div>`;
  if (p.length) h += `<div><h2>Zyklus <small>mit Pause</small></h2><div class="card" style="padding:4px 18px">${aktiv().map(x => `<div class="line"><span>${esc(x.n)}<div class="mu">${x.zyk ? `${x.zyk.an} Wochen nehmen, ${x.zyk.pause} Wochen Pause` : "ohne Pause"}</div></span><button class="link" style="padding:0" data-zyk="${x.id}">${x.zyk ? "Ändern" : "Anlegen"}</button></div>`).join("")}</div></div>`;
  return h + `<div><button class="cta ghost" data-ics>Erinnerungen in den iPhone-Kalender</button><p class="mu" style="margin:10px 4px 0">Zyklen mit Pause kennt der Kalender nicht.</p></div>`;
}
function zykSheet(id) {
  const x = S.p.find(q => q.id === id);
  sheet(`<h3>Zyklus: ${esc(x.n)}</h3><form id="zykform" data-id="${id}"><div class="two"><label class="f"><span>Wochen nehmen</span><input type="number" name="an" min="1" max="52" required value="${x.zyk?.an || 8}"></label><label class="f"><span>Wochen Pause</span><input type="number" name="pause" min="1" max="52" required value="${x.zyk?.pause || 2}"></label></div><p class="mu" style="margin-bottom:12px">Der Zyklus zählt ab ${new Date((x.start || iso(new Date())) + "T12:00").toLocaleDateString("de-DE")}.</p><button class="cta">Speichern</button></form>${x.zyk ? `<button class="cta ghost danger" data-zykweg="${id}">Zyklus entfernen</button>` : ""}<button class="link" style="width:100%" data-zu>Abbrechen</button>`);
}

const viel = () => S.viel && ["Muskelaufbau", "Ausdauer", "Abnehmen"].includes(S.ziel);
function eiweiss() {
  const g = +S.gew; if (!(g > 0)) return null;
  return viel() ? [Math.round(g * 1.2), Math.round(g * 2)] : [Math.round(g * .8)];
}
const eiText = e => e.length > 1 ? `${e[0]}–${e[1]} g` : `${e[0]} g`;
const dgeText = x => !x.d ? "–" : S.sex === "m" ? `${zahl(x.d[0])} ${x.u}` : S.sex === "w" ? `${zahl(x.d[1])} ${x.u}` : x.d[0] === x.d[1] ? `${zahl(x.d[0])} ${x.u}` : `♂ ${zahl(x.d[0])} · ♀ ${zahl(x.d[1])} ${x.u}`;
function dosis() {
  const summe = {};
  geplant(iso(new Date())).forEach(x => x.w.forEach(w => { if (!w.a) return; const key = w.n + "|" + w.u; summe[key] = (summe[key] || 0) + w.a; }));
  const um = { g: 1e6, mg: 1e3, "µg": 1 };
  let h = kopf("Orientierung, keine Beratung", "Dosis");
  const e = eiweiss();
  h += `<div class="card rech"><div class="kick">Eiweiß pro Tag</div><div class="gross">${e ? eiText(e) : "–"}</div><div class="two"><label class="f"><span>Gewicht (kg)</span><input type="number" inputmode="decimal" min="0" step="any" data-prof="gew" data-neu-render value="${esc(S.gew ?? "")}"></label><label class="f"><span>Ziel</span><select data-prof="ziel" data-neu-render>${zielOpt()}</select></label></div><label class="chk"><input type="checkbox" data-prof="viel" data-neu-render ${S.viel ? "checked" : ""}><span>Ich trainiere 5 Stunden oder mehr pro Woche</span></label><div class="mu">${viel() ? "1,2–2,0 g je kg (ISSN/ACSM, zitiert im DGE-Positionspapier 2020)" : "0,8 g je kg (DGE)"}. Für gesunde Erwachsene von 19 bis 64, aus Essen und Präparaten zusammen.</div></div>`;
  h += `<div><h2>Heute aus Supplements</h2><div class="card" style="padding:6px 18px">${Object.entries(summe).map(([key, a]) => {
    const [n, u] = key.split("|"), x = nachName(n), bu = x?.b && um[u] && um[x.u] ? x.b * um[x.u] / um[u] : null, ueber = bu && a > bu * 1.001;
    return `<div class="wert"><div><span>${esc(n)}</span><b>${zahl(a)} ${esc(u)}</b></div>${bu ? `<div class="bar ${ueber ? "ueber" : ""}"><i style="width:${Math.min(100, a / bu * 100)}%"></i></div><small>${ueber ? "Über dem BfR-Vorschlag von" : "BfR-Vorschlag: höchstens"} ${zahl(x.b)} ${x.u}${ueber ? ". Frag Arzt oder Apotheke." : ""}</small>` : ""}</div>`; }).join("") || '<div class="line mu">Noch keine Wirkstoffmengen. Sie kommen beim Scannen oder aus dem Katalog.</div>'}</div></div>`;
  const mit = KAT.filter(x => x.d || x.b), wahl = mit[S.dz] || mit.find(x => x.n === "Magnesium");
  h += `<div><h2>Nachschlagen</h2><div class="card"><label class="f"><select data-nach>${mit.map((x, i) => `<option value="${i}" ${x === wahl ? "selected" : ""}>${x.n}</option>`).join("")}</select></label><div class="zwei"><div><small>Zufuhr pro Tag (DGE)</small><b>${dgeText(wahl)}</b></div><div><small>Höchstens im Präparat (BfR)</small><b>${wahl.b ? zahl(wahl.b) + " " + wahl.u : "–"}</b></div></div>${wahl.t ? `<p class="tipp">${wahl.t}</p>` : ""}</div></div>`;
  const vorrat = aktiv().filter(x => x.v != null && rate(x)).map(x => ({ ...x, tg: Math.floor(x.v / rate(x)) })).sort((a, b) => a.tg - b.tg);
  if (vorrat.length) h += `<div><h2>Vorrat</h2><div class="card">${vorrat.map(x => `<div style="margin:6px 0 14px;--h:${x.h}"><div style="display:flex;justify-content:space-between"><span>${esc(x.n)}</span><b>${x.tg} Tage</b></div><div class="bar"><i style="width:${Math.min(100, x.tg / 90 * 100)}%"></i></div></div>`).join("")}</div></div>`;
  h += `<div><h2>Packung nachrechnen</h2><div class="card"><div class="tri"><label class="f"><span>Pro Einnahme</span><input type="number" inputmode="decimal" step="any" min="0" data-c="a"></label><label class="f"><span>Pro Tag</span><input type="number" inputmode="decimal" step="any" min="0" data-c="b"></label><label class="f"><span>Packung</span><input type="number" inputmode="decimal" step="any" min="0" data-c="p"></label></div><div id="cres" class="mu">SuppTrack rechnet nur nach.</div></div></div>`;
  return h + `<p class="mu klein">Werte für gesunde Erwachsene (DGE: 25 bis 50 Jahre), Stand 12/2026. Nicht für Kinder, Schwangere, Stillende oder bei Erkrankungen. Quellen: dge.de, bfr.bund.de.</p>`;
}

const zielOpt = () => ["", "Muskelaufbau", "Abnehmen", "Gesundheit", "Schlaf", "Ausdauer", "Sonstiges"].map(o => `<option value="${o}" ${(S.ziel || "") === o ? "selected" : ""}>${o || "Auswählen"}</option>`).join("");
const quote28 = () => { let n = 0, alle = 0; for (let i = -27; i <= 0; i++) { const k = iso(tag(i)); geplant(k).forEach(x => { const da = S.log[k]?.[x.k] === "done"; if (i < 0 && (x.start || k) <= k || da) { alle++; if (da) n++; } }); } return alle ? Math.round(n / alle * 100) : 0; };
const ANIM = [["welle", "Welle"], ["konfetti", "Konfetti"], ["funken", "Funken"], ["aus", "Ruhig"]], HERO = [["ring", "Ring"], ["zeit", "Große Uhrzeit"], ["kompakt", "Kompakt"]];
const reihe = (s, icon, farbe, titel, wert) => `<button class="reihe" data-seite="${s}"><span class="ri" style="--h:${farbe}">${svg(icon)}</span><span class="grow">${titel}</span><span class="mu">${esc(wert)}</span>${svg('<path d="M9 5l7 7-7 7"/>', 'class="pf"')}</button>`;
function mehr() {
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  return kopf("Dein Bereich", "Mehr") + (ios ? `<div class="card hint" style="margin-bottom:6px"><div><strong>Als App installieren</strong><div class="mu">In Safari auf Teilen, dann „Zum Home-Bildschirm“.</div></div></div>` : "") +
    `<button class="card profil" data-seite="profil"><span class="ava">${esc((S.name || "?").trim().charAt(0).toUpperCase())}</span><span class="grow"><strong>${esc(S.name || "Profil anlegen")}</strong><span class="mu">${esc([S.ziel, S.gew ? S.gew + " kg" : "", S.gr ? S.gr + " cm" : ""].filter(Boolean).join(" · ") || "Ziel, Gewicht und Größe")}</span></span>${svg('<path d="M9 5l7 7-7 7"/>', 'class="pf"')}</button>` +
    `<div class="kacheln"><div class="card"><b>🔥 ${streak()}</b><small>Tage in Folge</small></div><div class="card"><b>${quote28()}%</b><small>in 28 Tagen</small></div><div class="card"><b>${aktiv().length}</b><small>Supplements</small></div></div>` +
    `<div><h2>Mein Ziel</h2><div class="card liste">${reihe("profil", '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/>', "#3FD0C9", "Ziel und Körperdaten", S.ziel || "offen")}</div></div>` +
    `<div><h2>Aussehen</h2><div class="card liste">${reihe("farbe", '<path d="M12 3.5s6.5 7 6.500 11.3a6.500 6.500 0 01-13 0C5.500 10.500 12 3.500 12 3.500z"/>', "#8B7CFF", "Farbe", FARBEN[S.thema][0])}${reihe("anim", '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.500 2.500M15.500 15.500L18 18M6 18l2.500-2.500M15.500 8.500L18 6"/>', "#FFB454", "Animation beim Abhaken", ANIM.find(a => a[0] === S.anim)?.[1] || "")}${reihe("hero", '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M4 10h16"/>', "#55A6FF", "Startansicht", HERO.find(a => a[0] === S.hero)?.[1] || "")}</div></div>` +
    `<div><h2>Daten</h2><div class="card liste">${reihe("sicherung", '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', "#7ED957", "Sicherung", "")}${reihe("info", '<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8v.01"/>', "#FF6F91", "Datenschutz und Quellen", "")}</div></div>`;
}
let seite = null;
function seiteSheet(k) {
  seite = k;
  const seg = (key, l) => `<div class="seg">${l.map(([v, t]) => `<button class="${S[key] === v ? "on" : ""}" data-set="${key}" data-v="${v}">${t}</button>`).join("")}</div>`;
  const prof = (l, key, a = "") => `<label class="f"><span>${l}</span><input data-prof="${key}" value="${esc(S[key] ?? "")}" ${a}></label>`;
  const inhalt = {
    profil: ["Profil und Ziel", prof("Name", "name", 'placeholder="Wie heißt du?" autocomplete="given-name"') + `<div class="two">${prof("Gewicht (kg)", "gew", 'type="number" inputmode="decimal" step="any" min="0"')}${prof("Größe (cm)", "gr", 'type="number" inputmode="numeric" min="0"')}</div><label class="f"><span>Werte anzeigen für</span><select data-prof="sex"><option value="">beide</option><option value="m" ${S.sex === "m" ? "selected" : ""}>Männer</option><option value="w" ${S.sex === "w" ? "selected" : ""}>Frauen</option></select></label><label class="f"><span>Ziel</span><select data-prof="ziel">${zielOpt()}</select></label><label class="chk"><input type="checkbox" data-prof="viel" ${S.viel ? "checked" : ""}><span>Ich trainiere 5 Stunden oder mehr pro Woche</span></label><p class="mu">Mit Ziel oder Gewicht bekommst du auf der Startseite Tagesziele für Trinken und Eiweiß.</p>`],
    farbe: ["Farbe", `<div class="swatches">${Object.entries(FARBEN).map(([key, [n, bg, a, b]]) => `<button class="sw ${S.thema === key ? "on" : ""}" data-set="thema" data-v="${key}"><span style="background:${bg};--p:${a};--q:${b}"></span><strong>${n}</strong></button>`).join("")}</div>`],
    anim: ["Animation beim Abhaken", seg("anim", ANIM)],
    hero: ["Startansicht", seg("hero", HERO)],
    sicherung: ["Sicherung", `<button class="cta ghost" data-export>Sicherung speichern</button><button class="cta ghost" data-import>Sicherung laden</button><button class="cta ghost danger" data-leer>${S.demo ? "Beispiele löschen und selbst starten" : "Alle Daten löschen"}</button>`],
    info: ["Datenschutz und Quellen", `<p>Deine Einträge bleiben auf diesem Gerät. Kein Konto, kein Tracking.</p><p class="mu">Die App wird von GitHub Pages geladen, dabei sieht GitHub deine IP-Adresse.</p><p class="mu">Nur beim Scannen: Die Barcode-Nummer geht an Open Food Facts (Daten unter ODbL). Kann dein Handy Barcodes nicht selbst lesen, wird dafür ein Lesemodul von jsDelivr geladen. Beide sehen dabei deine IP-Adresse. Das Foto bleibt auf deinem Handy.</p><p class="mu">Werte: DGE/ÖGE-Referenzwerte (dge.de) und BfR-Höchstmengenvorschläge 2024 (bfr.bund.de). Orientierung, keine medizinische Beratung.</p>`]
  }[k];
  sheet(`<h3>${inhalt[0]}</h3>${inhalt[1]}<button class="link" style="width:100%" data-zu>Fertig</button>`);
}

// ---------- Tagesziele (Trinken, Eiweiß) ----------
const tz_ = () => { const k = sel; S.tages ||= {}; return S.tages[k] || { w: 0, e: 0 }; };
function ziele() {
  if (!S.ziel && !(+S.gew > 0)) return "";
  if (sel !== iso(new Date())) return "";
  const t = tz_(), e = eiweiss(), W = 1500;
  const zeile = (key, name, ist, soll, text, plus) => `<div class="ziel"><div><span>${name}</span><b>${text}</b></div><div class="bar"><i style="width:${Math.min(100, ist / soll * 100)}%"></i></div><div class="knopf"><button data-zminus="${key}" aria-label="${name} weniger">−</button><button data-zplus="${key}">+ ${plus}</button></div></div>`;
  return `<div class="card ziele"><div class="kick">Tagesziele${S.ziel ? " · " + esc(S.ziel) : ""}</div>${zeile("w", "Trinken", t.w, W, `${zahl(t.w / 1000)} / 1,5 l`, "0,25 l")}${e ? zeile("e", "Eiweiß", t.e, e[0], `${t.e} / ${eiText(e)}`, "10 g") : ""}<small class="mu">Orientierung für gesunde Erwachsene (DGE).</small></div>`;
}

// ---------- Katalog ----------
function katalogListe(q = "") {
  const t = q.trim().toLowerCase(); let g = "", h = "";
  KAT.forEach((x, i) => { if (t && !x.n.toLowerCase().includes(t)) return; if (x.g !== g) { g = x.g; h += `<h4>${g}</h4>`; } h += `<button class="kat" data-kat="${i}"><span class="ico klein" style="--h:${PALETTE[i % PALETTE.length]}">${svg(ICON[x.f])}</span><span class="grow">${x.n}</span><b>+</b></button>`; });
  return h || `<p class="mu">Nichts gefunden. Du kannst den Namen auch selbst eintippen.</p>`;
}
function katalogSheet() { sheet(`<h3>Katalog</h3><label class="f"><input id="ksuche" type="search" placeholder="Suchen" autocomplete="off"></label><div id="klist">${katalogListe()}</div><button class="link" style="width:100%" data-neu>Zurück</button>`); }
const ausKatalog = i => { const x = KAT[i]; return { n: x.n, f: x.f, mu: x.f === "Pulver" ? "g" : x.f === "Tropfen" ? "ml" : null, mn: MEH[x.f] ? 1 : "", w: [{ n: x.n, a: 0, u: x.u }] }; };

// ---------- Scan ----------
function scanSheet(meldung = "") {
  sheet(`<h3>Barcode scannen</h3><button class="cta" data-scanfoto>Barcode fotografieren</button><input type="file" id="scanfile" accept="image/*" capture="environment" hidden><form id="codeform"><label class="f"><span>Oder die Nummer unter dem Strichcode</span><input name="code" inputmode="numeric" pattern="[0-9 ]{8,16}" placeholder="z. B. 4012345678901" required></label><button class="cta ghost">Suchen</button></form><p id="scanmsg" class="mu">${meldung || "Die Nummer wird bei Open Food Facts nachgeschlagen. Nicht jedes Produkt ist dort."}</p><button class="link" style="width:100%" data-neu>Zurück</button>`);
}
const scanMsg = t => { const e = $("#scanmsg"); if (e) e.textContent = t; };
async function lesen(datei) {
  scanMsg("Foto wird gelesen …");
  const url = URL.createObjectURL(datei);
  try {
    if ("BarcodeDetector" in window) { const c = await new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] }).detect(await createImageBitmap(datei)); if (c[0]) return await suche(c[0].rawValue); }
    if (!window.ZXingBrowser) await new Promise((ok, no) => { const sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/@zxing/browser@0.1.5/umd/zxing-browser.min.js"; sc.onload = ok; sc.onerror = no; document.head.append(sc); });
    const bild = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const leser = new ZXingBrowser.BrowserMultiFormatReader();
    for (const breite of [1600, 900, 500]) {
      const f = Math.min(1, breite / bild.width), c = document.createElement("canvas"); c.width = bild.width * f; c.height = bild.height * f; c.getContext("2d").drawImage(bild, 0, 0, c.width, c.height);
      try { return await suche(leser.decodeFromCanvas(c).getText()); } catch (e) { if (breite === 500) throw e; }
    }
  } catch { scanMsg("Kein Barcode erkannt. Halte näher ran, ohne Spiegelung, oder tippe die Nummer ein."); }
  finally { URL.revokeObjectURL(url); }
}
const OFF = { "Vitamin A": "vitamin-a", "Vitamin D3": "vitamin-d", "Vitamin E": "vitamin-e", "Vitamin K1": "vitamin-k", "Vitamin C": "vitamin-c", "Vitamin B1": "vitamin-b1", "Vitamin B2": "vitamin-b2", "Niacin (B3)": "vitamin-pp", "Vitamin B6": "vitamin-b6", "Folsäure": "vitamin-b9", "Vitamin B12": "vitamin-b12", "Biotin (B7)": "biotin", "Pantothensäure (B5)": "pantothenic-acid", "Calcium": "calcium", "Magnesium": "magnesium", "Eisen": "iron", "Zink": "zinc", "Selen": "selenium", "Jod": "iodine", "Kupfer": "copper", "Mangan": "manganese", "Chrom": "chromium", "Molybdän": "molybdenum", "Kalium": "potassium" };
async function suche(code) {
  code = String(code).replace(/\D/g, "");
  scanMsg("Suche " + code + " …");
  let p;
  try { const a = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_de,brands,nutriments`); p = (await a.json()).product; } catch { return scanMsg("Keine Verbindung. Versuch es später oder nimm den Katalog."); }
  const name = p && (p.product_name_de || p.product_name);
  if (!name) return scanMsg(`Nummer ${code} ist dort nicht hinterlegt. Trag das Produkt selbst ein oder nimm den Katalog.`);
  const um = { g: 1, mg: 1e3, "µg": 1e6 }, w = [];
  Object.entries(OFF).forEach(([n, key]) => { const g = +p.nutriments?.[key + "_serving"], x = nachName(n); if (g > 0) w.push({ n, a: +(g * um[x.u]).toPrecision(3), u: x.u }); });
  form(null, { n: [String(p.brands || "").split(",")[0], name].filter(Boolean).join(" ").slice(0, 60), f: "Kapsel", w });
  toast(w.length ? "Gefunden. Bitte mit der Packung vergleichen." : "Gefunden, aber ohne Wirkstoffmengen.");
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
  app.className = tab === "plan" ? "" : neu === "tag" ? "in wechsel" : neu ? "in" : "";
  app.innerHTML = { heute, produkte, plan, dosis, mehr }[tab]();
  const nv = $("#nav"); if (!nv.children.length) nv.innerHTML = Object.entries(NAV).map(([k, [l, i]]) => `<button data-tab="${k}">${svg(i)}${l}</button>`).join("");
  [...nv.children].forEach(b => b.classList.toggle("on", b.dataset.tab === tab)); nv.style.setProperty("--i", Object.keys(NAV).indexOf(tab));
  const arc = $(".arc");
  if (arc) { arc.getBoundingClientRect(); arc.style.strokeDashoffset = arc.dataset.to; const p = geplant(sel); ringAlt = p.length ? p.filter(x => status(x.k) === "done").length / p.length : 0; if (ringAlt) arc.removeAttribute("opacity"); }
  frisch = null;
  wochenStart();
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
  if (sel > iso(new Date())) return;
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

function info(id, key) {
  const x = S.p.find(q => q.id === id), s = key && S.log[sel]?.[key], r = rate(x);
  sheet(`<div style="display:flex;gap:14px;align-items:center;margin-bottom:16px;--h:${x.h}"><span class="ico">${svg(ICON[x.f])}</span><div><h3 style="margin:0">${esc(x.n)}</h3><span class="mu">${x.zs.map(z => zTxt(x, z)).join(", ")} Uhr · ${esc(x.m)}</span></div></div>
  <div class="card" style="padding:6px 18px">${x.w.map(w => `<div class="line"><span>${esc(w.n)}</span><b>${w.a ? zahl(w.a) + " " + esc(w.u) : "–"}</b></div>`).join("")}${x.w.map(w => nachName(w.n)?.t).filter(Boolean).map(t => `<p class="tipp">${t}</p>`).join("")}<div class="line"><span>Wiederholung</span><b style="white-space:normal;text-align:right">${tageText(x)}</b></div><div class="line"><span>Nächste Einnahme</span><b style="white-space:normal;text-align:right">${naechste(x)}</b></div><div class="line"><span>Vorrat</span><b>${x.v == null ? "–" : x.v + " Portionen" + (r ? " · " + Math.floor(x.v / r) + " Tage" : "")}</b></div></div>
  ${x.note ? `<div class="card" style="margin-top:10px"><div class="mu">Notiz</div><div style="margin-top:4px">${esc(x.note)}</div></div>` : ""}
  ${s === "done" ? `<button class="cta ghost" data-rueck="${key}">Einnahme zurücknehmen</button>` : key && !s && sel <= iso(new Date()) ? `<button class="cta ghost" data-skip="${key}">Diese Einnahme überspringen</button>` : ""}
  <button class="cta" data-edit="${id}">Bearbeiten</button><button class="cta ghost" data-arch="${id}">${x.arch ? "Wieder aktivieren" : "Archivieren"}</button><button class="cta ghost danger" data-del="${id}">Löschen</button><button class="link" style="width:100%" data-zu>Schließen</button>`);
}

function mengeFeld(f, mn, mu) {
  if (MEH[f]) return `<span>Menge pro Einnahme</span><select name="mn">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<option ${Math.round(mn) === n ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  const us = f === "Pulver" ? ["mg", "g"] : ["ml", "µl"];
  return `<span>Menge pro Einnahme</span><div class="two"><input name="mn" type="number" step="any" min="0" inputmode="decimal" required value="${mn ?? ""}" placeholder="z. B. 5"><select name="mu">${us.map(u => `<option ${(mu || us[f === "Pulver" ? 1 : 0]) === u ? "selected" : ""}>${u}</option>`).join("")}</select></div>`;
}

let vorlageW = null;
function form(id, vorlage) {
  const x = S.p.find(q => q.id === id) || { f: "Kapsel", zs: ["08:00"], tage: [], w: [], ...vorlage };
  vorlageW = vorlage?.w || null;
  const rep = x.int > 1 ? "i" : x.tage?.length ? "w" : "t";
  const feld = (l, n, v, a = "") => `<label class="f"><span>${l}</span><input name="${n}" value="${esc(v ?? "")}" ${a}></label>`;
  const mn = x.mn ?? (parseFloat(String(x.m || "").replace(",", ".")) || (MEH[x.f] ? 1 : ""));
  sheet(`<h3>${id ? "Bearbeiten" : "Neues Supplement"}</h3><form id="form" data-id="${id || ""}">
  ${id ? "" : `<div class="two"><button type="button" class="cta ghost" data-scan>Barcode scannen</button><button type="button" class="cta ghost" data-katalog>Aus Katalog</button></div>`}
  ${feld("Name", "n", x.n, 'required placeholder="z. B. Zink" autocomplete="off"')}
  <div class="f"><span>Form</span><div class="forms">${Object.keys(ICON).map(f => `<label><input type="radio" name="f" value="${f}" ${x.f === f ? "checked" : ""}><div>${svg(ICON[f])}${f}</div></label>`).join("")}</div></div>
  <div class="f" id="mf">${mengeFeld(x.f, mn, x.mu)}</div>
  <div class="f"><span>Einnahmezeiten</span><div class="chips">${TZ.map(([n], i) => `<button type="button" data-tz="${i}">${n}</button>`).join("")}</div><div class="zeiten" id="zeiten">${x.zs.map(z => zt(z, x.sp?.[z] || "")).join("")}</div><button type="button" class="link" data-zeit>+ Zeit</button></div>
  <div class="f"><span>Wiederholung</span><select name="rep"><option value="t" ${rep === "t" ? "selected" : ""}>Täglich</option><option value="w" ${rep === "w" ? "selected" : ""}>Bestimmte Wochentage</option><option value="i" ${rep === "i" ? "selected" : ""}>Alle paar Tage</option></select>
    <div id="rw" class="tage" style="margin-top:10px" ${rep === "w" ? "" : "hidden"}>${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" name="tag" value="${i}" ${!x.tage.length || x.tage.includes(i) ? "checked" : ""}><div>${TAGE[i]}</div></label>`).join("")}</div>
    <div id="ri" class="two" style="margin-top:10px" ${rep === "i" ? "" : "hidden"}><label class="f" style="margin:0"><span>Alle … Tage</span><input type="number" name="int" min="2" max="60" inputmode="numeric" value="${x.int > 1 ? x.int : 5}"></label><label class="f" style="margin:0"><span>Erster Tag</span><input type="date" name="start" value="${x.start || iso(new Date())}"></label></div></div>
  ${x.w.length ? `<div class="f"><span>Wirkstoff pro Einnahme (alle Stück zusammen)</span><div class="card" style="padding:4px 14px">${x.w.map(w => `<div class="line"><span>${esc(w.n)}</span><span class="wm"><input type="number" step="any" min="0" inputmode="decimal" name="wa${x.w.indexOf(w)}" value="${w.a || ""}" placeholder="Menge" aria-label="${esc(w.n)} Menge"> ${esc(w.u)}</span></div>`).join("")}</div></div>` : ""}
  <div class="two">${feld("Packung (Stück)", "g", x.g, 'type="number" min="1" inputmode="numeric"')}${feld("Vorrat (Stück)", "v", x.v, 'type="number" min="0" inputmode="numeric"')}</div>
  <label class="f"><span>Notiz</span><textarea name="note" rows="2" placeholder="z. B. mit einer Mahlzeit">${esc(x.note || "")}</textarea></label>
  <button class="cta">Speichern</button></form><button class="link" style="width:100%" data-zu>Abbrechen</button>`);
}
function nameSheet() {
  sheet(`<h3>Wie heißt du?</h3><p class="mu" style="margin-bottom:14px">Damit SuppTrack dich begrüßen kann. Der Name bleibt auf deinem Handy.</p><form id="nameform"><label class="f"><input name="name" placeholder="Dein Name" autocomplete="given-name" required></label><button class="cta">Weiter</button></form><button class="link" style="width:100%" data-zu>Überspringen</button>`);
}

function laden(name, typ, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: typ })); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function kalender() {
  const BY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], heute = iso(new Date()).replaceAll("-", "");
  const ev = aktiv().flatMap(x => x.zs.map(z => {
    const dd = (x.int > 1 && x.start ? x.start : iso(new Date())).replaceAll("-", ""), by = x.tage || [];
    const rr = x.int > 1 ? `DAILY;INTERVAL=${x.int}` : by.length && by.length < 7 ? "WEEKLY;BYDAY=" + by.map(i => BY[i]).join(",") : "DAILY";
    const dur = x.sp?.[z] ? Math.max(5, mins(x.sp[z]) - mins(z)) : 5;
    return `BEGIN:VEVENT\r\nUID:supptrack-${x.id}-${z.replace(":", "")}\r\nDTSTAMP:${heute}T000000Z\r\nDTSTART:${dd}T${z.replace(":", "")}00\r\nDURATION:PT${dur}M\r\nRRULE:FREQ=${rr}\r\nSUMMARY:${x.n.replace(/[,;\\\r\n]/g, " ")} nehmen\r\nBEGIN:VALARM\r\nTRIGGER:PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:SuppTrack\r\nEND:VALARM\r\nEND:VEVENT`;
  })).join("\r\n");
  laden("supptrack.ics", "text/calendar", `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//SuppTrack//DE\r\n${ev}\r\nEND:VCALENDAR`);
}

document.addEventListener("click", e => {
  if (e.target.id === "sheet") return sheet("");
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; wpos = null; sel = iso(new Date()); ringAlt = 0; render(true); scrollTo(0, 0); }
  else if (d.day) { sel = d.day; render("tag"); }
  else if (d.take) setze(d.take, "done", b);
  else if (d.skip) { sheet(""); setze(d.skip, "skip", b); }
  else if (d.seite) seiteSheet(d.seite);
  else if (d.zplus || d.zminus) { const key = d.zplus || d.zminus, t = { ...tz_() }, schritt = key === "w" ? 250 : 10; t[key] = Math.max(0, t[key] + (d.zplus ? schritt : -schritt)); S.tages[sel] = t; save(); render(); }
  else if (d.set) { S[d.set] = d.v; save(); render(); seiteSheet(seite); if (d.set === "anim") { const r = b.getBoundingClientRect(); effekt(r.x + r.width / 2, r.y); } }
    else if (d.info) info(+d.info, d.ikey);
  else if (d.edit) form(+d.edit);
  else if (d.neu !== undefined) form();
  else if (d.zeit !== undefined) $("#zeiten").insertAdjacentHTML("beforeend", zt("12:00"));
  else if (d.tz !== undefined) { const [a, bb] = TZD[+d.tz]; $("#zeiten").insertAdjacentHTML("beforeend", zt(a, bb)); }
  else if (d.jetzt !== undefined) { const w = $("#weeks"); sel = iso(new Date()); wpos = 8 * w.clientWidth; render("tag"); }
  else if (d.zyk) zykSheet(+d.zyk);
  else if (d.zykweg) { const x = S.p.find(q => q.id === +d.zykweg); x.zyk = null; save(); sheet(""); render(); toast("Zyklus entfernt"); }
  else if (d.katalog !== undefined) katalogSheet();
  else if (d.kat !== undefined) form(null, ausKatalog(+d.kat));
  else if (d.scan !== undefined) scanSheet();
  else if (d.scanfoto !== undefined) $("#scanfile").click();
  else if (d.rechne !== undefined) { S.dz = +d.rechne; render(); }
  else if (d.rueck) { const t = S.log[sel] ||= {}, k = d.rueck, x = S.p.find(q => q.id === +k.split("@")[0]); if (t[k] === "done" && x?.v != null) x.v++; delete t[k]; save(); sheet(""); mitFlip(() => render()); toast("Wieder offen"); }
  else if (d.del) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Nochmal tippen zum Löschen"; return; } const id = +d.del; S.p = S.p.filter(q => q.id !== id); Object.values(S.log).forEach(t => Object.keys(t).forEach(k => { if (k.startsWith(id + "@")) delete t[k]; })); save(); sheet(""); render(); toast("Gelöscht"); }
  else if (d.zdel !== undefined) b.closest(".zt").remove();
  else if (d.zu !== undefined) sheet("");
  else if (d.arch) { const x = S.p.find(q => q.id === +d.arch); x.arch = !x.arch; save(); sheet(""); render(); }
  else if (d.undo !== undefined) { undo?.(); $("#toast").classList.remove("show"); }
  else if (d.ics !== undefined) kalender();
  else if (d.export !== undefined) laden(`supptrack-sicherung-${iso(new Date())}.json`, "application/json", JSON.stringify(S));
  else if (d.import !== undefined) {
    const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
    i.onchange = async () => { try { const j = JSON.parse(await i.files[0].text()); if (!Array.isArray(j.p) || !j.log || !j.p.every(x => Number.isFinite(x.id) && ICON[x.f] && /^#[0-9a-fA-F]{6}$/.test(x.h) && Array.isArray(x.w) && (Array.isArray(x.zs) ? x.zs.every(z => /^\d\d:\d\d$/.test(z)) : /^\d\d:\d\d$/.test(x.z)) && (x.v == null || Number.isFinite(x.v)))) throw 0; S = j; migriere(); save(); sheet(""); render(true); toast("Sicherung geladen"); } catch { toast("Das ist keine gültige Sicherung"); } };
    i.click();
  }
  else if (d.leer !== undefined) { if (!confirm("Wirklich alle Einträge löschen?")) return; S = { ...S, p: [], log: {}, tages: {}, demo: false }; save(); sheet(""); tab = "heute"; render(true); if (!S.name) nameSheet(); }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  const fd = new FormData(e.target), f = Object.fromEntries(fd);
  if (e.target.id === "zykform") { const x = S.p.find(q => q.id === +e.target.dataset.id); x.zyk = { an: Math.max(1, +f.an || 8), pause: Math.max(1, +f.pause || 2) }; save(); sheet(""); render(); toast("Zyklus gespeichert"); return; }
  if (e.target.id === "codeform") { suche(f.code); return; }
  if (e.target.id === "nameform") { S.name = f.name.trim(); save(); sheet(""); render(true); return; }
  const id = +e.target.dataset.id, za = fd.getAll("z"), zb = fd.getAll("zb"), zs = [], sp = {};
  za.forEach((z, i) => { if (!z || zs.includes(z)) return; zs.push(z); if (zb[i] && zb[i] !== z) sp[z] = zb[i]; });
  if (!zs.length) return toast("Bitte mindestens eine Zeit eintragen");
  zs.sort();
  const num = v => v === "" || v == null ? null : +v, alt = S.p.find(q => q.id === id), tg = fd.getAll("tag").map(Number);
  const mn = +String(f.mn).replace(",", ".") || 1, m = MEH[f.f] ? `${mn} ${MEH[f.f][mn === 1 ? 0 : 1]}` : `${zahl(mn)} ${f.mu}`;
  const daten = { n: f.n.trim(), f: f.f, m, mn, mu: MEH[f.f] ? null : f.mu, zs, sp, tage: f.rep === "w" && tg.length < 7 ? tg : [], int: f.rep === "i" ? Math.max(2, +f.int || 2) : null, start: f.start || iso(new Date()), g: num(f.g), v: num(f.v), note: (f.note || "").trim(), w: (alt ? alt.w : vorlageW || []).map((w, i) => ({ ...w, a: Math.max(0, +fd.get("wa" + i) || 0) })) };
  if (alt) {
    const weg = alt.zs.filter(z => !zs.includes(z)), neuZ = zs.filter(z => !alt.zs.includes(z));
    if (weg.length === neuZ.length) Object.values(S.log).forEach(t => weg.forEach((z, i) => { const a = id + "@" + z; if (t[a]) { t[id + "@" + neuZ[i]] = t[a]; delete t[a]; } }));
    Object.assign(alt, daten);
  }
  else S.p.push({ id: Date.now(), h: freieFarbe(S.p.map(q => q.h)), ...daten });
  save(); sheet(""); render(true); toast("Gespeichert");
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.prof) { S[t.dataset.prof] = t.type === "checkbox" ? t.checked : t.dataset.prof === "name" ? t.value.trim() : t.value; save(); if (t.dataset.neuRender !== undefined || t.closest("#sheet")) render(); return; }
  if (t.dataset.nach !== undefined) { S.dz = +t.value; save(); render(); return; }
  if (t.id === "scanfile") { if (t.files[0]) lesen(t.files[0]); t.value = ""; return; }
  if (!t.closest("#form")) return;
  if (t.name === "f") $("#mf").innerHTML = mengeFeld(t.value, MEH[t.value] ? 1 : "", null);
  if (t.name === "rep") { $("#rw").hidden = t.value !== "w"; $("#ri").hidden = t.value !== "i"; }
});
document.addEventListener("input", e => {
  if (e.target.id === "ksuche") { $("#klist").innerHTML = katalogListe(e.target.value); return; }
  if (!e.target.dataset.c) return;
  const v = k => +$(`[data-c=${k}]`).value || 0, a = v("a"), b = v("b"), p = v("p");
  $("#cres").innerHTML = a && b ? `Pro Tag: <b>${zahl(a * b)}</b>${p ? ` · Packung reicht <b>${Math.floor(p / (a * b))} Tage</b>` : ""}` : "SuppTrack rechnet nur nach.";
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
intro.querySelector("b").innerHTML = [..."SuppTrack"].map((c, i) => `<span style="animation-delay:${1.05 + i * .05}s">${c}</span>`).join("");
if (sessionStorage.intro) intro.remove(); else { sessionStorage.intro = 1; setTimeout(() => intro.classList.add("weg"), 3100); setTimeout(() => intro.remove(), 3700); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
render(true);
setTimeout(() => { if (tab === "heute" && sel === iso(new Date())) { const h = $(".top h1"); if (h) { h.textContent = "Heute"; h.animate([{ opacity: 0 }, { opacity: 1 }], 500); } } }, 8000);
