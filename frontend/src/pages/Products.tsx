import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PackageSearch, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import ProductCard from "@/components/site/ProductCard";
import { PageHero, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { useCategories, useProducts } from "@/lib/site";
import { categoryLabel } from "@/lib/productContent";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/pages/Home";

export default function Products() {
  const { t, lang } = useI18n();
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [debounced, setDebounced] = useState(query);
  useEffect(() => {
    const h = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(h);
  }, [query]);
  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debounced) next.set("q", debounced);
    else next.delete("q");
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [debounced, params, setParams]);

  const { data: cats } = useCategories();
  const { data: products, isLoading, isError } = useProducts({ category: category || undefined, q: debounced || undefined });
  const activeCat = cats?.find((c) => c.slug === category);
  usePageMeta(
    activeCat ? `${activeCat.name} – Products` : "Products",
    activeCat?.description || "Explore VRK Ecolife bio-fertilizers, organic fertilizers, bio-stimulants, micronutrients and liquid fertilizers.",
  );

  const selectCategory = (slug: string) => {
    const next = new URLSearchParams(params);
    if (slug) next.set("category", slug);
    else next.delete("category");
    setParams(next);
  };

  return (
    <>
      <PageHero overline={t("products.overline")} title={t("products.title")} sub={t("products.sub")} image={IMAGES.sprout} testid="products" />
      <section className="sticky top-20 z-30 border-b border-border bg-sand/90 backdrop-blur-xl" data-testid="products-filters">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-4 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0 lg:pb-0" role="tablist" aria-label="Product categories">
            {[{ slug: "", name: t("products.all"), code: "" }, ...(cats ?? [])].map((c) => (
              <button
                key={c.slug || "all"}
                type="button"
                role="tab"
                aria-selected={category === c.slug}
                onClick={() => selectCategory(c.slug)}
                data-testid={`category-filter-${c.slug || "all"}`}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200",
                  category === c.slug ? "border-brand bg-brand text-white" : "border-border bg-white text-forest hover:border-brand/40",
                )}
              >
                {categoryLabel(c, lang) || c.name}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("products.search")}
              aria-label={t("products.search")}
              className="h-11 rounded-full bg-white pr-10 pl-10"
              data-testid="products-search-input"
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => setQuery("")} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-forest" data-testid="products-search-clear">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="py-14" data-testid="products-grid-section">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {activeCat && (
            <div className="mb-10 max-w-3xl">
              <h2 className="text-2xl font-bold text-forest" data-testid="products-active-category">{categoryLabel(activeCat, lang)}</h2>
              <p className="mt-2 text-muted-foreground">{activeCat.description}</p>
            </div>
          )}
          <p className="mb-6 text-sm font-medium text-muted-foreground" data-testid="products-count">
            {products ? `${products.length} ${t("products.count")}` : "\u00a0"}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="products-grid">
            {(products ?? []).map((p) => (
              <ProductCard key={p.id} product={p} categories={cats} />
            ))}
            {isLoading && Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-[26rem] animate-pulse rounded-3xl bg-mist" />)}
          </div>
          {(isError || (products && products.length === 0)) && (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-white px-6 py-20 text-center" data-testid="products-empty">
              <PackageSearch className="h-12 w-12 text-brand" />
              <p className="mt-4 text-lg font-semibold text-forest">{t("products.none")}</p>
              <p className="mt-1 text-sm text-muted-foreground">{t("products.noneHint")}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
