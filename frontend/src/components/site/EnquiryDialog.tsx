import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiPost, errorMessage } from "@/lib/api";
import { useI18n } from "@/lib/i18n";
import type { ContactEnquiry, ContactEnquiryIn } from "@/lib/types";
import { cn } from "@/lib/utils";

export const MOBILE_RE = /^(\+?91)?[6-9]\d{9}$/;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function FieldError({ msg, id }: { msg?: string; id: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-destructive" role="alert" data-testid={`${id}`}>
      {msg}
    </p>
  );
}

export const inputCls = "h-11 rounded-xl bg-white";

/** Contact / product enquiry form — posts to /api/enquiries and only confirms on a real 201. */
export function EnquiryForm({ product = "", testid, onDone }: { product?: string; testid: string; onDone?: () => void }) {
  const { t } = useI18n();
  const empty: ContactEnquiryIn = { name: "", mobile: "", email: "", subject: product ? `Enquiry: ${product}` : "", product, message: "" };
  const [form, setForm] = useState<ContactEnquiryIn>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<ContactEnquiry | null>(null);

  const mutation = useMutation({
    mutationFn: (body: ContactEnquiryIn) => apiPost<ContactEnquiry>("/enquiries", body),
    onSuccess: (res) => {
      setDone(res);
      setForm(empty);
      toast.success(t("contact.success"));
      onDone?.();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const set = (k: keyof ContactEnquiryIn) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = t("f.required");
    if (!MOBILE_RE.test(form.mobile.replace(/[\s\-()]/g, ""))) errs.mobile = t("f.invalidMobile");
    if (form.email && !EMAIL_RE.test(form.email)) errs.email = t("f.invalidEmail");
    if (form.message.trim().length < 5) errs.message = t("f.required");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    mutation.mutate({ ...form, email: form.email?.trim() ? form.email.trim() : null });
  };

  if (done) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl bg-mist p-6" data-testid={`${testid}-success`}>
        <CheckCircle2 className="h-10 w-10 text-brand" />
        <p className="text-lg font-semibold text-forest">{t("contact.success")}</p>
        <p className="text-sm text-muted-foreground">
          {t("dealer.reference")}: <span className="font-mono text-forest" data-testid={`${testid}-reference`}>{done.id.slice(0, 8).toUpperCase()}</span>
        </p>
        <Button variant="outline" className="rounded-full" onClick={() => setDone(null)} data-testid={`${testid}-new-btn`}>
          {t("f.send")}
        </Button>
      </div>
    );
  }

  const field = (k: "name" | "mobile" | "email", label: string, type = "text", required = true) => (
    <div>
      <Label htmlFor={`${testid}-${k}`} className="mb-1.5 text-forest">
        {label} {required && <span className="text-sun">*</span>}
      </Label>
      <Input
        id={`${testid}-${k}`}
        type={type}
        value={form[k] ?? ""}
        onChange={set(k)}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${testid}-${k}-error` : undefined}
        data-testid={`${testid}-${k}-input`}
        className={cn(inputCls, errors[k] && "border-destructive")}
        inputMode={k === "mobile" ? "tel" : undefined}
        autoComplete={k === "name" ? "name" : k === "mobile" ? "tel" : "email"}
      />
      <FieldError msg={errors[k]} id={`${testid}-${k}-error`} />
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4" data-testid={testid}>
      <div className="grid gap-4 sm:grid-cols-2">
        {field("name", t("f.name"))}
        {field("mobile", t("f.mobile"), "tel")}
      </div>
      {field("email", t("f.email"), "email", false)}
      <div>
        <Label htmlFor={`${testid}-subject`} className="mb-1.5 text-forest">{t("f.subject")}</Label>
        <Input id={`${testid}-subject`} value={form.subject} onChange={set("subject")} className={inputCls} data-testid={`${testid}-subject-input`} />
      </div>
      <div>
        <Label htmlFor={`${testid}-message`} className="mb-1.5 text-forest">
          {t("f.message")} <span className="text-sun">*</span>
        </Label>
        <Textarea
          id={`${testid}-message`}
          rows={4}
          value={form.message}
          onChange={set("message")}
          aria-invalid={!!errors.message}
          className={cn("rounded-xl bg-white", errors.message && "border-destructive")}
          data-testid={`${testid}-message-input`}
        />
        <FieldError msg={errors.message} id={`${testid}-message-error`} />
      </div>
      <Button
        type="submit"
        disabled={mutation.isPending}
        className="h-12 rounded-full bg-brand text-base text-white hover:bg-forest"
        data-testid={`${testid}-submit-btn`}
      >
        {mutation.isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> {t("f.submitting")}</> : t("f.send")}
      </Button>
    </form>
  );
}

export default function EnquiryDialog({
  open,
  onOpenChange,
  product,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  product: string;
}) {
  const { t } = useI18n();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-3xl sm:max-w-lg" data-testid="enquiry-dialog">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl text-forest">{t("enquire.title")}</DialogTitle>
          <DialogDescription>
            {product} — {t("enquire.sub")}
          </DialogDescription>
        </DialogHeader>
        <EnquiryForm product={product} testid="enquiry-dialog-form" />
      </DialogContent>
    </Dialog>
  );
}
