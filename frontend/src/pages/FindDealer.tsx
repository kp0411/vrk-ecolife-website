import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Phone, Search, Store } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DealerMap from "@/components/site/DealerMap";
import { PageHero, Reveal, usePageMeta } from "@/components/site/ui";
import { apiGet } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { telHref, useSite } from "@/lib/site";
import type { DealerLocation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/pages/Home";

export default function FindDealer() {
  const { t } = useI18n();
  const { site } = useSite();
  usePageMeta("Find a Dealer", "Find the nearest VRK Ecolife dealer or stockist in Gujarat on our dealer map.");
  const { data, isLoading } = useQuery({ queryKey: ["dealer-locations"], queryFn: () => apiGet<DealerLocation[]>("/dealer-locations") });
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState<string | null>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data ?? []).filter((d) => !s || [d.firm_name, d.city, d.district, d.state].some((v) => v.toLowerCase().includes(s)));
  }, [data, q]);

  return (
    <>
      <PageHero overline={t("locator.overline")} title={t("locator.title")} sub={t("locator.sub")} image={IMAGES.farmer} testid="locator" />
      <section className="py-16" data-testid="locator-section">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="flex h-full max-h-[36rem] flex-col rounded-3xl border border-border bg-white p-5">
              <div className="relative">
                <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("locator.search")} className="h-11 rounded-xl pl-9" data-testid="locator-search-input" />
              </div>
              <p className="mt-3 text-xs font-medium text-muted-foreground" data-testid="locator-count">{list.length} {t("locator.count")}</p>
              <ul className="mt-3 flex-1 space-y-2 overflow-y-auto">
                {list.map((d) => (
                  <li key={d.id}>
                    <button type="button" onClick={() => setFocus(d.id)} data-testid={`locator-dealer-${d.id}`}
                      className={cn("w-full rounded-2xl border p-4 text-left transition-colors", focus === d.id ? "border-brand bg-mist" : "border-border hover:bg-mist")}>
                      <p className="flex items-center gap-2 font-semibold text-forest"><Store className="h-4 w-4 text-brand" /> {d.firm_name}</p>
                      <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5" /> {d.city}, {d.district}, {d.state}</p>
                    </button>
                  </li>
                ))}
                {!isLoading && list.length === 0 && (
                  <li className="rounded-2xl bg-mist p-5 text-sm text-forest" data-testid="locator-empty">{t("locator.empty")}</li>
                )}
              </ul>
              <a href={telHref(site.phones[0] ?? "")} className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-11 rounded-full")} data-testid="locator-call-btn">
                <Phone className="h-4 w-4" /> {t("locator.help")} {site.phones[0]}
              </a>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-8">
            <div className="isolate h-[36rem] overflow-hidden rounded-3xl border border-border bg-mist">
              <DealerMap dealers={list} focus={focus} />
            </div>
          </Reveal>
        </div>
        <div className="mx-auto mt-10 flex max-w-7xl flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8">
          <p className="text-lg font-semibold text-forest">{t("home.cta.title")}</p>
          <Link to="/become-a-dealer" className={cn(buttonVariants({ size: "lg" }), "h-12 rounded-full bg-sun px-7 text-white hover:bg-[#de7a1a]")} data-testid="locator-become-dealer-btn">
            {t("hero.dealer")}
          </Link>
        </div>
      </section>
    </>
  );
}
