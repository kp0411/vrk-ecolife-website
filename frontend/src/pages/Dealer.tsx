import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EMAIL_RE, FieldError, MOBILE_RE, inputCls } from "@/components/site/EnquiryDialog";
import { PageHero, Reveal, usePageMeta } from "@/components/site/ui";
import { apiPost, errorMessage } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import { useCategories } from "@/lib/site";
import type { DealerApplication, DealerApplicationIn } from "@/lib/types";
import { cn } from "@/lib/utils";
import { IMAGES } from "@/pages/Home";

export const STATES = [
  "Gujarat", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Haryana", "Himachal Pradesh",
  "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland",
  "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal", "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
];
const BUSINESS_TYPES = ["Retailer / Agro Shop", "Distributor", "Wholesaler", "FPO / Cooperative", "Agri Consultant", "Other"];

const EMPTY: DealerApplicationIn = {
  full_name: "", mobile: "", email: "", state: "", district: "", city: "", firm_name: "", business_type: "", product_category: "", message: "",
};

type Key = keyof DealerApplicationIn;

export default function Dealer() {
  const { t } = useI18n();
  usePageMeta("Become a Dealer", "Grow With Ecolife – become a VRK Ecolife dealer or distributor. Submit your business partner application online.");
  const { data: cats } = useCategories();
  const [form, setForm] = useState<DealerApplicationIn>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({});
  const [done, setDone] = useState<DealerApplication | null>(null);

  const mutation = useMutation({
    mutationFn: (body: DealerApplicationIn) => apiPost<DealerApplication>("/dealers", body),
    onSuccess: (res) => {
      setDone(res);
      setForm(EMPTY);
      toast.success(t("dealer.success"));
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const setVal = (k: Key, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Partial<Record<Key, string>> = {};
    (["full_name", "state", "district", "city", "firm_name", "business_type", "product_category"] as Key[]).forEach((k) => {
      if (form[k].trim().length < 2) errs[k] = t("f.required");
    });
    if (!MOBILE_RE.test(form.mobile.replace(/[\s\-()]/g, ""))) errs.mobile = t("f.invalidMobile");
    if (!EMAIL_RE.test(form.email.trim())) errs.email = t("f.invalidEmail");
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`dealer-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    mutation.mutate({ ...form, email: form.email.trim() });
  };

  const text = (k: Key, label: string, type = "text", auto?: string) => (
    <div>
      <Label htmlFor={`dealer-${k}`} className="mb-1.5 text-forest">
        {label} <span className="text-sun">*</span>
      </Label>
      <Input
        id={`dealer-${k}`}
        type={type}
        value={form[k]}
        onChange={(e) => setVal(k, e.target.value)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `dealer-${k}-error` : undefined}
        autoComplete={auto}
        inputMode={k === "mobile" ? "tel" : undefined}
        className={cn(inputCls, errors[k] && "border-destructive")}
        data-testid={`dealer-${k}-input`}
      />
      <FieldError msg={errors[k]} id={`dealer-${k}-error`} />
    </div>
  );

  const select = (k: Key, label: string, options: string[]) => (
    <div>
      <Label htmlFor={`dealer-${k}`} className="mb-1.5 text-forest">
        {label} <span className="text-sun">*</span>
      </Label>
      <Select value={form[k]} onValueChange={(v: string) => setVal(k, v)}>
        <SelectTrigger
          id={`dealer-${k}`}
          aria-invalid={!!errors[k]}
          className={cn("h-11 w-full rounded-xl bg-white", errors[k] && "border-destructive")}
          data-testid={`dealer-${k}-select`}
        >
          <SelectValue>{(v: unknown) => (v ? String(v) : <span className="text-muted-foreground">{t("f.select")}</span>)}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o} data-testid={`dealer-${k}-option-${o.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError msg={errors[k]} id={`dealer-${k}-error`} />
    </div>
  );

  return (
    <>
      <PageHero overline={t("dealer.overline")} title={t("dealer.heading")} sub={t("dealer.sub")} image={IMAGES.farmer} testid="dealer" />
      <section className="py-20" data-testid="dealer-section">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl bg-forest p-8 text-white">
              <h2 className="text-2xl font-bold">{t("dealer.why")}</h2>
              <ul className="mt-6 space-y-4">
                {["w1", "w2", "w3", "w4"].map((k) => (
                  <li key={k} className="flex gap-3 text-[#D6EBE0]">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-leaf" /> {t(`dealer.${k}`)}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex items-center gap-3 rounded-2xl bg-white/10 p-4 text-sm">
                <ShieldCheck className="h-8 w-8 shrink-0 text-leaf" /> {t("hl.iso.d")}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-8">
            <div className="rounded-[2rem] border border-border bg-white p-6 shadow-[0_24px_60px_rgba(7,91,53,0.08)] sm:p-10">
              <h2 className="text-2xl font-bold tracking-tight text-forest" data-testid="dealer-form-title">{t("dealer.formTitle")}</h2>
              {done ? (
                <div className="mt-8 flex flex-col items-start gap-4 rounded-2xl bg-mist p-8" data-testid="dealer-success">
                  <CheckCircle2 className="h-12 w-12 text-brand" />
                  <p className="text-xl font-semibold text-forest">{t("dealer.success")}</p>
                  <p className="text-sm text-muted-foreground">
                    {t("dealer.reference")}: <span className="font-mono font-semibold text-forest" data-testid="dealer-reference">{done.id.slice(0, 8).toUpperCase()}</span>
                  </p>
                  <Button variant="outline" className="rounded-full" onClick={() => setDone(null)} data-testid="dealer-another-btn">
                    {t("dealer.another")}
                  </Button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="mt-8 grid gap-5" data-testid="dealer-form">
                  <div className="grid gap-5 sm:grid-cols-2">
                    {text("full_name", t("f.fullName"), "text", "name")}
                    {text("mobile", t("f.mobile"), "tel", "tel")}
                    {text("email", t("f.email"), "email", "email")}
                    {select("state", t("f.state"), STATES)}
                    {text("district", t("f.district"))}
                    {text("city", t("f.city"), "text", "address-level2")}
                    {text("firm_name", t("f.firm"), "text", "organization")}
                    {select("business_type", t("f.businessType"), BUSINESS_TYPES)}
                  </div>
                  {select("product_category", t("f.category"), ["All categories", ...(cats ?? []).map((c) => c.name)])}
                  <div>
                    <Label htmlFor="dealer-message" className="mb-1.5 text-forest">{t("f.message")}</Label>
                    <Textarea
                      id="dealer-message"
                      rows={4}
                      value={form.message}
                      onChange={(e) => setVal("message", e.target.value)}
                      className="rounded-xl bg-white"
                      data-testid="dealer-message-input"
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={mutation.isPending}
                    className="h-13 rounded-full bg-sun text-base font-semibold text-white hover:bg-[#de7a1a]"
                    data-testid="dealer-form-submit-btn"
                  >
                    {mutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("f.submitting")}</> : t("f.submit")}
                  </Button>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
