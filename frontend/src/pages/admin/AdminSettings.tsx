import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useOutletContext } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiGet, apiPatch, apiPut, errorMessage } from "@/lib/api";
import type { HeroBanner, Me, SiteSettings, UserRow, UsersPage } from "@/lib/types";
import { AdminPageHeader, ImageUpload, fromLines, toLines } from "@/pages/admin/shared";

function Section({ title, sub, children, testid }: { title: string; sub?: string; children: React.ReactNode; testid: string }) {
  return (
    <section className="rounded-3xl border border-border bg-white p-6" data-testid={testid}>
      <h2 className="font-heading text-lg font-bold text-forest">{title}</h2>
      {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

export function AdminSite() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin", "site"], queryFn: () => apiGet<SiteSettings>("/site") });
  const [form, setForm] = useState<SiteSettings | null>(null);
  const [phones, setPhones] = useState("");
  useEffect(() => {
    if (data && !form) {
      setForm(data);
      setPhones(toLines(data.phones));
    }
  }, [data, form]);
  const save = useMutation({
    mutationFn: (body: SiteSettings) => apiPut<SiteSettings>("/admin/site", body),
    onSuccess: (res) => {
      qc.setQueryData(["site"], res);
      qc.setQueryData(["admin", "site"], res);
      toast.success("Website content saved");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  if (!form) return <div className="h-96 animate-pulse rounded-3xl bg-white" />;

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));
  const setBanner = (i: number, patch: Partial<HeroBanner>) => set("banners", form.banners.map((b, j) => (j === i ? { ...b, ...patch } : b)));
  const text = (k: keyof SiteSettings, label: string, multiline = false) => (
    <div>
      <Label className="mb-1.5">{label}</Label>
      {multiline ? (
        <Textarea rows={3} value={String(form[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} data-testid={`site-${k}-input`} />
      ) : (
        <Input value={String(form[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} data-testid={`site-${k}-input`} />
      )}
    </div>
  );
  const submit = (e: FormEvent) => {
    e.preventDefault();
    save.mutate({ ...form, phones: fromLines(phones), banners: form.banners.filter((b) => b.image_url) });
  };

  return (
    <form onSubmit={submit} className="space-y-6" data-testid="admin-site">
      <AdminPageHeader title="Website Content" sub="Changes go live on the website immediately after saving." testid="admin-site"
        actions={<Button type="submit" disabled={save.isPending} className="bg-brand text-white hover:bg-forest" data-testid="site-save-btn">{save.isPending ? "Saving…" : "Save changes"}</Button>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="Homepage hero" sub="English heading and subheading (Hindi/Gujarati use built-in translations)." testid="site-hero-section">
          {text("hero_heading", "Hero heading")}
          {text("hero_subheading", "Hero subheading", true)}
          {text("tagline", "Company tagline")}
        </Section>
        <Section title="Contact information" testid="site-contact-section">
          {text("company_name", "Company name")}
          {text("address", "Address", true)}
          <div><Label className="mb-1.5">Phone numbers (one per line)</Label><Textarea rows={2} value={phones} onChange={(e) => setPhones(e.target.value)} data-testid="site-phones-input" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {text("whatsapp", "WhatsApp number (with country code)")}
            {text("email", "Email")}
            {text("website", "Website")}
            {text("map_query", "Google Maps search query")}
          </div>
        </Section>
      </div>
      <Section title="Homepage banners" sub="Background images for the hero slideshow. Multiple banners rotate automatically." testid="site-banners-section">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {form.banners.map((b, i) => (
            <div key={b.id} className="space-y-2 rounded-2xl border border-border p-3" data-testid={`site-banner-${i}`}>
              <ImageUpload value={b.image_url} onChange={(v) => setBanner(i, { image_url: v })} testid={`site-banner-${i}-image`} aspect="aspect-[16/9]" />
              <Input value={b.title} placeholder="Internal label (optional)" onChange={(e) => setBanner(i, { title: e.target.value })} data-testid={`site-banner-${i}-title`} />
              <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => set("banners", form.banners.filter((_, j) => j !== i))} data-testid={`site-banner-${i}-remove`}>
                <Trash2 className="h-4 w-4" /> Remove banner
              </Button>
            </div>
          ))}
          <button type="button" onClick={() => set("banners", [...form.banners, { id: crypto.randomUUID(), image_url: "", title: "", subtitle: "" }])}
            className="grid min-h-48 place-items-center rounded-2xl border-2 border-dashed border-border text-sm font-medium text-brand hover:bg-mist" data-testid="site-add-banner-btn">
            <span className="flex items-center gap-2"><Plus className="h-4 w-4" /> Add banner</span>
          </button>
        </div>
      </Section>
      <div className="grid gap-6 xl:grid-cols-2">
        <Section title="About page" testid="site-about-section">
          {text("about_intro", "Introduction", true)}
          {text("about_vision", "Vision", true)}
        </Section>
        <Section title="Social media & analytics" sub="Only filled social links appear in the footer." testid="site-social-section">
          <div className="grid gap-4 sm:grid-cols-2">
            {(["facebook", "instagram", "youtube", "linkedin", "x"] as const).map((k) => (
              <div key={k}>
                <Label className="mb-1.5 capitalize">{k === "x" ? "X (Twitter)" : k} URL</Label>
                <Input value={form.social[k]} onChange={(e) => set("social", { ...form.social, [k]: e.target.value })} data-testid={`site-social-${k}-input`} />
              </div>
            ))}
            {text("ga_measurement_id", "Google Analytics ID (G-XXXX)")}
          </div>
        </Section>
      </div>
    </form>
  );
}

export function AdminUsers() {
  const me = useOutletContext<Me>();
  const qc = useQueryClient();
  const { data, error } = useQuery({ queryKey: ["admin", "users"], queryFn: () => apiGet<UsersPage>("/users"), enabled: me.role === "admin" });
  const setRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => apiPatch<UserRow>(`/users/${id}/role`, { role }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "users"] }); toast.success("Role updated"); },
    onError: (err) => toast.error(errorMessage(err)),
  });
  if (me.role !== "admin") return <p className="text-muted-foreground" data-testid="admin-users-denied">Only administrators can manage users.</p>;
  return (
    <div className="space-y-6" data-testid="admin-users">
      <AdminPageHeader title="Users & Roles" sub="admin: full access · editor: content & enquiries · member: no admin access. New sign-ups start as member." testid="admin-users" />
      {error && <p className="text-destructive">{errorMessage(error)}</p>}
      <div className="overflow-hidden rounded-3xl border border-border bg-white">
        <Table>
          <TableHeader><TableRow><TableHead>Email</TableHead><TableHead>User ID</TableHead><TableHead className="w-48">Role</TableHead></TableRow></TableHeader>
          <TableBody>
            {(data?.users ?? []).map((u) => (
              <TableRow key={u.user_id} data-testid={`user-row-${u.user_id}`}>
                <TableCell className="font-medium text-forest">{u.email || "—"}{u.user_id === me.user_id && <span className="ml-2 text-xs text-brand">(you)</span>}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{u.user_id}</TableCell>
                <TableCell>
                  <Select value={u.role} onValueChange={(v: string) => setRole.mutate({ id: u.user_id, role: v })}>
                    <SelectTrigger className="w-full capitalize" data-testid={`user-role-select-${u.user_id}`}><SelectValue /></SelectTrigger>
                    <SelectContent>{(data?.roles ?? []).map((r) => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}</SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
