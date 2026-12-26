import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import { LeafIcon, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function NotFound() {
  const { t } = useI18n();
  usePageMeta(t("notfound.title"));
  return (
    <section className="grid min-h-[80vh] place-items-center bg-mist px-5 pt-28 pb-20 text-center" data-testid="not-found">
      <div>
        <LeafIcon className="mx-auto h-14 w-14 text-leaf" />
        <p className="mt-6 font-heading text-7xl font-extrabold text-forest">404</p>
        <h1 className="mt-2 text-2xl font-bold text-forest">{t("notfound.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("notfound.sub")}</p>
        <Link to="/" data-testid="not-found-home-btn" className={cn(buttonVariants({ size: "lg" }), "mt-8 h-12 rounded-full bg-brand px-7 text-white hover:bg-forest")}>
          {t("notfound.home")}
        </Link>
      </div>
    </section>
  );
}
