import { Link } from "react-router-dom";
import { ArrowRight, Atom, Droplets, Leaf, Microscope, Sprout, Sun, Waves } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHero, Reveal, SectionHeading, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/pages/Home";

const SOLUTIONS = [
  { k: "soil", Icon: Waves, cat: "organic-fertilizers", img: IMAGES.roots, span: "lg:col-span-7" },
  { k: "nutrient", Icon: Atom, cat: "bio-fertilizers", img: null, span: "lg:col-span-5" },
  { k: "root", Icon: Sprout, cat: "bio-fertilizers", img: null, span: "lg:col-span-4" },
  { k: "growth", Icon: Sun, cat: "bio-stimulants", img: IMAGES.sprout, span: "lg:col-span-8" },
  { k: "micro", Icon: Microscope, cat: "micronutrients", img: null, span: "lg:col-span-4" },
  { k: "sustain", Icon: Leaf, cat: "organic-fertilizers", img: null, span: "lg:col-span-4" },
  { k: "nutrition", Icon: Droplets, cat: "liquid-fertilizers", img: null, span: "lg:col-span-4" },
];

export default function Solutions() {
  const { t } = useI18n();
  usePageMeta("Agricultural Solutions", "How the VRK Ecolife portfolio supports soil health, nutrient availability, root development, plant growth, micronutrient management and crop nutrition.");
  return (
    <>
      <PageHero overline={t("solutions.overline")} title={t("solutions.title")} sub={t("solutions.sub")} image={IMAGES.roots} testid="solutions" />
      <section className="py-24" data-testid="solutions-grid">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid gap-5 lg:grid-cols-12">
            {SOLUTIONS.map(({ k, Icon, cat, img, span }, i) => (
              <Reveal key={k} delay={(i % 3) * 0.08} className={cn(span)}>
                <Link
                  to={`/products?category=${cat}`}
                  data-testid={`solution-card-${k}`}
                  className={cn(
                    "group relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl p-7 transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(7,91,53,0.16)]",
                    img ? "text-white" : i % 2 ? "bg-forest text-white" : "border border-border bg-white text-forest",
                  )}
                >
                  {img && (
                    <>
                      <img src={img} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(5,58,34,0.1)_0%,rgba(5,58,34,0.9)_100%)]" />
                    </>
                  )}
                  <span className={cn("absolute top-7 left-7 grid h-12 w-12 place-items-center rounded-2xl", img || i % 2 ? "bg-white/15 text-leaf backdrop-blur" : "bg-mist text-brand")}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className={cn("absolute top-8 right-7 font-heading text-sm font-bold", img || i % 2 ? "text-white/50" : "text-brand/40")}>0{i + 1}</span>
                  <h2 className="text-2xl font-bold tracking-tight">{t(`sol.${k}`)}</h2>
                  <p className={cn("mt-2 max-w-md leading-relaxed", img || i % 2 ? "text-[#D6EBE0]" : "text-muted-foreground")}>{t(`sol.${k}.d`)}</p>
                  <span className={cn("mt-5 inline-flex items-center gap-2 text-sm font-semibold", img || i % 2 ? "text-leaf" : "text-brand")}>
                    {t("nav.products")} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted-foreground" data-testid="solutions-disclaimer">* {t("sol.disclaimer")}</p>
        </div>
      </section>
      <section className="bg-mist py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 sm:px-8 md:flex-row md:items-center">
          <SectionHeading overline={t("contact.overline")} title={t("contact.sub")} />
          <Link to="/contact" data-testid="solutions-contact-btn" className={cn(buttonVariants({ size: "lg" }), "h-12 shrink-0 rounded-full bg-brand px-7 text-white hover:bg-forest")}>
            {t("nav.getInTouch")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
