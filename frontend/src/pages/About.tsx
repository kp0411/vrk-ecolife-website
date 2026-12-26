import { Link } from "react-router-dom";
import { ArrowRight, FlaskConical, Microscope, ShieldCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHero, Reveal, SectionHeading, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { initials, useLeaders, useSite } from "@/lib/site";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/pages/Home";

export default function About() {
  const { t } = useI18n();
  const { site } = useSite();
  const { data: leaders, isError } = useLeaders();
  usePageMeta("About Us", "VRK Ecolife Pvt. Ltd. is built on three pillars – Science, Innovation and Administration – bringing science and sustainability together for farmers.");

  return (
    <>
      <PageHero overline={t("about.overline")} title={t("about.title")} image={IMAGES.farmer} testid="about" />

      <section className="py-24" data-testid="about-story">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <p className="font-heading text-2xl leading-snug font-bold tracking-tight text-forest sm:text-3xl" data-testid="about-intro">
              {site.about_intro}
            </p>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground" data-testid="about-vision">
              {site.about_vision}
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-mist px-4 py-2 text-sm font-semibold text-forest">
              <ShieldCheck className="h-4 w-4 text-brand" /> {t("hero.badge")}
            </p>
            <p className="mt-8 border-l-4 border-leaf pl-5 font-heading text-lg font-semibold text-brand italic">{site.tagline}</p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6 lg:grid-cols-1">
            {[
              { k: "science", Icon: Microscope },
              { k: "innovation", Icon: FlaskConical },
              { k: "admin", Icon: ShieldCheck },
            ].map(({ k, Icon }, i) => (
              <Reveal key={k} delay={i * 0.08}>
                <div className="flex h-full flex-col gap-4 rounded-3xl border border-border bg-white p-6 shadow-[0_4px_20px_rgba(7,91,53,0.06)] lg:flex-row lg:items-start" data-testid={`about-pillar-${k}`}>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mist text-brand">
                    <Icon className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold text-forest">{t(`pillar.${k}`)}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(`pillar.${k}.d`)}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-mist py-24" data-testid="about-leadership">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading overline={t("about.leadership.overline")} title={t("about.leadership.title")} />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {(leaders ?? []).map((l, i) => (
              <Reveal key={l.id} delay={i * 0.1}>
                {/* <article className="group h-full overflow-hidden rounded-3xl border border-border bg-white shadow-[0_4px_20px_rgba(7,91,53,0.06)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(7,91,53,0.14)]" data-testid={`leader-card-${i}`}> */}
                  <article className="group h-full overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl" data-testid={`leader-card-${i}`}>
                  {/* <div className="relative aspect-[4/3.4] overflow-hidden bg-[linear-gradient(140deg,#075B35_0%,#168B45_60%,#8CC63E_130%)]"> */}
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#e5e7eb]">                   
                    {l.image_url ? (
                      // <img src={l.image_url} alt={l.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <img src={l.image_url} alt={l.name} loading="lazy" className="h-full w-full object-cover object-top"/>
                    ) : (
                      <div className="grid h-full place-items-center" aria-label={`${l.name} portrait placeholder`}>
                        <div className="grain absolute inset-0 opacity-60" aria-hidden />
                        <span className="relative grid h-32 w-32 place-items-center rounded-full border border-white/30 bg-white/10 font-heading text-4xl font-extrabold text-white backdrop-blur">
                          {initials(l.name)}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand" data-testid={`leader-title-${i}`}>{l.title}</p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-forest" data-testid={`leader-name-${i}`}>{l.name}</h3>
                    <p className="mt-3 leading-relaxed text-muted-foreground">{l.bio}</p>
                  </div>
                </article>
              </Reveal>
            ))}
            {!leaders && !isError && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-[28rem] animate-pulse rounded-3xl bg-white" />)}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center">
          <h2 className="max-w-xl text-3xl font-extrabold tracking-tight text-forest">{t("home.cta.title")}</h2>
          <Link to="/become-a-dealer" data-testid="about-dealer-btn" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-brand px-7 text-white hover:bg-forest")}>
            {t("hero.dealer")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
