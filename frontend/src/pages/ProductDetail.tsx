import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, ArrowRight, Beaker, CheckCircle2, Droplets, FileDown, FlaskConical, MessageCircle, Package, Phone } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import EnquiryDialog from "@/components/site/EnquiryDialog";
import ProductCard from "@/components/site/ProductCard";
import { Reveal, usePageMeta } from "@/components/site/ui";
import { ApiError, apiGet } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { productImage, telHref, useCategories, useProducts, useSite, waHref } from "@/lib/site";
import { categoryLabel, localizeProduct, useProductDetails, type DetailSection } from "@/lib/productContent";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import NotFound from "@/pages/NotFound";

function InfoBlock({ icon: Icon, title, children, testid }: { icon: typeof Package; title: string; children: React.ReactNode; testid: string }) {
  return (
    <div className="rounded-3xl border border-border bg-white p-6" data-testid={testid}>
      <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-brand">
        <Icon className="h-4 w-4" /> {title}
      </h2>
      <div className="mt-4 text-forest">{children}</div>
    </div>
  );
}

function SectionBody({ s, testid }: { s: DetailSection; testid: string }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed">
      {s.table && (
        <div className="overflow-x-auto rounded-2xl border border-border" data-testid={`${testid}-table`}>
          <table className="w-full text-left">
            <thead className="bg-mist text-forest">
              <tr>{s.table[0].map((c) => <th key={c} className="px-4 py-2.5 font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody>
              {s.table.slice(1).map((r) => (
                <tr key={r.join("|")} className="border-t border-border align-top">
                  {r.map((c, i) => <td key={i} className={cn("px-4 py-2.5", i === 0 ? "font-semibold text-forest" : "text-muted-foreground")}>{c}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {s.text?.map((x) => <p key={x} className="text-muted-foreground">{x}</p>)}
      {s.list && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {s.list.map((x) => (
            <li key={x} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" /> {x}</li>
          ))}
        </ul>
      )}
      {s.steps && (
        <ol className="space-y-2">
          {s.steps.map((x, i) => (
            <li key={x} className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-mist text-xs font-bold text-brand">{i + 1}</span> {x}
            </li>
          ))}
        </ol>
      )}
      {s.flow && (
        <div className="flex flex-wrap items-center gap-2">
          {s.flow.map((x, i) => (
            <span key={x} className="inline-flex items-center gap-2">
              {i > 0 && <ArrowRight className="h-4 w-4 text-leaf" />}
              <span className="rounded-xl bg-mist px-3 py-1.5 font-semibold text-forest">{x}</span>
            </span>
          ))}
        </div>
      )}
      {s.note && <p className="text-xs italic text-muted-foreground" data-testid={`${testid}-note`}>{s.note}</p>}
    </div>
  );
}

export default function ProductDetail() {
  const { slug = "" } = useParams();
  const { t, lang } = useI18n();
  const { site } = useSite();
  const [open, setOpen] = useState(false);
  const { data: cats } = useCategories();
  const { data: p, isLoading, error } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => apiGet<Product>(`/products/${slug}`),
    retry: (n, err) => !(err instanceof ApiError && err.status === 404) && n < 2,
  });
  const { data: related } = useProducts({ category: p?.category_slug });
  const cat = cats?.find((c) => c.slug === p?.category_slug);
  usePageMeta(p ? `${p.name} – ${cat?.name ?? "Product"}` : "Product", p?.short_description || cat?.description);

  if (error instanceof ApiError && error.status === 404) return <NotFound />;

  const loc = p ? localizeProduct(p, lang) : null;
  const { details, labels } = useProductDetails(p?.slug, lang);
  const benefits = loc?.benefits ?? [];
  const pending = p && loc && !loc.description && !p.description && benefits.length === 0;

  return (
    <>
      <section className="bg-[linear-gradient(180deg,#F0F7ED_0%,#F7F9F6_100%)] pt-28 pb-16 sm:pt-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Link to="/products" className="inline-flex items-center gap-1.5 font-medium text-brand hover:text-forest" data-testid="product-back-link">
              <ArrowLeft className="h-4 w-4" /> {t("product.back")}
            </Link>
            {cat && (
              <>
                <span>/</span>
                <Link to={`/products?category=${cat.slug}`} className="hover:text-forest" data-testid="product-category-link">{categoryLabel(cat, lang)}</Link>
              </>
            )}
          </nav>
          <div className="mt-8 grid gap-12 lg:grid-cols-2">
            <Reveal>
              <div className="relative overflow-hidden rounded-[2rem] border border-border bg-white shadow-[0_24px_60px_rgba(7,91,53,0.10)]">
                {p ? (
                  <img src={productImage(p, cats)} alt={p.name} className="aspect-square w-full object-cover" data-testid="product-image" />
                ) : (
                  <div className="aspect-square animate-pulse bg-mist" />
                )}
              </div>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col justify-center">
              {isLoading || !p ? (
                <div className="space-y-4">
                  <div className="h-6 w-40 animate-pulse rounded bg-mist" />
                  <div className="h-14 w-3/4 animate-pulse rounded bg-mist" />
                  <div className="h-24 animate-pulse rounded bg-mist" />
                </div>
              ) : (
                <>
                  <span className="w-fit rounded-full bg-mist px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-brand" data-testid="product-category">
                    {cat?.code ? `${cat.code} · ` : ""}{categoryLabel(cat, lang)}
                  </span>
                  <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-forest sm:text-5xl" data-testid="product-name">{p.name}</h1>
                  {loc?.subtitle && <p className="mt-2 text-lg font-semibold text-brand" data-testid="product-subtitle">{loc.subtitle}</p>}
                  {loc?.type && (
                    <p className="mt-3 text-sm text-forest" data-testid="product-type">
                      <span className="font-semibold">{t("product.type")}:</span> {loc.type}
                    </p>
                  )}
                  {loc?.description && <p className="mt-4 text-lg leading-relaxed text-muted-foreground" data-testid="product-short">{loc.description}</p>}
                  {pending && (
                    <p className="mt-5 rounded-2xl border border-sun/30 bg-sun/5 p-4 text-sm leading-relaxed text-forest" data-testid="product-pending-note">
                      {t("product.pending")}
                    </p>
                  )}
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Button onClick={() => setOpen(true)} className="h-12 rounded-full bg-brand px-7 text-base text-white hover:bg-forest" data-testid="product-enquire-btn">
                      {t("product.enquire")}
                    </Button>
                    <a
                      href={waHref(site.whatsapp, `${t("wa.product")} ${p.name}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="product-whatsapp-btn"
                      className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 rounded-full border-[#25D366] px-7 text-base text-[#128C4B] hover:bg-[#25D366] hover:text-white")}
                    >
                      <MessageCircle className="h-4 w-4" /> {t("product.whatsapp")}
                    </a>
                    <a href={telHref(site.phones[0] ?? "")} data-testid="product-call-btn" className={cn(buttonVariants({ size: "lg", variant: "ghost" }), "h-12 rounded-full px-5 text-forest")}>
                      <Phone className="h-4 w-4" /> {site.phones[0]}
                    </a>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    {loc?.pdfUrl ? (
                      <a href={loc.pdfUrl} download={loc.pdfName ?? undefined} data-testid="product-download-pdf" className="inline-flex items-center gap-2 font-semibold text-brand hover:text-forest">
                        <FileDown className="h-4 w-4" /> {t("product.downloadPdf")}
                      </a>
                    ) : (
                      <>
                        <a href={`/api/products/${p.slug}/sheet.pdf?variant=full`} download data-testid="product-download-full" className="inline-flex items-center gap-2 font-semibold text-brand hover:text-forest">
                          <FileDown className="h-4 w-4" /> {t("product.download")}
                        </a>
                        <a href={`/api/products/${p.slug}/sheet.pdf?variant=short`} download data-testid="product-download-short" className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-forest">
                          {t("product.downloadShort")}
                        </a>
                      </>
                    )}
                  </div>
                </>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {p && (
        <section className="py-16" data-testid="product-details">
          <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-3">
            <div className="min-w-0 space-y-6 lg:col-span-2">
              <InfoBlock icon={Beaker} title={t("product.description")} testid="product-description">
                {details ? (
                  <div className="space-y-3 leading-relaxed text-muted-foreground">
                    {details.overview.map((x) => <p key={x}>{x}</p>)}
                  </div>
                ) : (
                  <p className="leading-relaxed whitespace-pre-line text-muted-foreground">{loc?.description || p.description || t("product.pending")}</p>
                )}
                {p.composition && (
                  <p className="mt-4 text-sm"><span className="font-semibold">{t("product.composition")}:</span> {p.composition}</p>
                )}
              </InfoBlock>
              <InfoBlock icon={CheckCircle2} title={t("product.benefits")} testid="product-benefits">
                {details ? (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {details.benefits.map((b) => (
                      <li key={b.t} className="flex gap-2.5 text-sm leading-relaxed">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                        <span>{b.d ? <><span className="font-semibold">{b.t}:</span> {b.d}</> : b.t}</span>
                      </li>
                    ))}
                  </ul>
                ) : benefits.length ? (
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {benefits.map((b) => (
                      <li key={b} className="flex gap-2.5 text-sm leading-relaxed">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-leaf" /> {b}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">{t("product.onRequest")}</p>
                )}
              </InfoBlock>
              {details?.sections.filter((s) => s.web).map((s, i) => (
                <InfoBlock key={s.h} icon={s.warn ? AlertTriangle : FlaskConical} title={s.h} testid={`product-section-${i}`}>
                  <SectionBody s={s} testid={`product-section-${i}`} />
                </InfoBlock>
              ))}
            </div>
            <div className="space-y-6">
              <InfoBlock icon={Package} title={t("product.packs")} testid="product-packs">
                {p.pack_sizes.length ? (
                  <div className="flex flex-wrap gap-2">
                    {p.pack_sizes.map((s) => (
                      <span key={s} className="rounded-xl bg-mist px-3 py-1.5 text-sm font-semibold">{s}</span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{details && labels ? labels.packsNote : t("product.onRequest")}</p>
                )}
              </InfoBlock>
              <InfoBlock icon={Droplets} title={t("product.dosage")} testid="product-dosage">
                <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{p.dosage || details?.dosageNote || (details && labels ? labels.dosageNote : t("product.onRequest"))}</p>
              </InfoBlock>
              {cat && (
                <div className="rounded-3xl bg-forest p-6 text-white">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-leaf">{t("product.category")}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#C2E2D0]">{cat.description}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {related && p && related.filter((r) => r.id !== p.id).length > 0 && (
        <section className="pb-24" data-testid="product-related">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <h2 className="text-2xl font-bold tracking-tight text-forest">{t("product.related")}</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.filter((r) => r.id !== p.id).slice(0, 3).map((r) => (
                <ProductCard key={r.id} product={r} categories={cats} />
              ))}
            </div>
          </div>
        </section>
      )}
      {p && <EnquiryDialog open={open} onOpenChange={setOpen} product={p.name} />}
    </>
  );
}
