"""Translate src/data/product-details/en.json into hi/gu/mr (same JSON shape) with the Emergent LLM key.

Build-time helper only (the website never calls a model). Re-runnable: products already translated are kept
unless --force is passed. Run from /app/frontend:  python scripts/translate-product-details.py [slug ...] [--force]
"""
import asyncio
import json
import os
import sys
import uuid
from pathlib import Path

from emergentintegrations.llm.chat import LlmChat, UserMessage

DIR = Path(__file__).resolve().parent.parent / "src" / "data" / "product-details"
LANGS = {
    "hi": "Hindi (Devanagari script, standard Indian agricultural Hindi as used by Krishi Vigyan Kendras)",
    "gu": "Gujarati (Gujarati script, natural agricultural Gujarati used by Gujarat farmers)",
    "mr": "Marathi (Devanagari script, natural agricultural Marathi; prefer farmer terms such as नत्र for nitrogen, स्फुरद for phosphorus, पालाश for potash where natural)",
}
SYSTEM = """You are a professional agricultural-science translator for VRK Ecolife, an Indian biofertilizer company.
Translate every English string VALUE in the JSON you receive into {lang}. Rules:
- Return ONLY the JSON, same keys, same nesting, same array lengths, same order. Never translate keys. Keep booleans as they are.
- Do NOT translate brand/product names: VRK Ecolife, Ecolife, EcoFix N3, EcoPhos, EcoPotash-K, EcoSulf-S, EcoVAM, Eco LFOM, Eco PROM, EcoBion, EcoFix N, EcoFix N1, EcoFix N2, EcoZen Zn, Bhoomi Dhan, Green Gold, EcoZyme Crop+, EcoZyme Dr, EcoZyme Gr, Ecofield, Gujarat Grade No. 4, EL.01, EL.03, EL.05, EL.07, EL.09, EL.11, EL.13, EL.15, EL.17, HexaMix, SixPack, EcoSulf-S.
- Keep scientific names in Latin script exactly (Azospirillum, Bacillus, Pseudomonas, Rhizobium, Frateuria aurantia, Paenibacillus, Thiobacillus, Acidithiobacillus, Azotobacter, Acetobacter, Acetobacter diazotrophicus, Ascophyllum nodosum, Enterobacter, Burkholderia).
- Keep chemical formulas, symbols and abbreviations exactly: (NH₄)₆Mo₇O₂₄, MgSO₄, MgSO₄·7H₂O, ZnSO₄·H₂O, SO₄²⁻, K⁺, P₂O₅, Mo, B, Fe, Zn, Mg, S, K, P, EDTA, Fe-EDTA, Zn-EDTA, DOT, WDG, PSB, KMB, SSB, VAM, LFOM, PROM, CFU, pH, FOM, IAA, SC, WSL, KTS, NPK, NK 6:0:18, ZnO, K₂O, Ca(H₂PO₄)₂, H₄SiO₄, K₂S₂O₃, Zn, Fe, Mn, Cu, Ca, Mo, Si, MgSB, MnSB, SiSB, FSB, Mg²⁺, Mn²⁺, Fe³⁺, Fe²⁺.
- Keep every number, percentage, range and unit exactly (52%, 9–10%, 62.1%, 25 kg, 4.0–9.0).
- Use clear, professional wording that farmers, dealers and agronomists understand. Do not add, drop or soften any claim or caution."""


def shape(x):
    if isinstance(x, dict):
        return {k: shape(v) for k, v in x.items()}
    if isinstance(x, list):
        return [shape(v) for v in x]
    return type(x).__name__


def strip_fence(t: str) -> str:
    t = t.strip()
    if t.startswith("```"):
        t = t.split("\n", 1)[1].rsplit("```", 1)[0]
    return t.strip()


async def translate(obj, lang: str):
    chat = LlmChat(
        api_key=os.environ["EMERGENT_LLM_KEY"],
        session_id=f"vrk-tr-{uuid.uuid4()}",
        system_message=SYSTEM.format(lang=LANGS[lang]),
    ).with_model("openai", "gpt-5.4")
    for attempt in range(3):
        raw = await chat.send_message(UserMessage(text=json.dumps(obj, ensure_ascii=False, indent=1)))
        try:
            out = json.loads(strip_fence(raw))
            if shape(out) == shape(obj):
                return out
            print(f"  shape mismatch ({lang}), retry {attempt + 1}", flush=True)
        except json.JSONDecodeError:
            print(f"  bad JSON ({lang}), retry {attempt + 1}", flush=True)
    raise RuntimeError(f"translation failed for {lang}")


async def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    en = json.loads((DIR / "en.json").read_text(encoding="utf-8"))
    only_lang = [a.split("=", 1)[1] for a in sys.argv[1:] if a.startswith("--lang=")]
    for lang in only_lang or LANGS:
        path = DIR / f"{lang}.json"
        out = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
        for key, obj in en.items():
            if args and key not in args:
                continue
            if key in out and not force and shape(out[key]) == shape(obj):
                continue
            print(f"{lang} {key}", flush=True)
            out[key] = await translate(obj, lang)
            ordered = {k: out[k] for k in en if k in out}
            path.write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("done", flush=True)


asyncio.run(main())
