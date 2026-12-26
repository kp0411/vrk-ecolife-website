import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, ExternalLink, FileUp, Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiDelete, apiGet, apiPost, apiPut, errorMessage } from "@/lib/api";
import { productImage } from "@/lib/site";
import type { Category, Product, ProductIn } from "@/lib/types";
import { AdminPageHeader, ConfirmDelete, ImageUpload, fromLines, toLines } from "@/pages/admin/shared";
import GuideImportDialog from "@/pages/admin/GuideImportDialog";

const blank = (category: string): ProductIn => ({
  name: "", slug: "", category_slug: category, short_description: "", description: "", benefits: [], pack_sizes: [],
  dosage: "", composition: "", image_url: "", featured: false, published: true, order: 0,
});

function ProductDialog({ open, onOpenChange, editing, categories }: { open: boolean; onOpenChange: (o: boolean) => void; editing: Product | null; categories: Category[] }) {
  const qc = useQueryClient();
  const [form, setForm] = useState<ProductIn>(() => (editing ? { ...editing } : blank(categories[0]?.slug ?? "")));
  const [benefits, setBenefits] = useState(toLines(form.benefits));
  const [packs, setPacks] = useState(toLines(form.pack_sizes));
  const save = useMutation({
    mutationFn: (body: ProductIn) => (editing ? apiPut<Product>(`/admin/products/${editing.id}`, body) : apiPost<Product>("/admin/products", body)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["categories"] });
      toast.success(editing ? "Product updated" : "Product added");
      onOpenChange(false);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const set = <K extends keyof ProductIn>(k: K, v: ProductIn[K]) => setForm((f) => ({ ...f, [k]: v }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Product name is required");
    save.mutate({ ...form, benefits: fromLines(benefits), pack_sizes: fromLines(packs) });
  };
  const catName = (v: string) => categories.find((c) => c.slug === v)?.name ?? v;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl" data-testid="product-form-dialog">
        <DialogHeader><DialogTitle>{editing ? `Edit ${editing.name}` : "Add product"}</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="grid gap-5 md:grid-cols-5" data-testid="product-form">
          <div className="space-y-4 md:col-span-2">
            <ImageUpload value={form.image_url} onChange={(v) => set("image_url", v)} testid="product-image-upload" aspect="aspect-square" />
            <p className="text-xs text-muted-foreground">Without an image, the category image is shown.</p>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.published} onCheckedChange={(v) => set("published", !!v)} data-testid="product-published-checkbox" /> Published on website</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.featured} onCheckedChange={(v) => set("featured", !!v)} data-testid="product-featured-checkbox" /> Featured on homepage</label>
            <div><Label className="mb-1.5">Sort order</Label><Input type="number" value={form.order} onChange={(e) => set("order", Number(e.target.value) || 0)} data-testid="product-order-input" /></div>
          </div>
          <div className="space-y-4 md:col-span-3">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label className="mb-1.5">Name *</Label><Input value={form.name} onChange={(e) => set("name", e.target.value)} data-testid="product-name-input" /></div>
              <div>
                <Label className="mb-1.5">Category *</Label>
                <Select value={form.category_slug} onValueChange={(v: string) => set("category_slug", v)}>
                  <SelectTrigger className="w-full" data-testid="product-category-select"><SelectValue>{(v: unknown) => catName(String(v ?? ""))}</SelectValue></SelectTrigger>
                  <SelectContent>{categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label className="mb-1.5">URL slug</Label><Input value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="auto from name" data-testid="product-slug-input" /></div>
            <div><Label className="mb-1.5">Short description</Label><Input value={form.short_description} onChange={(e) => set("short_description", e.target.value)} data-testid="product-short-input" /></div>
            <div><Label className="mb-1.5">Full description</Label><Textarea rows={4} value={form.description} onChange={(e) => set("description", e.target.value)} data-testid="product-description-input" /></div>
            <div><Label className="mb-1.5">Key benefits (one per line)</Label><Textarea rows={3} value={benefits} onChange={(e) => setBenefits(e.target.value)} data-testid="product-benefits-input" /></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label className="mb-1.5">Pack sizes (one per line)</Label><Textarea rows={3} value={packs} onChange={(e) => setPacks(e.target.value)} placeholder={"1 Kg\n5 Kg"} data-testid="product-packs-input" /></div>
              <div><Label className="mb-1.5">Application dosage</Label><Textarea rows={3} value={form.dosage} onChange={(e) => set("dosage", e.target.value)} data-testid="product-dosage-input" /></div>
            </div>
            <div><Label className="mb-1.5">Composition</Label><Input value={form.composition} onChange={(e) => set("composition", e.target.value)} data-testid="product-composition-input" /></div>
          </div>
          <DialogFooter className="md:col-span-5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="product-form-cancel">Cancel</Button>
            <Button type="submit" disabled={save.isPending} className="bg-brand text-white hover:bg-forest" data-testid="product-form-save">{save.isPending ? "Saving…" : "Save product"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function AdminProducts() {
  const qc = useQueryClient();
  const { data: products } = useQuery({ queryKey: ["admin", "products"], queryFn: () => apiGet<Product[]>("/admin/products") });
  const { data: categories = [] } = useQuery({ queryKey: ["admin", "categories"], queryFn: () => apiGet<Category[]>("/admin/categories") });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [importOpen, setImportOpen] = useState(false);
  const [dialog, setDialog] = useState<{ open: boolean; editing: Product | null; key: number }>({ open: false, editing: null, key: 0 });
  const del = useMutation({
    mutationFn: (id: string) => apiDelete<void>(`/admin/products/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const rows = useMemo(
    () => (products ?? []).filter((p) => (cat === "all" || p.category_slug === cat) && p.name.toLowerCase().includes(q.toLowerCase())),
    [products, q, cat],
  );
  const incomplete = (p: Product) => !p.description && !p.short_description;

  return (
    <div className="space-y-6" data-testid="admin-products">
      <AdminPageHeader
        title="Products"
        sub={`${products?.length ?? 0} products. Items marked "Needs details" have no description yet.`}
        testid="admin-products"
        actions={<>
          <Button variant="outline" onClick={() => setImportOpen(true)} data-testid="import-guide-btn"><FileUp className="h-4 w-4" /> Import from Product Guide</Button>
          <Button onClick={() => setDialog({ open: true, editing: null, key: Date.now() })} className="bg-brand text-white hover:bg-forest" data-testid="add-product-btn"><Plus className="h-4 w-4" /> Add product</Button>
        </>}
      />
      <GuideImportDialog open={importOpen} onOpenChange={setImportOpen} />
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="bg-white pl-9" data-testid="admin-products-search" />
        </div>
        <Select value={cat} onValueChange={(v: string) => setCat(v)}>
          <SelectTrigger className="w-full bg-white sm:w-64" data-testid="admin-products-category-filter">
            <SelectValue>{(v: unknown) => (v === "all" ? "All categories" : categories.find((c) => c.slug === v)?.name)}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="overflow-hidden rounded-3xl border border-border bg-white">
        <Table>
          <TableHeader>
            <TableRow><TableHead className="w-16" /><TableHead>Name</TableHead><TableHead>Category</TableHead><TableHead>Packs</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((p) => (
              <TableRow key={p.id} data-testid={`admin-product-row-${p.slug}`}>
                <TableCell><img src={productImage(p, categories)} alt="" className="h-11 w-11 rounded-lg object-cover" /></TableCell>
                <TableCell>
                  <p className="font-semibold text-forest">{p.name}</p>
                  {incomplete(p) && <span className="inline-flex items-center gap-1 text-xs text-[#A3560C]"><AlertTriangle className="h-3 w-3" /> Needs details</span>}
                </TableCell>
                <TableCell className="text-sm">{categories.find((c) => c.slug === p.category_slug)?.name ?? p.category_slug}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{p.pack_sizes.join(", ") || "—"}</TableCell>
                <TableCell className="space-x-1">
                  <Badge variant={p.published ? "default" : "outline"} className={p.published ? "bg-brand/15 text-forest" : ""}>{p.published ? "Published" : "Hidden"}</Badge>
                  {p.featured && <Badge className="bg-sun/15 text-[#A3560C]">Featured</Badge>}
                </TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Link to={`/products/${p.slug}`} target="_blank" className="inline-grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-mist" aria-label="View on site" data-testid={`view-product-${p.slug}`}><ExternalLink className="h-4 w-4" /></Link>
                  <Button variant="ghost" size="icon-sm" onClick={() => setDialog({ open: true, editing: p, key: Date.now() })} aria-label={`Edit ${p.name}`} data-testid={`edit-product-${p.slug}`}><Pencil className="h-4 w-4" /></Button>
                  <ConfirmDelete label={p.name} onConfirm={() => del.mutate(p.id)} testid={`delete-product-${p.slug}`} pending={del.isPending} />
                </TableCell>
              </TableRow>
            ))}
            {products && rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">No products match.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      {dialog.open && categories.length > 0 && (
        <ProductDialog key={dialog.key} open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} editing={dialog.editing} categories={categories} />
      )}
    </div>
  );
}
