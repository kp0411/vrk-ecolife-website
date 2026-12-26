import { useEffect, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";

/** Sets document title, description, canonical and OG tags for the current page. */
export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const full = title.includes("VRK") ? title : `${title} | VRK Ecolife Pvt. Ltd.`;
    document.title = full;
    const set = (selector: string, attr: string, key: string, value: string) => {
      let el = document.head.querySelector<HTMLElement>(selector);
      if (!el) {
        el = document.createElement(selector.startsWith("link") ? "link" : "meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute(selector.startsWith("link") ? "href" : "content", value);
    };
    set('meta[property="og:title"]', "property", "og:title", full);
    if (description) {
      set('meta[name="description"]', "name", "description", description);
      set('meta[property="og:description"]', "property", "og:description", description);
    }
    set('link[rel="canonical"]', "rel", "canonical", `https://www.vrkecolife.com${window.location.pathname}`);
  }, [title, description]);
}

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Overline({ children, className, light }: { children: ReactNode; className?: string; light?: boolean }) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]",
        light ? "text-leaf" : "text-brand",
        className,
      )}
    >
      <span className={cn("h-px w-8", light ? "bg-leaf" : "bg-brand")} />
      {children}
    </p>
  );
}

export function SectionHeading({
  overline,
  title,
  sub,
  light,
  className,
  testid,
}: {
  overline: string;
  title: string;
  sub?: string;
  light?: boolean;
  className?: string;
  testid?: string;
}) {
  return (
    <Reveal className={cn("max-w-3xl", className)}>
      <Overline light={light}>{overline}</Overline>
      <h2
        data-testid={testid}
        className={cn(
          "mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl",
          light ? "text-white" : "text-forest",
        )}
      >
        {title}
      </h2>
      {sub && (
        <p className={cn("mt-5 text-base leading-relaxed sm:text-lg", light ? "text-[#C2E2D0]" : "text-muted-foreground")}>
          {sub}
        </p>
      )}
    </Reveal>
  );
}

export function LeafIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className} fill="currentColor">
      <path d="M27.5 4.5C14 4 5.5 10.5 5 21c-.1 1.7.3 3.4 1 5 .2.4.7.5 1 .2C11 22.5 15.6 19.3 21 17c-5 3.2-9.3 7-12.4 11 .5.1 1 .2 1.6.2C21 28.5 27.6 19.6 27.5 4.5z" />
    </svg>
  );
}

/** Decorative drifting leaves for hero/banners (hidden from assistive tech, paused for reduced motion). */
export function FloatingLeaves({ className }: { className?: string }) {
  const leaves = [
    { top: "18%", left: "6%", size: "h-6 w-6", delay: "0s", color: "text-leaf/70" },
    { top: "62%", left: "12%", size: "h-4 w-4", delay: "3s", color: "text-white/40" },
    { top: "28%", left: "48%", size: "h-5 w-5", delay: "6s", color: "text-leaf/50" },
    { top: "74%", left: "56%", size: "h-7 w-7", delay: "1.5s", color: "text-leaf/40" },
    { top: "12%", left: "84%", size: "h-5 w-5", delay: "4.5s", color: "text-white/30" },
    { top: "52%", left: "92%", size: "h-4 w-4", delay: "8s", color: "text-leaf/60" },
  ];
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {leaves.map((l, i) => (
        <span key={i} className="absolute animate-leaf-drift" style={{ top: l.top, left: l.left, animationDelay: l.delay }}>
          <LeafIcon className={cn(l.size, l.color)} />
        </span>
      ))}
    </div>
  );
}

export function PageHero({
  overline,
  title,
  sub,
  image,
  testid,
  children,
}: {
  overline: string;
  title: string;
  sub?: string;
  image: string;
  testid: string;
  children?: ReactNode;
}) {
  const { lang } = useI18n();
  return (
    <section className="relative isolate overflow-hidden bg-forest pt-32 pb-20 sm:pt-40 sm:pb-28" data-testid={`${testid}-hero`}>
      <img src={image} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="eager" />
      {/* <div className="absolute inset-0 -z-10 bg-[linear-gradient(120deg,rgba(5,58,34,0.95)_0%,rgba(7,91,53,0.85)_50%,rgba(22,139,69,0.55)_100%)]" /> */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.65)_0%,rgba(0,0,0,0.25)_50%,transparent_100%)]" />
      <FloatingLeaves />
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-3xl">
          <Overline light>{overline}</Overline>
          <h1
  data-testid={`${testid}-title`}
  className={cn(
    "mt-5 text-4xl font-extrabold text-balance text-white sm:text-5xl lg:text-6xl",
    lang === "en"
      ? "leading-[1.05] tracking-tight"
      : "leading-[1.4] tracking-normal"
  )}
>
  {title}
</h1>
          {sub && <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#D6EBE0] sm:text-lg">{sub}</p>}
          {children}
        </Reveal>
      </div>
    </section>
  );
}
