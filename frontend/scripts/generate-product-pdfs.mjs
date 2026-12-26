#!/usr/bin/env node
// Generates one branded A4 PDF per product per language from src/data/product-content.json
// into public/pdfs/<File>-<Language>.pdf (static assets: no backend or database needed to download them).
// Uses headless Chromium (Playwright) so Hindi, Gujarati and Marathi text is shaped correctly with Noto fonts.
// Run: cd frontend && yarn pdfs   (needs `playwright` installed here or in ../tests)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "pdfs");
// Unpublished products (no catalogue card yet, `draft: true`) are written outside public/ so they are never served.
const DRAFT_OUT = join(ROOT, "pdf-drafts");
const data = JSON.parse(readFileSync(join(ROOT, "src/data/product-content.json"), "utf8"));
// Detailed multi-section content (same files the product details page uses); products without an entry keep the 1-page sheet.
const DETAILS = Object.fromEntries(
  Object.keys(data.languages).map((l) => [l, JSON.parse(readFileSync(join(ROOT, `src/data/product-details/${l}.json`), "utf8"))]),
);

function loadPlaywright() {
  for (const base of [ROOT, resolve(ROOT, "../tests")]) {
    try {
      return createRequire(join(base, "package.json"))("playwright");
    } catch {
      /* try next */
    }
  }
  throw new Error("playwright not found — run `yarn add -D playwright` in frontend/ or install ../tests");
}

const font = (pkg, file) => pathToFileURL(join(ROOT, "node_modules", pkg, "files", file)).href;
const FONTS = `
@font-face{font-family:Jakarta;src:url(${font("@fontsource-variable/plus-jakarta-sans", "plus-jakarta-sans-latin-wght-normal.woff2")});font-weight:200 800}
@font-face{font-family:DMSans;src:url(${font("@fontsource-variable/dm-sans", "dm-sans-latin-wght-normal.woff2")});font-weight:100 1000}
${[400, 600, 700].map((w) => `
@font-face{font-family:NotoDeva;src:url(${font("@fontsource/noto-sans-devanagari", `noto-sans-devanagari-devanagari-${w}-normal.woff2`)});font-weight:${w}}
@font-face{font-family:NotoGuj;src:url(${font("@fontsource/noto-sans-gujarati", `noto-sans-gujarati-gujarati-${w}-normal.woff2`)});font-weight:${w}}`).join("")}`;

const IMG = "https://static.prod-images.emergentagent.com/jobs/60939758-e509-44fa-a5ab-3320b9646bab/images/";
const CATEGORY_IMAGE = {
  "bio-fertilizers": IMG + "912c9315df2adfc869c79535584a11716a9800a39fab0a94a2e3bd14d50cac89.jpeg",
  "organic-fertilizers": IMG + "6ff925fa7a006aab1e505fd19eb6b955dc118c211d550406343660f2e978f7c6.jpeg",
  "bio-stimulants": IMG + "db68837a2b7afd2eabdca61353a6fb964eddb57b1018c995359755b1106befb7.jpeg",
  micronutrients: IMG + "21be7cc6350d3be3b6929853509430d3068049e1d2cd9851103d037de8b71fce.jpeg",
};
const SITE = {
  company: "VRK ECOLIFE PVT. LTD.",
  tagline: "Microbes to Miracle – Rooted in Science, Growing a Greener Tomorrow.",
  address: "Near APMC Market, N.H. No. 8, Piplag, Taluka Nadiad, District Kheda, Gujarat, India – 387355",
  phones: ["+91 99789 02889", "+91 92745 36073"],
  email: "info@vrkecolife.com",
  website: "www.vrkecolife.com",
};
const LEAF = `<svg viewBox="0 0 32 32" width="22" height="22" fill="#fff"><path d="M27.5 4.5C14 4 5.5 10.5 5 21c-.1 1.7.3 3.4 1 5 .2.4.7.5 1 .2C11 22.5 15.6 19.3 21 17c-5 3.2-9.3 7-12.4 11 .5.1 1 .2 1.6.2C21 28.5 27.6 19.6 27.5 4.5z"/></svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function css(lang) {
  const body = lang === "gu" ? "NotoGuj" : "NotoDeva";
  return `${FONTS}
