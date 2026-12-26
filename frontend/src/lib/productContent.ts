// Static, backend-independent multilingual content + PDF links for products in src/data/product-content.json.
// Detailed product pages (overview, technical tables, mode of action…) live in src/data/product-details/<lang>.json,
// loaded lazily per language. PDFs live in public/pdfs/ and are regenerated with `yarn pdfs`.
import { useQuery } from "@tanstack/react-query";
import content from "@/data/product-content.json";
import type { Lang } from "@/lib/i18n";
import type { Category, Product } from "@/lib/types";

type L10n = Record<Lang, string>;
interface StaticProduct {
  file: string;
  subtitle: string;
  type: L10n;
  description: L10n;
  benefits: Record<Lang, string[]>;
  /** Unpublished: PDFs live in frontend/pdf-drafts (not served) until the card is confirmed. */
  draft?: boolean;
}

const PRODUCTS = content.products as Record<string, StaticProduct>;
const CATEGORIES = content.categories as Record<string, L10n>;
const LANG_FILE = content.languages as Record<Lang, { file: string }>;

export interface LocalizedProduct {
  subtitle: string;
  type: string;
  description: string;
  benefits: string[];
  pdfUrl: string | null;
  pdfName: string | null;
}

/** Localized view of a product: static content when available, else the admin-managed (English) fields. */
export function localizeProduct(p: Product, lang: Lang): LocalizedProduct {
  const s = PRODUCTS[p.slug];
  if (!s) {
    return { subtitle: "", type: "", description: p.short_description || p.description, benefits: p.benefits, pdfUrl: null, pdfName: null };
  }
  const name = `${s.file}-${LANG_FILE[lang].file}.pdf`;
  const pdfUrl = s.draft ? null : `/pdfs/${name}`;
  return {
    subtitle: s.subtitle,
    type: s.type[lang],
    description: s.description[lang],
    benefits: s.benefits[lang],
    pdfUrl,
    pdfName: pdfUrl ? name : null,
  };
}

export function categoryLabel(cat: Pick<Category, "slug" | "name"> | undefined, lang: Lang): string {
  if (!cat) return "";
  return CATEGORIES[cat.slug]?.[lang] ?? cat.name;
}

/* ---------- Detailed product information (product details page) ---------- */

export interface DetailSection {
  h: string;
  web?: boolean;
  warn?: boolean;
  table?: string[][];
  list?: string[];
  steps?: string[];
  text?: string[];
  flow?: string[];
  note?: string;
}
export interface ProductDetails {
  type: string;
  intro: string;
  overview: string[];
  benefits: { t: string; d?: string }[];
  sections: DetailSection[];
  /** Product-specific dosage notice (web / PDF); falls back to _labels.dosageNote. */
  dosageNote?: string;
  dosageNotePdf?: string;
}
export interface DetailLabels {
  overview: string;
  benefits: string;
  dosage: string;
  dosageNote: string;
  packs: string;
  packsNote: string;
  reference: string;
}
type DetailsFile = { _labels: DetailLabels } & Record<string, ProductDetails>;

const DETAIL_LOADERS = import.meta.glob<{ default: unknown }>("../data/product-details/*.json");

/** Detailed content for one product in the selected language (null when the product has none). */
export function useProductDetails(slug: string | undefined, lang: Lang) {
  const { data } = useQuery({
    queryKey: ["product-details", lang],
    queryFn: async () => (await DETAIL_LOADERS[`../data/product-details/${lang}.json`]()).default as DetailsFile,
    staleTime: Infinity,
  });
  const details = slug && data && !slug.startsWith("_") ? (data[slug] as ProductDetails | undefined) ?? null : null;
  return { details, labels: data?._labels ?? null };
}
