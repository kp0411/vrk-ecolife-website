import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Eye, FileSpreadsheet, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiDelete, apiDownload, apiGet, apiPatch, errorMessage } from "@/lib/api";
import { telHref, waHref } from "@/lib/site";
import type { ContactEnquiry, DealerApplication, EnquiryStatus, MapUpdate, StatusUpdate } from "@/lib/types";
import { AdminPageHeader, ConfirmDelete, STATUS_LABELS, StatusBadge, fmtDate } from "@/pages/admin/shared";

type Kind = "dealers" | "enquiries";
type Row = DealerApplication | ContactEnquiry;
const isDealer = (r: Row): r is DealerApplication => "firm_name" in r;
const STATUSES = Object.keys(STATUS_LABELS) as EnquiryStatus[];

/** Dealer locator controls: approved dealers are placed by town automatically; staff can hide or move the pin. */
function MapControls({ row }: { row: DealerApplication }) {
  const qc = useQueryClient();
  const [show, setShow] = useState(row.show_on_map);
  const [lat, setLat] = useState(row.lat?.toString() ?? "");
  const [lng, setLng] = useState(row.lng?.toString() ?? "");
  const save = useMutation({
    mutationFn: (body: MapUpdate) => apiPatch<DealerApplication>(`/admin/dealers/${row.id}/map`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "dealers"] });
      qc.invalidateQueries({ queryKey: ["dealer-locations"] });
      toast.success("Map settings saved");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const num = (v: string) => (v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v));
  return (
    <div className="space-y-3 rounded-2xl bg-mist p-4" data-testid="detail-map-controls">
      <p className="flex items-center gap-2 text-sm font-semibold text-forest"><MapPin className="h-4 w-4 text-brand" /> Dealer locator map</p>
      <p className="text-xs text-muted-foreground">
        {row.status === "approved"
          ? row.lat == null ? "Approved, but the town could not be located automatically — enter coordinates below." : "Shown on the public Find a Dealer map while ticked."
          : "Appears on the public map automatically once approved (placed by town)."}
      </p>
      <label className="flex items-center gap-2 text-sm"><Checkbox checked={show} onCheckedChange={(v) => setShow(!!v)} data-testid="detail-show-on-map" /> Show on map</label>
      <div className="grid gap-3 sm:grid-cols-3">
        <Input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="Latitude" data-testid="detail-lat-input" />
        <Input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="Longitude" data-testid="detail-lng-input" />
        <Button variant="outline" disabled={save.isPending} onClick={() => save.mutate({ show_on_map: show, lat: num(lat), lng: num(lng) })} data-testid="detail-map-save">Save map</Button>
      </div>
    </div>
  );
}

