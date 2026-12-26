import { Link } from "react-router-dom";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { categoryLabel } from "@/lib/productContent";
import { telHref, useCategories, useSite } from "@/lib/site";
import { Logo, NAV } from "@/components/site/Header";

export default function Footer() {
  const { t, lang } = useI18n();
  const { site } = useSite();
  const { data: cats } = useCategories();
  const socials = [
    { key: "facebook", url: site.social.facebook, Icon: Facebook },
    { key: "instagram", url: site.social.instagram, Icon: Instagram },
    { key: "youtube", url: site.social.youtube, Icon: Youtube },
    { key: "linkedin", url: site.social.linkedin, Icon: Linkedin },
    { key: "x", url: site.social.x, Icon: Twitter },
  ].filter((s) => s.url);

  return (
    <footer className="relative overflow-hidden bg-forest-deep text-white" data-testid="site-footer">
      <div className="grain absolute inset-0 opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-5 pt-20 pb-10 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#A3CEB8]" data-testid="footer-tagline">
              {site.tagline}
            </p>
            <span className="mt-6 inline-flex items-center rounded-full border border-leaf/40 px-3 py-1 text-xs font-semibold tracking-wider text-leaf">
              ISO 9001:2015
            </span>
            {socials.length > 0 && (
              <div className="mt-6 flex gap-2">
                {socials.map(({ key, url, Icon }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={key}
                    data-testid={`footer-social-${key}`}
                    className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition-colors hover:bg-leaf hover:text-forest-deep"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf">{t("footer.quick")}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} data-testid={`footer-${n.id}-link`} className="text-[#C2E2D0] transition-colors hover:text-white">
                    {t(n.key)}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/find-a-dealer" data-testid="footer-find-dealer-link" className="text-[#C2E2D0] transition-colors hover:text-white">
                  {t("nav.findDealer")}
                </Link>
              </li>
            </ul>
          </div>
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf">{t("footer.products")}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {(cats ?? []).map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/products?category=${c.slug}`}
                    data-testid={`footer-category-${c.slug}`}
                    className="text-[#C2E2D0] transition-colors hover:text-white"
                  >
                    {categoryLabel(c, lang)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf">{t("footer.contact")}</h3>
            <ul className="mt-5 space-y-4 text-sm text-[#C2E2D0]">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                <span data-testid="footer-address">{site.address}</span>
              </li>
              {site.phones.map((p, i) => (
                <li key={p} className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                  <a href={telHref(p)} data-testid={`footer-phone-${i}`} className="hover:text-white">
                    {p}
                  </a>
                </li>
              ))}
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
                <a href={`mailto:${site.email}`} data-testid="footer-email" className="hover:text-white">
                  {site.email}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A3CEB8] sm:flex-row sm:items-center sm:pr-20 min-[1440px]:pr-0">
          <p data-testid="footer-copyright">
            © {new Date().getFullYear()} {site.company_name} {t("footer.rights")}
          </p>
          <Link to="/admin" data-testid="footer-admin-link" className="hover:text-white">
            {t("footer.admin")}
          </Link>
        </div>
      </div>
    </footer>
  );
}
