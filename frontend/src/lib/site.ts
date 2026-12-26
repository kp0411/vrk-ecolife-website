import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Category, Leader, Product, SiteSettings } from "@/lib/types";

// Fallback contact details so the shell renders fully even when the API is unreachable.
export const DEFAULT_SITE: SiteSettings = {
  company_name: "VRK ECOLIFE PVT. LTD.",
  tagline: "Microbes to Miracle – Rooted in Science, Growing a Greener Tomorrow.",
  address: "Near APMC Market, N.H. No. 8, Piplag, Taluka Nadiad, District Kheda, Gujarat, India – 387355",
  phones: ["+91 99789 02889", "+91 92745 36073"],
  whatsapp: "919978902889",
  email: "info@vrkecolife.com",
  website: "www.vrkecolife.com",
  map_query: "APMC Market Piplag, Nadiad, Kheda, Gujarat 387355",
  business_hours: "",
  social: { facebook: "", instagram: "", youtube: "", linkedin: "", x: "" },
  hero_heading: "Growing a Greener Future Through Science & Innovation.",
  hero_subheading:
    "Advanced bio-fertilizers, organic fertilizers, bio-stimulants and micronutrient solutions designed to support healthier soil and sustainable agriculture.",
  banners: [],
  about_intro: "VRK Ecolife Pvt. Ltd. is built on three pillars: Science, Innovation and Administration.",
  about_vision:
    "Ecolife was founded with the vision of bringing science and sustainability together for the benefit of farmers.",
  ga_measurement_id: "",
};

export const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1698150098242-cc61d0df20eb?auto=format&fit=crop&w=2000&q=75";

export function useSite() {
  const q = useQuery({ queryKey: ["site"], queryFn: () => apiGet<SiteSettings>("/site"), staleTime: 60_000 });
  return { ...q, site: q.data && !q.isError ? q.data : DEFAULT_SITE };
}

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: () => apiGet<Category[]>("/categories"), staleTime: 60_000 });
}

export function useProducts(params: { category?: string; q?: string; featured?: boolean } = {}) {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  if (params.featured !== undefined) sp.set("featured", String(params.featured));
  const qs = sp.toString();
  return useQuery({
    queryKey: ["products", params],
    queryFn: () => apiGet<Product[]>(`/products${qs ? `?${qs}` : ""}`),
    staleTime: 30_000,
  });
}

export function useLeaders() {
  return useQuery({ queryKey: ["leaders"], queryFn: () => apiGet<Leader[]>("/leaders"), staleTime: 60_000 });
}

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export function productImage(p: Product, categories: Category[] | undefined): string {
  return p.image_url || categories?.find((c) => c.slug === p.category_slug)?.image_url || HERO_FALLBACK;
}

export function initials(name: string): string {
  return name
    .replace(/^(Mr|Mrs|Ms|Dr)\.?\s+/i, "")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