function DetailDialog({ row, kind, onClose }: { row: Row; kind: Kind; onClose: () => void }) {
  const qc = useQueryClient();
  const [status, setStatus] = useState<EnquiryStatus>(row.status);
  const [notes, setNotes] = useState(row.notes);
  const save = useMutation({
    mutationFn: (body: StatusUpdate) => apiPatch<Row>(`/admin/${kind}/${row.id}/status`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", kind] });
      qc.invalidateQueries({ queryKey: ["admin", "stats"] });
      qc.invalidateQueries({ queryKey: ["dealer-locations"] });
      toast.success("Updated");
      onClose();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const fields: [string, string][] = isDealer(row)
    ? [["Full name", row.full_name], ["Mobile", row.mobile], ["Email", row.email], ["Firm", row.firm_name], ["Business type", row.business_type],
       ["Interested category", row.product_category], ["State", row.state], ["District", row.district], ["City", row.city], ["Message", row.message || "—"]]
    : [["Name", row.name], ["Mobile", row.mobile], ["Email", row.email || "—"], ["Subject", row.subject || "—"], ["Product", row.product || "—"], ["Message", row.message]];
  const name = isDealer(row) ? row.full_name : row.name;

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl" data-testid="submission-detail-dialog">
        <DialogHeader><DialogTitle>{name}</DialogTitle></DialogHeader>
        <p className="text-xs text-muted-foreground">Received {fmtDate(row.created_at)} · Ref {row.id.slice(0, 8).toUpperCase()}</p>
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {fields.map(([k, v]) => (
            <div key={k} className={k === "Message" ? "sm:col-span-2" : ""}>
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{k}</dt>
              <dd className="mt-0.5 text-sm whitespace-pre-line text-forest">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2">
          <a href={telHref(row.mobile)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm" data-testid="detail-call"><Phone className="h-3.5 w-3.5" /> Call</a>
          <a href={waHref(row.mobile.length === 10 ? `91${row.mobile}` : row.mobile, `Hello ${name}, this is VRK Ecolife.`)} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm" data-testid="detail-whatsapp"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp</a>
          {row.email && <a href={`mailto:${row.email}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-sm" data-testid="detail-email"><Mail className="h-3.5 w-3.5" /> Email</a>}
        </div>
        <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-3">
          <div>
            <Label className="mb-1.5">Status</Label>
            <Select value={status} onValueChange={(v: string) => setStatus(v as EnquiryStatus)}>
              <SelectTrigger className="w-full" data-testid="detail-status-select"><SelectValue>{(v: unknown) => STATUS_LABELS[v as EnquiryStatus]}</SelectValue></SelectTrigger>
              <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s} data-testid={`detail-status-option-${s}`}>{STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <Label className="mb-1.5">Internal notes</Label>
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} data-testid="detail-notes-input" />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button className="bg-brand text-white hover:bg-forest" disabled={save.isPending} onClick={() => save.mutate({ status, notes })} data-testid="detail-save-btn">Save changes</Button>
        </div>
        {isDealer(row) && <MapControls row={row} />}
      </DialogContent>
    </Dialog>
  );
}

export default function AdminSubmissions({ kind }: { kind: Kind }) {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<Row | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ["admin", kind],
    queryFn: () => apiGet<Row[]>(kind === "dealers" ? "/admin/dealers" : "/admin/enquiries"),
  });
  const del = useMutation({
    mutationFn: (id: string) => apiDelete<void>(`/admin/${kind}/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", kind] }); qc.invalidateQueries({ queryKey: ["admin", "stats"] }); toast.success("Deleted"); },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const exportAs = async (format: "csv" | "xlsx") => {
    try {
      await apiDownload(`/admin/export/${kind}?format=${format}`, `vrk-${kind}.${format}`);
    } catch (err) {
      toast.error(errorMessage(err, "Export failed"));
    }
  };
  const rows = (data ?? []).filter((r) => filter === "all" || r.status === filter);
  const title = kind === "dealers" ? "Dealer Applications" : "Customer Enquiries";

  return (
    <div className="space-y-6" data-testid={`admin-${kind}`}>
      <AdminPageHeader
        title={title}
        sub={`${data?.length ?? 0} total submissions from the website.`}
        testid={`admin-${kind}`}
        actions={
          <>
            <Button variant="outline" onClick={() => void exportAs("csv")} data-testid={`export-${kind}-csv`}><Download className="h-4 w-4" /> CSV</Button>
            <Button variant="outline" onClick={() => void exportAs("xlsx")} data-testid={`export-${kind}-xlsx`}><FileSpreadsheet className="h-4 w-4" /> Excel</Button>
          </>
        }
      />
      <div className="flex flex-wrap gap-2" role="tablist">
        {["all", ...STATUSES].map((s) => (
          <button key={s} type="button" role="tab" aria-selected={filter === s} onClick={() => setFilter(s)} data-testid={`${kind}-filter-${s}`}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${filter === s ? "border-brand bg-brand text-white" : "border-border bg-white text-forest hover:border-brand/40"}`}>
            {s === "all" ? "All" : STATUS_LABELS[s as EnquiryStatus]} ({s === "all" ? data?.length ?? 0 : (data ?? []).filter((r) => r.status === s).length})
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-3xl border border-border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Received</TableHead><TableHead>Name</TableHead><TableHead>Contact</TableHead>
              <TableHead>{kind === "dealers" ? "Firm / Location" : "Product / Subject"}</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} data-testid={`${kind}-row-${r.id}`}>
                <TableCell className="text-xs whitespace-nowrap text-muted-foreground">{fmtDate(r.created_at)}</TableCell>
                <TableCell className="font-semibold text-forest">{isDealer(r) ? r.full_name : r.name}</TableCell>
                <TableCell className="text-sm"><a href={telHref(r.mobile)} className="block hover:text-brand">{r.mobile}</a><span className="text-xs text-muted-foreground">{r.email}</span></TableCell>
                <TableCell className="max-w-64 truncate text-sm">{isDealer(r) ? `${r.firm_name} · ${r.city}, ${r.state}` : r.product || r.subject || r.message}</TableCell>
                <TableCell><StatusBadge status={r.status} testid={`${kind}-status-${r.id}`} /></TableCell>
                <TableCell className="text-right whitespace-nowrap">
                  <Button variant="ghost" size="icon-sm" onClick={() => setOpen(r)} aria-label="View details" data-testid={`view-${kind}-${r.id}`}><Eye className="h-4 w-4" /></Button>
                  <ConfirmDelete label="this submission" onConfirm={() => del.mutate(r.id)} testid={`delete-${kind}-${r.id}`} />
                </TableCell>
              </TableRow>
            ))}
            {!isLoading && rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-12 text-center text-muted-foreground" data-testid={`${kind}-empty`}>No submissions yet.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      {open && <DetailDialog row={open} kind={kind} onClose={() => setOpen(null)} />}
    </div>
  );
}
