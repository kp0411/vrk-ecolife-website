import { useRef, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { apiUpload, errorMessage } from "@/lib/api";
import type { EnquiryStatus, UploadResult } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AdminPageHeader({ title, sub, actions, testid }: { title: string; sub?: string; actions?: ReactNode; testid: string }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-forest" data-testid={`${testid}-title`}>{title}</h1>
        {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Uploads to cloud storage via /api/admin/uploads and returns the served URL; also accepts a pasted URL. */
export function ImageUpload({ value, onChange, testid, aspect = "aspect-[4/3]" }: { value: string; onChange: (url: string) => void; testid: string; aspect?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await apiUpload<UploadResult>("/admin/uploads", file);
      onChange(res.url);
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  };
  return (
    <div className="space-y-2" data-testid={testid}>
      <div className={cn("relative overflow-hidden rounded-2xl border border-dashed border-border bg-mist", aspect)}>
        {value ? (
          <>
            <img src={value} alt="Preview" className="h-full w-full object-cover" data-testid={`${testid}-preview`} />
            <button type="button" onClick={() => onChange("")} aria-label="Remove image" className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-forest shadow" data-testid={`${testid}-remove`}>
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <button type="button" onClick={() => ref.current?.click()} className="grid h-full w-full place-items-center text-sm text-muted-foreground" data-testid={`${testid}-empty`}>
            <span className="flex flex-col items-center gap-2"><ImagePlus className="h-7 w-7 text-brand" /> No image — click to upload</span>
          </button>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="h-6 w-6 animate-spin text-brand" /></div>}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={busy} data-testid={`${testid}-upload-btn`}>
          <ImagePlus className="h-4 w-4" /> {value ? "Replace" : "Upload"}
        </Button>
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="…or paste image URL" className="h-8 text-xs" data-testid={`${testid}-url-input`} />
      </div>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={(e) => void pick(e.target.files?.[0])} data-testid={`${testid}-file-input`} />
    </div>
  );
}

export function ConfirmDelete({ label, onConfirm, testid, pending }: { label: string; onConfirm: () => void; testid: string; pending?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="ghost" size="icon-sm" onClick={() => setOpen(true)} aria-label={`Delete ${label}`} data-testid={testid} className="text-destructive hover:bg-destructive/10">
        <Trash2 className="h-4 w-4" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent data-testid={`${testid}-dialog`}>
          <DialogHeader>
            <DialogTitle>Delete {label}?</DialogTitle>
            <DialogDescription>This permanently removes it from the website. This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" data-testid={`${testid}-cancel`} />}>Cancel</DialogClose>
            <Button variant="destructive" disabled={pending} onClick={() => { onConfirm(); setOpen(false); }} data-testid={`${testid}-confirm`}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: "New", in_review: "In review", contacted: "Contacted", approved: "Approved", rejected: "Rejected", closed: "Closed",
};
const STATUS_CLS: Record<EnquiryStatus, string> = {
  new: "bg-sun/15 text-[#A3560C]", in_review: "bg-sky-100 text-sky-800", contacted: "bg-mist text-forest",
  approved: "bg-brand/15 text-forest", rejected: "bg-red-100 text-red-800", closed: "bg-neutral-100 text-neutral-700",
};
export function StatusBadge({ status, testid }: { status: EnquiryStatus; testid?: string }) {
  return <Badge className={cn("border-0 font-semibold", STATUS_CLS[status])} data-testid={testid}>{STATUS_LABELS[status]}</Badge>;
}

export const toLines = (list: string[]) => list.join("\n");
export const fromLines = (text: string) => text.split("\n").map((s) => s.trim()).filter(Boolean);
export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