@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;width:210mm;height:297mm;font-family:DMSans,${body},sans-serif;color:#0B2B1B;position:relative}
h1,h2,.brand{font-family:Jakarta,${body},sans-serif}
.head{background:linear-gradient(120deg,#075B35,#168B45);color:#fff;padding:12mm 16mm 10mm;display:flex;justify-content:space-between;align-items:center}
.logo{display:flex;align-items:center;gap:10px}.mark{width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg,#075B35,#168B45 55%,#8CC63E);display:grid;place-items:center;border:1px solid rgba(255,255,255,.3);position:relative}
.mark i{position:absolute;right:-2px;bottom:-2px;width:10px;height:10px;border-radius:50%;background:#F28C28;border:2px solid #fff}
.brand{font-size:19px;font-weight:800;letter-spacing:-.2px}.brand small{display:block;font-size:8.5px;letter-spacing:3px;color:#8CC63E;font-weight:700;margin-top:3px}
.iso{background:#8CC63E;color:#053A22;font-weight:700;font-size:10px;padding:6px 12px;border-radius:99px}
.tag{font-size:9.5px;color:#C2E2D0;margin-top:7mm;letter-spacing:.3px}
.main{padding:10mm 16mm 0}.sheet{font-size:9px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:#168B45}
.top{display:flex;gap:10mm;align-items:flex-start;margin-top:3mm}.top .txt{flex:1}
h1{font-size:34px;line-height:1.05;margin:3mm 0 1.5mm;color:#075B35;font-weight:800}.sub{font-size:14px;font-weight:600;color:#168B45}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:5mm}.chip{font-size:10.5px;padding:5px 10px;border-radius:8px;background:#F0F7ED;color:#075B35}.chip b{font-weight:700}
.img{width:58mm;height:58mm;border-radius:14px;object-fit:cover;box-shadow:0 8px 24px rgba(7,91,53,.15)}
h2{font-size:12px;text-transform:uppercase;letter-spacing:1.8px;color:#168B45;margin:9mm 0 3mm;font-weight:700}
.desc{font-size:13px;line-height:1.75;color:#203a2c}
ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1fr 1fr;gap:3mm 6mm}
li{font-size:12px;line-height:1.6;padding:3mm 4mm 3mm 9mm;border:1px solid #E2EADE;border-radius:10px;position:relative}
li:before{content:"";position:absolute;left:3.5mm;top:4.6mm;width:7px;height:7px;border-radius:50%;background:#8CC63E}
.note{margin-top:8mm;font-size:11px;line-height:1.6;padding:4mm 5mm;border-left:4px solid #F28C28;background:#FEF6EE;border-radius:6px}
.contact{margin-top:8mm;background:#053A22;color:#fff;border-radius:14px;padding:6mm 7mm;display:grid;grid-template-columns:1.4fr 1fr;gap:5mm;font-size:11px;line-height:1.6}
.contact h3{margin:0 0 2mm;font-size:11px;color:#8CC63E;text-transform:uppercase;letter-spacing:1.5px}
.foot{position:absolute;left:0;right:0;bottom:0;background:#F0F7ED;padding:5mm 16mm;font-size:9.5px;color:#4B6E5B;display:flex;justify-content:space-between}
.foot b{color:#075B35}
body.indic h2,body.indic .sheet,body.indic .contact h3{letter-spacing:0;text-transform:none}`;
}

const head = (L) => `<div class="head"><div><div class="logo"><div class="mark">${LEAF}<i></i></div><div class="brand">VRK ECOLIFE<small>PVT. LTD.</small></div></div>
<div class="tag">${esc(SITE.tagline)}</div></div><div class="iso">${esc(L.iso)}</div></div>`;
const top = (p, lang, L, extra = "") => `<div class="sheet">${esc(L.sheet)}</div>
<div class="top"><div class="txt"><h1>${esc(p.name)}</h1><div class="sub">${esc(p.subtitle)}</div>
<div class="chips"><span class="chip"><b>${esc(L.category)}:</b> ${esc(data.categories[p.category][lang])}</span><span class="chip"><b>${esc(L.type)}:</b> ${esc(p.type[lang])}</span></div>${extra}</div>
${CATEGORY_IMAGE[p.category] ? `<img class="img" src="${CATEGORY_IMAGE[p.category]}">` : ""}</div>`;
const contact = (L) => `<div class="contact"><div><h3>${esc(L.contact)}</h3>${esc(SITE.company)}<br>${esc(SITE.address)}</div>
<div><h3>&nbsp;</h3>${SITE.phones.map(esc).join("<br>")}<br>${esc(SITE.email)}<br>${esc(SITE.website)}</div></div>`;
const foot = (L) => `<div class="foot"><span><b>${esc(SITE.company)}</b> · ${esc(L.iso)}</span><span>${esc(SITE.website)}</span></div>`;

/** Original one-page sheet (products without detailed content). */
function html(p, lang) {
  const L = data.pdfLabels[lang];
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css(lang)}</style></head><body class="${lang === "en" ? "" : "indic"}">
${head(L)}
<div class="main">${top(p, lang, L)}
<h2>${esc(L.overview)}</h2><div class="desc">${esc(p.description[lang])}</div>
<h2>${esc(L.benefits)}</h2><ul>${p.benefits[lang].map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
<div class="note">${esc(L.guidance)}</div>
${contact(L)}</div>
${foot(L)}
</body></html>`;
}

function section(s) {
  const parts = [];
  if (s.table) {
    const [hd, ...rows] = s.table;
    parts.push(`<table class="t"><thead><tr>${hd.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${rows
      .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
      .join("")}</tbody></table>`);
  }
  (s.text ?? []).forEach((x) => parts.push(`<p class="para">${esc(x)}</p>`));
  if (s.list) parts.push(`<ul class="bl">${s.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`);
  if (s.steps) parts.push(`<ol class="steps">${s.steps.map((x, i) => `<li><span>${i + 1}</span>${esc(x)}</li>`).join("")}</ol>`);
  if (s.flow) parts.push(`<div class="flow">${s.flow.map((x) => `<span>${esc(x)}</span>`).join("<i>→</i>")}</div>`);
  if (s.note) parts.push(`<div class="ref">${esc(s.note)}</div>`);
  const body = parts.join("");
  return `<div class="sec"><h2>${esc(s.h)}</h2>${s.warn ? `<div class="note warn">${body}</div>` : body}</div>`;
}

/** Detailed technical brochure: same header, colours, type and footer; content flows onto further A4 pages. */
function detailHtml(p, lang, d) {
  const L = data.pdfLabels[lang];
  const D = DETAILS[lang]._labels;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><style>${css(lang)}
body{height:auto}.foot{position:fixed}.main{padding:0 16mm}
table.wrap{width:100%;border-collapse:collapse}table.wrap td{padding:0}.sp-top{height:7mm}.sp-bot{height:18mm}
.lead{font-size:12px;line-height:1.6;color:#203a2c;margin-top:4mm}
.desc p{margin:0 0 2mm}.desc{font-size:12px;line-height:1.6}
h2{margin:5mm 0 2mm;break-after:avoid}.sec .note,.sec .flow{break-inside:avoid}
ul.ben{gap:2mm 5mm}ul.ben li{font-size:11px;line-height:1.45;padding:1.8mm 3.5mm 1.8mm 8mm;break-inside:avoid}ul.ben li:before{top:3.2mm;left:3.2mm}
ul.ben b{color:#075B35}
table.t{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #E2EADE;border-radius:10px;overflow:hidden;font-size:11px;line-height:1.5}
table.t th{background:#F0F7ED;color:#075B35;text-align:left;padding:2mm 4mm;font-weight:700}
table.t td{padding:1.8mm 4mm;border-top:1px solid #E2EADE;color:#203a2c;vertical-align:top}table.t td:first-child{font-weight:600;color:#075B35;width:38%}
.t tr{break-inside:avoid}
.para{font-size:11.5px;line-height:1.6;margin:0 0 1.5mm;color:#203a2c}
ul.bl{gap:1mm 6mm}ul.bl li{border:0;border-radius:0;font-size:11.5px;line-height:1.5;padding:.8mm 0 .8mm 5mm}ul.bl li:before{left:0;top:2.6mm;width:6px;height:6px}
ol.steps{margin:0;padding:0;list-style:none;display:grid;gap:1.6mm}ol.steps li:before{display:none}ol.steps li{border:0;border-radius:0;padding:0;font-size:11.5px;line-height:1.5;display:flex;gap:3mm;align-items:flex-start}
ol.steps span{flex:none;width:5.5mm;height:5.5mm;border-radius:50%;background:#F0F7ED;color:#075B35;font-weight:700;font-size:10px;display:grid;place-items:center}
.flow{display:flex;flex-wrap:wrap;align-items:center;gap:2mm}.flow span{background:#F0F7ED;border:1px solid #E2EADE;border-radius:8px;padding:2mm 3.5mm;font-size:11px;color:#075B35;font-weight:600}
.flow i{color:#8CC63E;font-style:normal;font-weight:700}
.ref{font-size:10px;line-height:1.5;color:#4B6E5B;margin-top:2mm;font-style:italic}
.note{margin-top:0}.note.warn ul.bl li:before{background:#F28C28}.note.warn .para:last-child{margin:0}
.dose{margin-top:0}.contact{break-inside:avoid;margin-top:6mm;padding:5mm 7mm}
</style></head><body class="${lang === "en" ? "" : "indic"}">
${head(L)}
<table class="wrap"><thead><tr><td><div class="sp-top"></div></td></tr></thead>
<tfoot><tr><td><div class="sp-bot"></div></td></tr></tfoot><tbody><tr><td><div class="main">
${top(p, lang, L, `<div class="lead">${esc(d.intro)}</div>`)}
<h2>${esc(D.overview)}</h2><div class="desc">${d.overview.map((x) => `<p>${esc(x)}</p>`).join("")}</div>
<h2>${esc(D.benefits)}</h2><ul class="ben">${d.benefits.map((b) => `<li>${b.d ? `<b>${esc(b.t)}:</b> ${esc(b.d)}` : esc(b.t)}</li>`).join("")}</ul>
${d.sections.map(section).join("\n")}
<div class="sec"><h2>${esc(D.dosage)}</h2><div class="note dose">${esc(d.dosageNotePdf ?? D.dosageNote)}</div></div>
${contact(L)}
</div></td></tr></tbody></table>
${foot(L)}
</body></html>`;
}

const { chromium } = loadPlaywright();
mkdirSync(OUT, { recursive: true });
mkdirSync(DRAFT_OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
let n = 0;
const only = process.argv.slice(2);
for (const [slug, p] of Object.entries(data.products)) {
  if (only.length && !only.includes(slug)) continue;
  for (const [lang, meta] of Object.entries(data.languages)) {
    const d = DETAILS[lang][slug];
    await page.setContent(d ? detailHtml(p, lang, d) : html(p, lang), { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const file = join(p.draft ? DRAFT_OUT : OUT, `${p.file}-${meta.file}.pdf`);
    await page.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true });
    n += 1;
  }
}
await browser.close();
console.log(`Generated ${n} PDFs in ${OUT}`);
