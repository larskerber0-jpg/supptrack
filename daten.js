// Werte für gesunde Erwachsene. Abgerufen am 23.12.2026.
// d = DGE-Referenzwert pro Tag (25 bis unter 51 Jahre) [Männer, Frauen], aus Essen UND Präparaten zusammen.
// b = Höchstmengenvorschlag des BfR (2024) pro Tagesdosis eines Nahrungsergänzungsmittels.
const KAT = [];
const k = (g, n, u, f, o = {}) => KAT.push({ g, n, u, f, ...o });
const V = "Vitamine", M = "Mineralstoffe", A = "Aminosäuren", S_ = "Weitere";

k(V, "Vitamin A", "µg", "Kapsel", { d: [850, 700], b: 200, t: "BfR: In der Schwangerschaft nur nach ärztlicher Rücksprache." });
k(V, "Vitamin B1", "mg", "Tablette");
k(V, "Vitamin B2", "mg", "Tablette");
k(V, "Niacin (B3)", "mg", "Tablette");
k(V, "Pantothensäure (B5)", "mg", "Tablette");
k(V, "Vitamin B6", "mg", "Tablette", { d: [1.6, 1.4], b: .9 });
k(V, "Biotin (B7)", "µg", "Tablette");
k(V, "Folsäure", "µg", "Tablette", { d: [300, 300], b: 200, t: "DGE: Wer schwanger werden kann und will, braucht zusätzlich 400 µg. Sprich mit Ärztin oder Arzt." });
k(V, "Vitamin B12", "µg", "Tablette", { d: [4, 4], b: 25 });
k(V, "Vitamin C", "mg", "Tablette", { d: [110, 95], b: 250 });
k(V, "Vitamin D3", "µg", "Tropfen", { d: [20, 20], b: 20, t: "Fettlöslich. Der DGE-Wert gilt, wenn der Körper selbst keines bildet." });
k(V, "Vitamin E", "mg", "Kapsel", { d: [8, 8], b: 30, t: "Fettlöslich." });
k(V, "Vitamin K1", "µg", "Kapsel", { d: [70, 60], b: 80, t: "BfR: Mit Blutverdünnern nur unter ärztlicher Kontrolle." });
k(V, "Vitamin K2", "µg", "Kapsel", { b: 25, t: "BfR: Mit Blutverdünnern nur unter ärztlicher Kontrolle." });

k(M, "Calcium", "mg", "Tablette", { d: [1000, 1000], b: 500, t: "BfR: Über 250 mg keine weiteren Calcium-Präparate dazunehmen." });
k(M, "Magnesium", "mg", "Kapsel", { d: [350, 300], b: 250, t: "BfR: Die Tagesmenge auf zwei oder mehr Portionen verteilen." });
k(M, "Eisen", "mg", "Tablette", { d: [11, 16], b: 6, t: "DGE: Vitamin C verbessert die Aufnahme, Kaffee und schwarzer Tee hemmen sie. BfR: Männer, Schwangere und Frauen nach den Wechseljahren nur nach ärztlicher Rücksprache." });
k(M, "Zink", "mg", "Tablette", { d: [14, 8], b: 6.5, t: "DGE: Phytat (Vollkorn, Hülsenfrüchte) hemmt die Aufnahme. BfR: Über 3,5 mg keine weiteren Zink-Präparate dazunehmen." });
k(M, "Selen", "µg", "Tablette", { d: [70, 60], b: 40 });
k(M, "Jod", "µg", "Tablette", { d: [150, 150], b: 100 });
["Kupfer", "Mangan", "Chrom", "Molybdän", "Kalium"].forEach(n => k(M, n, n === "Kalium" ? "mg" : "µg", "Tablette"));

["L-Arginin", "L-Citrullin", "L-Glutamin", "BCAA", "EAA", "Beta-Alanin", "Taurin", "L-Carnitin", "Glycin", "L-Theanin", "L-Tyrosin", "L-Lysin"].forEach(n => k(A, n, "g", "Pulver"));

k(S_, "Kreatin", "g", "Pulver");
k(S_, "Whey Protein", "g", "Pulver");
k(S_, "Pflanzenprotein", "g", "Pulver");
k(S_, "Omega-3 (EPA + DHA)", "mg", "Kapsel");
k(S_, "Kollagen", "g", "Pulver");
k(S_, "Coenzym Q10", "mg", "Kapsel");
k(S_, "Probiotika", "mg", "Kapsel");
k(S_, "Flohsamenschalen", "g", "Pulver");

const nachName = n => { const q = String(n).toLowerCase(); return KAT.find(x => x.n.toLowerCase() === q) || KAT.find(x => q.startsWith(x.n.toLowerCase() + " ")) || (q === "vitamin d" ? KAT.find(x => x.n === "Vitamin D3") : null); };
