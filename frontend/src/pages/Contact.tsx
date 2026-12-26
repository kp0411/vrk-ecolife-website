import { Link } from "react-router-dom";
import { ExternalLink, Globe, Mail, MapPin, MessageCircle, Phone, Store } from "lucide-react";
import { EnquiryForm } from "@/components/site/EnquiryDialog";
import { PageHero, Reveal, usePageMeta } from "@/components/site/ui";
import { useI18n } from "@/lib/i18n";
import { telHref, useSite, waHref } from "@/lib/site";
import { IMAGES } from "@/pages/Home";

export default function Contact() {
  const { t } = useI18n();
  const { site } = useSite();
  usePageMeta("Contact Us", `Contact VRK Ecolife Pvt. Ltd. – ${site.address}. Call ${site.phones.join(", ")} or email ${site.email}.`);
  const mapQ = encodeURIComponent(site.map_query || site.address);
  const cards = [
    {
      key: "call",
      Icon: Phone,
      title: t("contact.call"),
      body: site.phones.map((p, i) => (
        <a key={p} href={telHref(p)} className="block font-semibold text-forest hover:text-brand" data-testid={`contact-phone-${i}`}>
          {p}
        </a>
      )),
    },
    {
      key: "whatsapp",
      Icon: MessageCircle,
      title: t("contact.whatsapp"),
      body: (
        <a href={waHref(site.whatsapp, t("wa.default"))} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest hover:text-brand" data-testid="contact-whatsapp-link">
          {t("wa.chat")}
        </a>
      ),
    },
    {
      key: "email",
      Icon: Mail,
      title: t("contact.email"),
      body: (
        <a href={`mailto:${site.email}?subject=${encodeURIComponent("Enquiry from website")}`} className="font-semibold break-all text-forest hover:text-brand" data-testid="contact-email-link">
          {site.email}
        </a>
      ),
    },
    {
      key: "web",
      Icon: Globe,
      title: "Website",
      body: (
        <a href={`https://${site.website.replace(/^https?:\/\//, "")}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest hover:text-brand" data-testid="contact-website-link">
          {site.website}
        </a>
      ),
    },
  ];

  return (
    <>
      <PageHero overline={t("contact.overline")} title={t("contact.title")} sub={t("contact.sub")} image={IMAGES.sprout} testid="contact" />
      <section className="relative z-10 -mt-12 pb-16">
        <div className="mx-auto grid max-w-7xl gap-4 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {cards.map(({ key, Icon, title, body }, i) => (
            <Reveal key={key} delay={i * 0.06}>
              <div className="h-full rounded-3xl border border-border bg-white p-6 shadow-[0_12px_32px_rgba(7,91,53,0.10)]" data-testid={`contact-card-${key}`}>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mist text-brand">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">{title}</p>
                <div className="mt-2 space-y-1">{body}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="pb-24">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="rounded-[2rem] border border-border bg-white p-6 sm:p-10">
              <h2 className="text-2xl font-bold tracking-tight text-forest">{t("contact.formTitle")}</h2>
              <div className="mt-6">
                <EnquiryForm testid="contact-form" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5">
            <div className="flex h-full flex-col overflow-hidden rounded-[2rem] border border-border bg-white">
              <iframe
                title="VRK Ecolife location on Google Maps"
                src={`https://www.google.com/maps?q=${mapQ}&output=embed`}
                className="min-h-80 w-full flex-1 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                data-testid="contact-map"
              />
              <div className="p-6">
                <p className="flex gap-3 text-sm leading-relaxed text-forest" data-testid="contact-address">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
                  <span>
                    <span className="block font-semibold">{site.company_name}</span>
                    {site.address}
                  </span>
                </p>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${mapQ}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="contact-directions-link"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-forest"
                >
                  {t("contact.directions")} <ExternalLink className="h-4 w-4" />
                </a>
                <Link to="/find-a-dealer" data-testid="contact-find-dealer-link" className="mt-3 ml-6 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:text-forest">
                  <Store className="h-4 w-4" /> {t("nav.findDealer")}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
