"""Sync card-level fields in src/data/product-content.json from the detailed files in src/data/product-details/.

For every product that has detailed content: description <- intro, benefits <- benefit titles (all 4 languages).
Products new to product-content.json get their catalogue metadata from META below (existing entries keep
their name, subtitle, type and PDF file name). Run from /app/frontend:  python scripts/sync-product-content.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "src" / "data" / "product-content.json"
DETAILS = ROOT / "src" / "data" / "product-details"
LANGS = ["en", "hi", "gu", "mr"]

# slug (= catalogue slug) -> card name, category, PDF file stem, subtitle
META = {
    "ecolife-boron": ("EcoLife Boron", "micronutrients", "Ecolife-Boron", "Boron (B) – DOT"),
    "ecolife-comprehensive-nutri-kit": ("EcoLife Comprehensive Nutri Kit", "micronutrients", "Ecolife-Comprehensive-Nutri-Kit", "25 kg Integrated Nutrition Kit"),
    "ecolife-iron": ("EcoLife Iron", "micronutrients", "Ecolife-Iron-Fe-EDTA", "Fe-EDTA"),
    "ecolife-magnesium-sulphate": ("EcoLife Magnesium Sulphate", "micronutrients", "Ecolife-Magnesium-Sulphate", "MgSO₄·7H₂O"),
    "ecolife-sulphur-90-wdg": ("EcoLife Sulphur 90% WDG", "micronutrients", "Ecolife-Sulphur-90-WDG", "Elemental Sulphur 90% WDG"),
    "ecolife-zinc-sulphate-monohydrate": ("EcoLife Zinc Sulphate Monohydrate", "micronutrients", "Ecolife-Zinc-Sulphate-Monohydrate", "ZnSO₄·H₂O"),
    "ecolife-zinc": ("EcoLife Zinc", "micronutrients", "Ecolife-Zinc-Zn-EDTA", "Zn-EDTA"),
    "ecophos-p": ("EcoPHOS-P", "bio-fertilizers", "EcoPhos-PSB", "Phosphorus Solubilizing Bacteria (PSB)"),
    "ecopotash-k": ("EcoPOTASH-K", "bio-fertilizers", "EcoPotash-K", "Potash Mobilizing Bacteria (KMB)"),
    "ecosulf-s": ("EcoSULF-S", "bio-fertilizers", "EcoSulf-S", "Sulphur Solubilizing Bacteria (SSB)"),
    "ecovam": ("EcoVAM", "bio-fertilizers", "EcoVAM", "Vesicular-Arbuscular Mycorrhiza"),
    "ecozen-zn": ("EcoZEN-Zn", "bio-fertilizers", "EcoZen-Zn", "Zinc Solubilizing Bacteria"),
    "green-gold": ("Green Gold", "bio-stimulants", "Green-Gold", "Protein Hydrolysate – Amino Acid 10% (Plant Source)"),
    "ecozyme-crop-plus": ("EcoZyme Crop Plus", "bio-stimulants", "EcoZyme-Crop-Plus", "Ascophyllum nodosum Seaweed Extract 15% Liquid"),
    "ecozyme-dr": ("EcoZyme DR", "bio-stimulants", "EcoZyme-Dr", "Humic Acid 6% Liquid"),
    "ecozyme-gr": ("EcoZyme GR", "bio-stimulants", "EcoZyme-Gr", "Humic Acid 1.5% Granules"),
    "el-01": ("EL-01", "liquid-fertilizers", "EL-01", "Calcium Dihydrogen Phosphate"),
    "el-03": ("EL-03", "liquid-fertilizers", "EL-03", "Boron Ethanolamine"),
    "el-05": ("EL-05", "liquid-fertilizers", "EL-05", "NK 6:0:18 Fortified with Ca, Mg & B"),
    "el-07": ("EL-07", "liquid-fertilizers", "EL-07", "Calcium Nitrate Fortified with Magnesium"),
    "el-09": ("EL-09", "liquid-fertilizers", "EL-09", "NPK 8:8:8 Liquid Fertilizer"),
    "el-11": ("EL-11", "liquid-fertilizers", "EL-11", "NPK 11:11:8 Fortified with Zn & B"),
    "el-13": ("EL-13", "liquid-fertilizers", "EL-13", "Ortho Silicic Acid (OSA) 2.0% WSL"),
    "el-15": ("EL-15", "liquid-fertilizers", "EL-15", "Potassium Thiosulphate (KTS)"),
    "el-17": ("EL-17", "liquid-fertilizers", "EL-17", "Zinc Oxide Suspension Concentrate 39.5% Zn"),
    "hexamix-gujarat-soil-grade-no-5": ("HexaMix Gujarat Soil Grade No. 5", "micronutrients", "HexaMix-Gujarat-Soil-Grade-No-5", "Zn, Fe, Mn, Cu, B – Soil Grade"),
    "sixpack-gujarat-grade-no-3": ("SixPack Gujarat Grade No. 3", "micronutrients", "SixPack-Gujarat-Grade-No-3", "Zinc-focused Foliar Spray – Zn, Fe, Mn, Cu, B"),
    # Drafts (no catalogue card yet): PDFs go to frontend/pdf-drafts/, not public/.
    "hexamix-maharashtra-soil-grade-no-1": ("HexaMix Maharashtra Soil Grade No. 1", "micronutrients", "HexaMix-Maharashtra-Soil-Grade-No-1", "Zn, Fe, Mn, Cu, B, Mo – Soil Grade", True),
    "hexamix-madhya-pradesh-soil-grade": ("HexaMix Madhya Pradesh Soil Grade", "micronutrients", "HexaMix-Madhya-Pradesh-Soil-Grade", "Zn, Fe, Mn, Cu, B – Soil Grade", True),
    "sixpack-madhya-pradesh-grade-no-1": ("SixPack Madhya Pradesh Grade No. 1", "micronutrients", "SixPack-Madhya-Pradesh-Grade-No-1", "Foliar Spray – Zn, Fe, Mn, Cu, B, Mo", True),
    "sixpack-maharashtra-grade-no-2": ("SixPack Maharashtra Grade No. 2", "micronutrients", "SixPack-Maharashtra-Grade-No-2", "Foliar Spray – Zn, Fe, Mn, Cu, B, Mo", True),
    "mgsb-mnsb": ("MgSB + MnSB", "bio-fertilizers", "MgSB-MnSB", "Magnesium & Manganese Solubilizing Bacteria", True),
    "silicon-ferrous-solubilizing-bacteria": ("Silicon & Ferrous Solubilizing Bacteria", "bio-fertilizers", "Silicon-Ferrous-Solubilizing-Bacteria", "SiSB + FSB", True),
}

data = json.loads(CONTENT.read_text(encoding="utf-8"))
det = {lang: json.loads((DETAILS / f"{lang}.json").read_text(encoding="utf-8")) for lang in LANGS}
for slug in det["en"]:
    if slug.startswith("_"):
        continue
    missing = [lang for lang in LANGS if slug not in det[lang]]
    if missing:
        raise SystemExit(f"{slug}: missing translation for {missing}")
    entry = data["products"].get(slug)
    if entry is None:
        name, category, file, subtitle, *draft = META[slug]
        entry = {"name": name, "category": category, "file": file, "subtitle": subtitle,
                 "type": {lang: det[lang][slug]["type"] for lang in LANGS}}
        if draft:
            entry["draft"] = True
        data["products"][slug] = entry
    entry["description"] = {lang: det[lang][slug]["intro"] for lang in LANGS}
    entry["benefits"] = {lang: [b["t"] for b in det[lang][slug]["benefits"]] for lang in LANGS}

CONTENT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("products in product-content.json:", len(data["products"]))
