import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import { useI18n } from "@/lib/i18n";
import { useSite, waHref } from "@/lib/site";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Google Analytics readiness: loads gtag only when the admin has set a Measurement ID. */
function useAnalytics(id: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!id || document.getElementById("ga-script")) return;
    const s = document.createElement("script");
    s.id = "ga-script";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id, { send_page_view: false });
  }, [id]);
  useEffect(() => {
    if (id && window.gtag) window.gtag("event", "page_view", { page_path: pathname });
  }, [id, pathname]);
}

export function WhatsAppFab() {
  const { t } = useI18n();
  const { site } = useSite();
  return (
    <a
      href={waHref(site.whatsapp, t("wa.default"))}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t("wa.chat")}
      data-testid="whatsapp-floating-btn"
      className="fixed right-5 bottom-24 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_32px_rgba(37,211,102,0.4)] transition-transform duration-200 hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#25D366]/40 [animation-duration:2.5s]" aria-hidden />
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

export default function SiteLayout() {
  const { pathname } = useLocation();
  const { site } = useSite();
  useAnalytics(site.ga_measurement_id);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
