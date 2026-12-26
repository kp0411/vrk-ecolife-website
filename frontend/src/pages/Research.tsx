import { Link } from "react-router-dom";
import { ArrowRight, Dna, FlaskConical, Leaf, ShieldCheck, Tractor } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHero, Reveal, SectionHeading, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/pages/Home";

const AREAS = [
  { k: "research", Icon: Tractor },
  { k: "microbial", Icon: Dna },
  { k: "development", Icon: FlaskConical },
  { k: "quality", Icon: ShieldCheck },
  { k: "sustain", Icon: Leaf },
];

export default function Research() {
  const { t } = useI18n();
  usePageMeta("Research & Innovation", "The science-driven approach behind VRK Ecolife: agricultural research, microbial technology, product development and quality-focused production.");
  return (
    <>
      <PageHero overline={t("research.overline")} title={t("research.title")} sub={t("research.sub")} image={IMAGES.lab} testid="research" />
      <section className="py-24" data-testid="research-areas">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="sticky top-28">
              <Reveal>
                <div className="relative">
                  <img src={IMAGES.tubes} alt="Laboratory culture vessels" loading="lazy" className="aspect-[4/5] w-full rounded-[2rem] object-cover" />
                  <div className="absolute -right-4 -bottom-6 max-w-[16rem] rounded-3xl border border-border bg-white/90 p-5 shadow-[0_16px_40px_rgba(7,91,53,0.14)] backdrop-blur-xl sm:-right-8">
                    <ShieldCheck className="h-7 w-7 text-brand" />
                    <p className="mt-3 font-heading font-bold text-forest">ISO 9001:2015</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t("hl.iso.d")}</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
          <div className="lg:col-span-7">
            <ol className="relative space-y-5 border-l border-dashed border-brand/30 pl-8">
              {AREAS.map(({ k, Icon }, i) => (
                <Reveal key={k} delay={i * 0.06}>
                  <li className="relative rounded-3xl border border-border bg-white p-7 shadow-[0_4px_20px_rgba(7,91,53,0.06)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(7,91,53,0.12)]" data-testid={`research-area-${k}`}>
                    <span className="absolute top-8 -left-[2.85rem] grid h-7 w-7 place-items-center rounded-full bg-brand font-heading text-xs font-bold text-white ring-4 ring-sand">
                      {i + 1}
                    </span>
                    <div className="flex items-start gap-5">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mist text-brand">
                        <Icon className="h-6 w-6" />
                      </span>
                      <div>
                        <h2 className="text-xl font-bold tracking-tight text-forest">{t(`rs.${k}`)}</h2>
                        <p className="mt-2 leading-relaxed text-muted-foreground">{t(`rs.${k}.d`)}</p>
                      </div>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <section className="relative overflow-hidden bg-forest py-24">
        <img src={IMAGES.lab} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" loading="lazy" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading overline={t("home.pillars.overline")} title={t("hero.heading")} light />
          <Link to="/products" data-testid="research-products-btn" className={cn(buttonVariants({ size: "lg" }), "mt-10 h-12 rounded-full bg-leaf px-7 text-forest-deep hover:bg-white")}>
            {t("hero.explore")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
