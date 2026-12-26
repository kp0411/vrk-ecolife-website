import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiGet, apiPost, apiUpload, errorMessage } from "@/lib/api";
import type { ApplyResult, Draft, ImportJob } from "@/lib/types";

function DraftRow({ d, checked, onToggle }: { d: Draft; checked: boolean; onToggle: () => void }) {
  const filled = [
    d.description || d.short_description ? "description" : "",
    d.benefits.length ? `${d.benefits.length} benefits` : "",
    d.pack_sizes.length ? `packs: ${d.pack_sizes.join(", ")}` : "",
    d.dosage ? "dosage" : "",
    d.composition ? "composition" : "",
  ].filter(Boolean);
  return (
    <label className="flex cursor-pointer gap-3 rounded-2xl border border-border p-4 hover:bg-mist" data-testid={`import-draft-${d.slug}`}>
      <Checkbox checked={checked} onCheckedChange={onToggle} data-testid={`import-draft-${d.slug}-checkbox`} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-forest">{d.name}</p>
        <p className="mt-0.5 text-xs text-brand">{filled.join(" · ") || "No details found in the guide"}</p>
        {(d.short_description || d.description) && (
          <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{d.short_description || d.description}</p>
        )}
        {d.dosage && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground"><b>Dosage:</b> {d.dosage}</p>}
      </div>
    </label>
  );
}

/** Upload the Product Guide PDF → AI drafts specs per catalogue product → admin ticks which to apply. */
export default function GuideImportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const [jobId, setJobId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selected, setSelected] = useState<Set<string> | null>(null);
  const { data: job } = useQuery({
    queryKey: ["admin", "import", jobId],
    queryFn: () => apiGet<ImportJob>(`/admin/import-guide/${jobId}`),
    enabled: !!jobId,
    refetchInterval: (q) => (q.state.data?.status === "processing" ? 4000 : false),
  });
  const chosen = selected ?? new Set((job?.drafts ?? []).map((d) => d.slug));
  const apply = useMutation({
    mutationFn: () => apiPost<ApplyResult>(`/admin/import-guide/${jobId}/apply`, { slugs: [...chosen] }),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      qc.invalidateQueries({ queryKey: ["product"] });
      toast.success(`${r.updated} products updated from the guide`);
      onOpenChange(false);
      setJobId(null);
      setSelected(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const j = await apiUpload<ImportJob>("/admin/import-guide", file);
      setSelected(null);
      setJobId(j.id);
    } catch (err) {
      toast.error(errorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
    }
  };
  const toggle = (slug: string) => {
    const next = new Set(chosen);
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    setSelected(next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl" data-testid="guide-import-dialog">
        <DialogHeader>
          <DialogTitle>Import from Product Guide</DialogTitle>
          <DialogDescription>
            Upload the VRK Ecolife Product Guide (PDF). AI reads it and drafts each product's description, benefits, pack sizes, dosage and
            composition exactly as written. Review and tick the products to update — empty fields never overwrite existing data.
          </DialogDescription>
        </DialogHeader>
        {(!job || job.status === "failed") && (
          <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-border p-10 text-center hover:bg-mist" data-testid="guide-upload-zone">
            {uploading ? <Loader2 className="h-8 w-8 animate-spin text-brand" /> : <FileUp className="h-8 w-8 text-brand" />}
            <span className="font-semibold text-forest">{uploading ? "Uploading…" : "Choose Product Guide PDF"}</span>
            {job?.status === "failed" && <span className="text-sm text-destructive" data-testid="guide-import-error">{job.error}</span>}
            <input type="file" accept="application/pdf" hidden disabled={uploading} onChange={(e) => void pick(e.target.files?.[0])} data-testid="guide-file-input" />
          </label>
        )}
        {job?.status === "processing" && (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-mist p-10 text-center" data-testid="guide-import-processing">
            <Loader2 className="h-8 w-8 animate-spin text-brand" />
            <p className="font-semibold text-forest">Reading {job.filename}…</p>
            <p className="text-sm text-muted-foreground">This usually takes 1–3 minutes. You can keep this window open.</p>
          </div>
        )}
        {job && (job.status === "done" || job.status === "applied") && (
          <div className="space-y-3" data-testid="guide-import-results">
            <p className="flex items-center gap-2 text-sm font-semibold text-forest">
              <CheckCircle2 className="h-4 w-4 text-brand" /> {job.drafts.length} catalogue products found in the guide
            </p>
            {job.drafts.map((d) => <DraftRow key={d.slug} d={d} checked={chosen.has(d.slug)} onToggle={() => toggle(d.slug)} />)}
            {job.unmatched.length > 0 && (
              <p className="rounded-xl bg-sun/10 p-3 text-xs text-forest" data-testid="guide-import-unmatched">
                In the guide but not in your catalogue (add them manually if needed): {job.unmatched.join(", ")}
              </p>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          {job?.status === "done" && (
            <Button className="bg-brand text-white hover:bg-forest" disabled={apply.isPending || chosen.size === 0} onClick={() => apply.mutate()} data-testid="guide-apply-btn">
              Apply to {chosen.size} products
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
