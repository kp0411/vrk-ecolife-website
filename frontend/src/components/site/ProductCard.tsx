import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FileDown, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import EnquiryDialog from "@/components/site/EnquiryDialog";
import { useI18n } from "@/lib/i18n";
import { categoryLabel, localizeProduct } from "@/lib/productContent";
import { productImage, useSite, waHref } from "@/lib/site";
import type { Category, Product } from "@/lib/types";

export default function ProductCard({ product, categories }: { product: Product; categories?: Category[] }) {
  const { t, lang } = useI18n();
  const { site } = useSite();
  const [open, setOpen] = useState(false);
  const cat = categories?.find((c) => c.slug === product.category_slug);
  const loc = localizeProduct(product, lang);
  const summary = loc.description;
  const tid = `product-card-${product.slug}`;

  return (
    <article
      data-testid={tid}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-[0_4px_20px_rgba(7,91,53,0.06)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(7,91,53,0.14)]"
    >
      <Link to={`/products/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-mist" data-testid={`${tid}-image-link`}>
        <img
          src={productImage(product, categories)}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-forest backdrop-blur">
          {categoryLabel(cat, lang) || product.category_slug}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <Link to={`/products/${product.slug}`} className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-bold tracking-tight text-forest" data-testid={`${tid}-name`}>
            {product.name}
          </h3>
          <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-brand transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        {loc.subtitle && (
          <p className="mt-1 text-sm font-medium text-brand" data-testid={`${tid}-subtitle`}>{loc.subtitle}</p>
        )}
        {loc.type && (
          <span className="mt-2 w-fit rounded-md bg-mist px-2 py-0.5 text-[11px] font-semibold text-forest" data-testid={`${tid}-type`}>{loc.type}</span>
        )}
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground" data-testid={`${tid}-description`}>
          {summary || cat?.description || t("product.onRequest")}
        </p>
        {product.pack_sizes.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5" data-testid={`${tid}-packs`}>
            {product.pack_sizes.slice(0, 4).map((s) => (
              <span key={s} className="rounded-md bg-mist px-2 py-0.5 text-xs font-medium text-forest">
                {s}
              </span>
            ))}
          </div>
        )}
        <div className="mt-auto flex gap-2 pt-6">
          {loc.pdfUrl && (
            <a
              href={loc.pdfUrl}
              download={loc.pdfName ?? undefined}
              aria-label={`${t("product.downloadPdf")} – ${product.name}`}
              title={t("product.downloadPdf")}
              data-testid={`${tid}-pdf-btn`}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-mist text-forest transition-colors hover:bg-forest hover:text-white"
            >
              <FileDown className="h-4 w-4" />
            </a>
          )}
          <Button
            className="h-10 flex-1 rounded-full bg-brand text-white hover:bg-forest"
            onClick={() => setOpen(true)}
            data-testid={`${tid}-enquire-btn`}
          >
            {t("product.enquire")}
          </Button>
          <a
            href={waHref(site.whatsapp, `${t("wa.product")} ${product.name}`)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t("product.whatsapp")} – ${product.name}`}
            data-testid={`${tid}-whatsapp-btn`}
            className="grid h-10 w-10 place-items-center rounded-full bg-[#25D366]/10 text-[#128C4B] transition-colors hover:bg-[#25D366] hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
          </a>
        </div>
      </div>
      <EnquiryDialog open={open} onOpenChange={setOpen} product={product.name} />
    </article>
  );
}
