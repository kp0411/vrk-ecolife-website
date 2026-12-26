import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiDelete, apiGet, apiPost, apiPut, errorMessage } from "@/lib/api";
import { initials } from "@/lib/site";
import type { Category, CategoryIn, Leader, LeaderIn } from "@/lib/types";
import { AdminPageHeader, ConfirmDelete, ImageUpload } from "@/pages/admin/shared";

/** Generic card-list CRUD used by Categories and Leadership. */
function useCrud<T extends { id: string }, In>(base: string, key: string, publicKeys: string[]) {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", key] });
    publicKeys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  };
  const save = useMutation({
    mutationFn: ({ id, body }: { id?: string; body: In }) => (id ? apiPut<T>(`${base}/${id}`, body) : apiPost<T>(base, body)),
    onSuccess: () => { invalidate(); toast.success("Saved"); },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const del = useMutation({
    mutationFn: (id: string) => apiDelete<void>(`${base}/${id}`),
    onSuccess: () => { invalidate(); toast.success("Deleted"); },
    onError: (err) => toast.error(errorMessage(err)),
  });
  return { save, del };
}

function CategoryDialog({ editing, onClose }: { editing: Category | null; onClose: () => void }) {
  const [form, setForm] = useState<CategoryIn>(
    editing ? { name: editing.name, slug: editing.slug, code: editing.code, description: editing.description, image_url: editing.image_url, order: editing.order }
      : { name: "", slug: "", code: "", description: "", image_url: "", order: 0 },
  );
  const { save } = useCrud<Category, CategoryIn>("/admin/categories", "categories", ["categories", "products"]);
  const set = <K extends keyof CategoryIn>(k: K, v: CategoryIn[K]) => setForm((f) => ({ ...f, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name is required");
    save.mutate({ id: editing?.id, body: form }, { onSuccess: onClose });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl" data-testid="category-form-dialog">
        <DialogHeader><DialogTitle>{editing ? "Edit category" : "Add category"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4" data-testid="category-form">
          <ImageUpload value={form.image_url} onChange={(v) => set("image_url", v)} testid="category-image-upload" aspect="aspect-[16/9]" />
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3"><Label className="mb-1.5">Name *</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} data-testid="category-name-input" /></div>
            <div><Label className="mb-1.5">Code</Label><Input value={form.code} maxLength={4} onChange={(e) => set("code", e.target.value)} data-testid="category-code-input" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><Label className="mb-1.5">URL slug</Label><Input value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto from name" data-testid="category-slug-input" /></div>
            <div><Label className="mb-1.5">Sort order</Label><Input type="number" value={form.order} onChange={(e) => set("order", Number(e.target.value) || 0)} data-testid="category-order-input" /></div>
          </div>
          <div><Label className="mb-1.5">Description</Label><Textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} data-testid="category-description-input" /></div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={save.isPending} className="bg-brand text-white hover:bg-forest" data-testid="category-form-save">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminCategories() {
  const { data } = useQuery({ queryKey: ["admin", "categories"], queryFn: () => apiGet<Category[]>("/admin/categories") });
  const { del } = useCrud<Category, CategoryIn>("/admin/categories", "categories", ["categories"]);
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);
  return (
    <div className="space-y-6" data-testid="admin-categories">
      <AdminPageHeader title="Categories" sub="Product families shown as filters on the Products page. A category must be empty before deletion." testid="admin-categories"
        actions={<Button onClick={() => setEditing(null)} className="bg-brand text-white hover:bg-forest" data-testid="add-category-btn"><Plus className="h-4 w-4" /> Add category</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((c) => (
          <div key={c.id} className="overflow-hidden rounded-3xl border border-border bg-white" data-testid={`admin-category-${c.slug}`}>
            {c.image_url && <img src={c.image_url} alt="" className="aspect-[16/9] w-full object-cover" />}
            <div className="flex items-start justify-between gap-3 p-5">
              <div>
                <p className="text-xs font-semibold tracking-widest text-brand">{c.code}</p>
                <h3 className="font-heading text-lg font-bold text-forest">{c.name}</h3>
                <p className="text-xs text-muted-foreground">{c.product_count} products · /{c.slug}</p>
              </div>
              <div className="flex">
                <Button variant="ghost" size="icon-sm" onClick={() => setEditing(c)} aria-label={`Edit ${c.name}`} data-testid={`edit-category-${c.slug}`}><Pencil className="h-4 w-4" /></Button>
                <ConfirmDelete label={c.name} onConfirm={() => del.mutate(c.id)} testid={`delete-category-${c.slug}`} />
              </div>
            </div>
          </div>
        ))}
      </div>
      {editing !== undefined && <CategoryDialog editing={editing} onClose={() => setEditing(undefined)} />}
    </div>
  );
}

function LeaderDialog({ editing, onClose }: { editing: Leader | null; onClose: () => void }) {
  const [form, setForm] = useState<LeaderIn>(editing ? { name: editing.name, title: editing.title, bio: editing.bio, image_url: editing.image_url, order: editing.order } : { name: "", title: "", bio: "", image_url: "", order: 0 });
  const { save } = useCrud<Leader, LeaderIn>("/admin/leaders", "leaders", ["leaders"]);
  const set = <K extends keyof LeaderIn>(k: K, v: LeaderIn[K]) => setForm((f) => ({ ...f, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name is required");
    save.mutate({ id: editing?.id, body: form }, { onSuccess: onClose });
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl" data-testid="leader-form-dialog">
        <DialogHeader><DialogTitle>{editing ? "Edit profile" : "Add leader"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-5" data-testid="leader-form">
          <div className="sm:col-span-2"><ImageUpload value={form.image_url} onChange={(v) => set("image_url", v)} testid="leader-image-upload" aspect="aspect-[4/5]" /></div>
          <div className="space-y-4 sm:col-span-3">
            <div><Label className="mb-1.5">Name *</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} data-testid="leader-name-input" /></div>
            <div><Label className="mb-1.5">Title / role</Label><Input value={form.title} onChange={(e) => set("title", e.target.value)} data-testid="leader-title-input" /></div>
            <div><Label className="mb-1.5">Sort order</Label><Input type="number" value={form.order} onChange={(e) => set("order", Number(e.target.value) || 0)} data-testid="leader-order-input" /></div>
          </div>
          <div className="sm:col-span-5"><Label className="mb-1.5">Bio</Label><Textarea rows={4} value={form.bio} onChange={(e) => set("bio", e.target.value)} data-testid="leader-bio-input" /></div>
          <DialogFooter className="sm:col-span-5">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={save.isPending} className="bg-brand text-white hover:bg-forest" data-testid="leader-form-save">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AdminLeaders() {
  const { data } = useQuery({ queryKey: ["admin", "leaders"], queryFn: () => apiGet<Leader[]>("/leaders") });
  const { del } = useCrud<Leader, LeaderIn>("/admin/leaders", "leaders", ["leaders"]);
  const [editing, setEditing] = useState<Leader | null | undefined>(undefined);
  return (
    <div className="space-y-6" data-testid="admin-leaders">
      <AdminPageHeader title="Leadership" sub="Profiles shown on the About Us page." testid="admin-leaders"
        actions={<Button onClick={() => setEditing(null)} className="bg-brand text-white hover:bg-forest" data-testid="add-leader-btn"><Plus className="h-4 w-4" /> Add leader</Button>} />
      <div className="grid gap-4 md:grid-cols-3">
        {(data ?? []).map((l) => (
          <div key={l.id} className="rounded-3xl border border-border bg-white p-5" data-testid={`admin-leader-${l.id}`}>
            <div className="flex items-start gap-4">
              {l.image_url ? <img src={l.image_url} alt="" className="h-16 w-16 rounded-2xl object-cover" /> : <span className="grid h-16 w-16 place-items-center rounded-2xl bg-forest font-heading font-bold text-white">{initials(l.name)}</span>}
              <div className="min-w-0 flex-1">
                <h3 className="font-heading font-bold text-forest">{l.name}</h3>
                <p className="text-xs text-brand">{l.title}</p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => setEditing(l)} aria-label={`Edit ${l.name}`} data-testid={`edit-leader-${l.id}`}><Pencil className="h-4 w-4" /></Button>
              <ConfirmDelete label={l.name} onConfirm={() => del.mutate(l.id)} testid={`delete-leader-${l.id}`} />
            </div>
            <p className="mt-4 line-clamp-4 text-sm text-muted-foreground">{l.bio}</p>
          </div>
        ))}
      </div>
      {editing !== undefined && <LeaderDialog editing={editing} onClose={() => setEditing(undefined)} />}
    </div>
  );
}
