import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Phone } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { buttonVariants } from "@/components/ui/button";
import { LANGS, useI18n } from "@/lib/i18n";
import { telHref, useSite } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LeafIcon } from "@/components/site/ui";

export const NAV = [
  { to: "/", key: "nav.home", id: "home" },
  { to: "/about", key: "nav.about", id: "about" },
  { to: "/products", key: "nav.products", id: "products" },
  { to: "/solutions", key: "nav.solutions", id: "solutions" },
  { to: "/research", key: "nav.research", id: "research" },
  { to: "/become-a-dealer", key: "nav.dealer", id: "dealer" },
  { to: "/contact", key: "nav.contact", id: "contact" },
];

export function Logo({ light, className }: { light?: boolean; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>

      <img
        src="/images/vrk-logo.png"
        alt="VRK Ecolife Logo"
        className="h-14 w-14 shrink-0 object-contain"
      />

      <span className="whitespace-nowrap leading-none">
        <span className={cn(
          "block font-heading text-lg font-extrabold tracking-tight",
          light ? "text-white" : "text-forest"
        )}>
          VRK ECOLIFE
        </span>

        <span className={cn(
          "mt-1 block text-[10px] font-semibold tracking-[0.25em]",
          light ? "text-leaf" : "text-brand"
        )}>
          PVT. LTD.
        </span>
      </span>

    </span>
  );
}

export function LanguageSwitcher({ light, testid = "lang-switcher" }: { light?: boolean; testid?: string }) {
  const { lang, setLang } = useI18n();
  return (
    <div
      role="group"
      aria-label="Language"
      data-testid={testid}
      className={cn("flex shrink-0 items-center rounded-full p-1", light ? "bg-white/15" : "bg-mist ring-1 ring-border")}
    >
      {LANGS.map((l) => (
        <button
          key={l.code}
          type="button"
          aria-pressed={lang === l.code}
          aria-label={l.label}
          title={l.label}
          data-testid={`${testid}-${l.code}`}
          onClick={() => setLang(l.code)}
          className={cn(
            "min-w-8 rounded-full px-2 py-1 text-xs font-semibold transition-colors duration-200",
            lang === l.code
              ? "bg-brand text-white shadow-sm"
              : light
                ? "text-white/80 hover:text-white"
                : "text-forest/70 hover:text-forest",
          )}
        >
          {l.short}
        </button>
      ))}
    </div>
  );
}

export default function Header() {
  const { t } = useI18n();
  const { site } = useSite();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const darkHeroPages = ["/", "/about", "/products", "/solutions", "/research", "/become-a-dealer", "/contact", "/find-a-dealer"];
  const overHero = !scrolled && darkHeroPages.includes(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header
      data-testid="site-header"
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300",
        !overHero ? "border-b border-emerald-900/10 bg-white/85 shadow-sm backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-md focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" data-testid="header-logo-link" aria-label="VRK Ecolife home" className="shrink-0">
          <Logo light={overHero} />
        </Link>

        <nav aria-label="Main" className="hidden shrink-0 items-center xl:flex">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              data-testid={`nav-${n.id}-link`}
              className={({ isActive }) =>
                cn(
                  "relative whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors duration-200 2xl:px-3",
                  overHero ? "text-white/85 hover:text-white" : "text-forest/75 hover:text-forest",
                  isActive && (overHero ? "text-white" : "text-brand"),
                  isActive && "after:absolute after:inset-x-2.5 after:-bottom-0.5 2xl:after:inset-x-3 after:h-0.5 after:rounded-full after:bg-leaf",
                )
              }
            >
              {t(n.key)}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <LanguageSwitcher light={overHero} testid="header-lang" />
          <Link
            to="/contact"
            data-testid="header-get-in-touch-btn"
            className={cn(buttonVariants({ size: "lg" }), "whitespace-nowrap rounded-full bg-sun px-5 text-white hover:bg-[#de7a1a]")}
          >
            {t("nav.getInTouch")}
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <a
            href={telHref(site.phones[0] ?? "")}
            aria-label="Call us"
            data-testid="header-call-btn"
            className={cn("grid h-10 w-10 place-items-center rounded-full", overHero ? "bg-white/15 text-white" : "bg-mist text-forest")}
          >
            <Phone className="h-4 w-4" />
          </a>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              data-testid="mobile-menu-btn"
              aria-label="Open menu"
              className={cn("grid h-10 w-10 place-items-center rounded-full", overHero ? "bg-white/15 text-white" : "bg-mist text-forest")}
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm bg-white p-0" data-testid="mobile-menu">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <div className="flex h-full flex-col p-6">
                <Logo />
                <nav aria-label="Mobile" className="mt-8 flex flex-col gap-1">
                  {NAV.map((n) => (
                    <NavLink
                      key={n.to}
                      to={n.to}
                      end={n.to === "/"}
                      data-testid={`mobile-nav-${n.id}-link`}
                      className={({ isActive }) =>
                        cn(
                          "rounded-xl px-4 py-3 text-base font-medium transition-colors",
                          isActive ? "bg-mist text-brand" : "text-forest hover:bg-mist",
                        )
                      }
                    >
                      {t(n.key)}
                    </NavLink>
                  ))}
                </nav>
                <div className="mt-auto space-y-4 pt-6">
                  <LanguageSwitcher testid="mobile-lang" />
                  <Link
                    to="/contact"
                    data-testid="mobile-get-in-touch-btn"
                    className={cn(buttonVariants({ size: "lg" }), "w-full rounded-full bg-sun text-white hover:bg-[#de7a1a]")}
                  >
                    {t("nav.getInTouch")}
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
