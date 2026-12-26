import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Award, FlaskConical, Leaf, Microscope, ShieldCheck, Sprout } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import ProductCard from "@/components/site/ProductCard";
import { FloatingLeaves, Overline, Reveal, SectionHeading, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { categoryLabel } from "@/lib/productContent";
import { HERO_FALLBACK, productImage, useCategories, useProducts, useSite } from "@/lib/site";
import { cn } from "@/lib/utils";

export const IMAGES = {
  lab: "https://images.unsplash.com/photo-1580982327559-c1202864eb05?auto=format&fit=crop&w=1400&q=70",
  tubes: "https://images.unsplash.com/photo-1609138429624-82b48e5f4cb0?auto=format&fit=crop&w=1400&q=70",
  roots: "https://images.unsplash.com/photo-1621256257758-276a90549f80?auto=format&fit=crop&w=1400&q=70",
  sprout: "https://images.unsplash.com/photo-1557234195-bd9f290f0e4d?auto=format&fit=crop&w=1400&q=70",
  farmer: "https://images.unsplash.com/photo-1683506684881-efbb5203eacf?auto=format&fit=crop&w=1400&q=70",
};

function Hero() {
  const { t, lang } = useI18n();
  const { site } = useSite();
  const { data: featured } = useProducts({ featured: true });
  const { data: cats } = useCategories();
  const reduce = useReducedMotion();
  const slides = site.banners.length ? site.banners : [{ id: "default", image_url: HERO_FALLBACK, title: "", subtitle: "" }];
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const h = setInterval(() => setIdx((i) => (i + 1) % slides.length), 7000);
    return () => clearInterval(h);
  }, [slides.length]);
  const heading = lang === "en" ? site.hero_heading || t("hero.heading") : t("hero.heading");
  const sub = lang === "en" ? site.hero_subheading || t("hero.sub") : t("hero.sub");
  const floating = (featured ?? []).slice(0, 3);

  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-forest" data-testid="home-hero">
      <AnimatePresence mode="sync">
        <motion.img
          key={slides[idx % slides.length].id}
          src={slides[idx % slides.length].image_url}
          alt="Green agricultural fields"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          initial={reduce ? false : { opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          fetchPriority="high"
        />
      </AnimatePresence>
      {/* <div className="absolute inset-0 -z-10 bg-[linear-gradient(115deg,rgba(5,58,34,0.94)_0%,rgba(7,91,53,0.82)_45%,rgba(11,43,27,0.35)_100%)]" /> */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.30)_45%,transparent_100%)]" />
      <FloatingLeaves />
      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pt-32 pb-24 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur"
            data-testid="hero-iso-badge"
          >
            <Award className="h-4 w-4 text-leaf" /> {t("hero.badge")}
          </motion.div>
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            // className="mt-6 text-4xl leading-[1.05] font-extrabold tracking-tight text-balance text-white sm:text-6xl lg:text-7xl"
            className={cn(
  "mt-6 text-4xl font-extrabold text-balance text-white sm:text-6xl lg:text-7xl",
  lang === "en"
    ? "leading-[1.05] tracking-tight"
    : "leading-[1.4] tracking-normal"
)}
            data-testid="hero-heading"
          >
            {heading}
          </motion.h1>
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#D6EBE0] sm:text-lg"
            data-testid="hero-subheading"
          >
            {sub}
          </motion.p>
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              to="/products"
              data-testid="hero-explore-products-btn"
              className={cn(buttonVariants({ size: "lg" }), "h-13 rounded-full bg-leaf px-7 text-base font-semibold text-forest-deep hover:bg-white")}
            >
              {t("hero.explore")} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/become-a-dealer"
              data-testid="hero-become-dealer-btn"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-13 rounded-full border-white/40 bg-white/5 px-7 text-base font-semibold text-white backdrop-blur hover:bg-white hover:text-forest",
              )}
            >
              {t("hero.dealer")}
            </Link>
          </motion.div>
          <p className="mt-10 text-sm font-medium tracking-wide text-leaf/90" data-testid="hero-tagline">
            {site.tagline}
          </p>
        </div>
        <div className="relative hidden h-[520px] lg:col-span-5 lg:block" aria-hidden={floating.length === 0}>
          {floating.map((p, i) => (
            <motion.div
              key={p.id}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 + i * 0.15 }}
              className={cn(
                "absolute w-60",
                i === 0 && "top-0 right-0",
                i === 1 && "top-44 left-0",
                i === 2 && "right-4 bottom-0",
              )}
            >
              <Link
                to={`/products/${p.slug}`}
                data-testid={`hero-floating-card-${i}`}
                className="block animate-float-slow rounded-3xl border border-white/25 bg-white/15 p-3 shadow-[0_24px_60px_rgba(0,0,0,0.25)] backdrop-blur-xl transition-colors hover:bg-white/25"
                style={{ animationDelay: `${i * 1.2}s` }}
              >
                <img src={productImage(p, cats)} alt={p.name} className="aspect-[4/3] w-full rounded-2xl object-cover" />
                <div className="flex items-center justify-between px-1 pt-3 pb-1">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-leaf">
                      {cats?.find((c) => c.slug === p.category_slug)?.name}
                    </p>
                    <p className="mt-0.5 font-heading text-base font-bold text-white">{p.name}</p>
                  </div>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-forest">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
      {slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Show banner ${i + 1}`}
              data-testid={`hero-slide-dot-${i}`}
              onClick={() => setIdx(i)}
              className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", i === idx ? "w-8 bg-leaf" : "w-3 bg-white/50")}
            />
          ))}
        </div>
      )}
    </section>
  );
}

const HIGHLIGHTS = [
  { key: "iso", Icon: ShieldCheck },
  { key: "science", Icon: Microscope },
  { key: "research", Icon: FlaskConical },
  { key: "sustain", Icon: Sprout },
];

export default function Home() {
  const { t, lang } = useI18n();
  usePageMeta(
    "VRK Ecolife Pvt. Ltd. | Microbes to Miracle – Bio-fertilizers & Crop Nutrition, Gujarat",
    "ISO 9001:2015 certified agricultural biotechnology company from Nadiad, Gujarat offering bio-fertilizers, organic fertilizers, bio-stimulants, micronutrients and liquid fertilizers.",
  );
  const { data: cats } = useCategories();
  const { data: featured, isError } = useProducts({ featured: true });

  return (
    <>
      <Hero />

      {/* Highlights */}
      <section className="relative -mt-16 pb-24" data-testid="home-highlights">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-4 rounded-[2rem] border border-border bg-white p-4 shadow-[0_24px_60px_rgba(7,91,53,0.10)] sm:grid-cols-2 lg:grid-cols-4 lg:p-6">
            {HIGHLIGHTS.map(({ key, Icon }, i) => (
              <Reveal key={key} delay={i * 0.08}>
                <div className="h-full rounded-3xl p-6 transition-colors duration-300 hover:bg-mist" data-testid={`highlight-${key}`}>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[linear-gradient(135deg,#075B35,#168B45)] text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-forest">{t(`hl.${key}`)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(`hl.${key}.d`)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Product families */}
      <section className="pb-24" data-testid="home-categories">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading overline={t("home.range.overline")} title={t("home.range.title")} sub={t("home.range.sub")} />
            <Link to="/products" data-testid="home-view-all-btn" className="inline-flex items-center gap-2 font-semibold text-brand hover:text-forest">
              {t("home.viewAll")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {(cats ?? []).map((c, i) => (
              <Reveal key={c.slug} delay={(i % 3) * 0.08} className={cn(i === 0 && "lg:row-span-2")}>
                <Link
                  to={`/products?category=${c.slug}`}
                  data-testid={`home-category-${c.slug}`}
                  className={cn(
                    "group relative flex h-full min-h-64 flex-col justify-end overflow-hidden rounded-3xl p-6 text-white",
                    i === 0 && "lg:min-h-[34rem]",
                  )}
                >
                  <img src={c.image_url} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,58,34,0)_20%,rgba(5,58,34,0.92)_100%)]" />
                  <span className="absolute top-5 left-5 grid h-9 w-9 place-items-center rounded-full bg-white/90 font-heading text-sm font-extrabold text-forest">
                    {c.code}
                  </span>
                  <h3 className="text-2xl font-bold tracking-tight">{categoryLabel(c, lang)}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#D6EBE0]">{c.description}</p>
                  <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-leaf">
                    {c.product_count} {t("home.products")} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </p>
                </Link>
              </Reveal>
            ))}
            {!cats &&
              Array.from({ length: 6 }).map((_, i) => <div key={i} className="min-h-64 animate-pulse rounded-3xl bg-mist" />)}
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section className="relative overflow-hidden bg-forest py-24" data-testid="home-pillars">
        <div className="grain absolute inset-0 opacity-50" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading overline={t("home.pillars.overline")} title={t("home.pillars.title")} light />
            <Reveal delay={0.1}>
              <img src={IMAGES.farmer} alt="Farmer inspecting a healthy crop" loading="lazy" className="mt-10 aspect-[4/3] w-full rounded-3xl object-cover" />
            </Reveal>
          </div>
          <div className="flex flex-col gap-4 lg:col-span-7 lg:pt-24">
            {[
              { k: "science", Icon: Microscope },
              { k: "innovation", Icon: FlaskConical },
              { k: "admin", Icon: ShieldCheck },
            ].map(({ k, Icon }, i) => (
              <Reveal key={k} delay={i * 0.1}>
                <div className="flex gap-6 rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur transition-colors duration-300 hover:bg-white/10" data-testid={`pillar-${k}`}>
                  <span className="font-heading text-5xl font-extrabold text-leaf/40">0{i + 1}</span>
                  <div>
                    <h3 className="flex items-center gap-2 text-2xl font-bold text-white">
                      <Icon className="h-5 w-5 text-leaf" /> {t(`pillar.${k}`)}
                    </h3>
                    <p className="mt-2 leading-relaxed text-[#C2E2D0]">{t(`pillar.${k}.d`)}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="py-24" data-testid="home-featured">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex items-end justify-between gap-6">
            <div>
              <Overline>{t("products.overline")}</Overline>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-forest sm:text-4xl">{t("home.featured.title")}</h2>
            </div>
            <Link to="/products" className="hidden items-center gap-2 font-semibold text-brand hover:text-forest sm:inline-flex" data-testid="home-featured-view-all">
              {t("home.viewAll")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(featured ?? []).slice(0, 6).map((p) => (
              <ProductCard key={p.id} product={p} categories={cats} />
            ))}
            {!featured && !isError && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-96 animate-pulse rounded-3xl bg-mist" />)}
          </div>
        </div>
      </section>

      {/* Dealer CTA */}
      <section className="pb-24" data-testid="home-dealer-cta">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(120deg,#075B35_0%,#168B45_60%,#8CC63E_120%)] px-8 py-14 sm:px-14">
              <Leaf className="absolute -right-10 -bottom-10 h-64 w-64 rotate-12 text-white/10" aria-hidden />
              <div className="relative max-w-2xl">
                <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{t("home.cta.title")}</h2>
                <p className="mt-4 text-lg leading-relaxed text-[#E4F3E9]">{t("home.cta.sub")}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link to="/become-a-dealer" data-testid="cta-become-dealer-btn" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-sun px-7 text-white hover:bg-[#de7a1a]")}>
                    {t("hero.dealer")} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link to="/contact" data-testid="cta-contact-btn" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-12 rounded-full border-white/50 bg-transparent px-7 text-white hover:bg-white hover:text-forest")}>
                    {t("nav.getInTouch")}
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
