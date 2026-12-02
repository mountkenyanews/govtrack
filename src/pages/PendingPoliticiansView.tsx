import React, { useEffect, useState } from "react";
import { CheckCircle, Clock, ImagePlus, Loader2, RefreshCw, Save, Trash2, Users } from "lucide-react";
import { api } from "../utils/api";
import { getProxiedImageUrl } from "../components/Shared";

type PendingPolitician = {
  id: number;
  full_name: string;
  photo_url: string;
  title: string;
  country: string;
  party: string;
  party_color: string;
  office: string;
  bio: string;
  date_of_birth: string;
  created_at?: string;
};

interface Props {
  onApproved: () => void;
}

export const PendingPoliticiansView: React.FC<Props> = ({ onApproved }) => {
  const [items, setItems] = useState<PendingPolitician[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [uploadingId, setUploadingId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const rows = await api.getPendingPoliticians();
      setItems(Array.isArray(rows) ? [...rows].sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()) : []);
      setMessage("");
    } catch (error: any) {
      setMessage(error.message || "Could not load the review queue.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const change = (id: number, field: keyof PendingPolitician, value: string) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const save = async (item: PendingPolitician) => {
    setBusyId(item.id);
    try {
      const updated = await api.updatePendingPolitician(item.id, item);
      setItems(prev => prev.map(row => row.id === item.id ? updated : row));
      setMessage(`Saved changes for ${item.full_name}.`);
    } catch (error: any) {
      setMessage(error.message || "Could not save changes.");
    } finally {
      setBusyId(null);
    }
  };

  const uploadPhoto = async (id: number, file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Please choose an image file.");
      return;
    }
    setUploadingId(id);
    try {
      const url = await api.uploadFile(file);
      change(id, "photo_url", url);
      setMessage("Photo uploaded. Save the profile to keep the change.");
    } catch (error: any) {
      setMessage(error.message || "Photo upload failed.");
    } finally {
      setUploadingId(null);
    }
  };

  const approve = async (item: PendingPolitician) => {
    if (!item.photo_url?.trim() || /(ui-avatars\.com|Profile_avatar_placeholder|placeholder)/i.test(item.photo_url)) {
      setMessage(`Replace the placeholder with a real photograph for ${item.full_name} before approving.`);
      return;
    }
    if (!window.confirm(`Approve ${item.full_name} and publish the profile in the public Politicians Directory?`)) return;
    setBusyId(item.id);
    try {
      await api.updatePendingPolitician(item.id, item);
      await api.approvePendingPolitician(item.id);
      setItems(prev => prev.filter(row => row.id !== item.id));
      setMessage(`${item.full_name} is now approved and published.`);
      onApproved();
    } catch (error: any) {
      setMessage(error.message || "Could not approve this politician.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (item: PendingPolitician) => {
    if (!window.confirm(`Remove ${item.full_name} from the pending review queue?`)) return;
    setBusyId(item.id);
    try {
      await api.deletePendingPolitician(item.id);
      setItems(prev => prev.filter(row => row.id !== item.id));
      setMessage(`${item.full_name} removed from the queue.`);
    } catch (error: any) {
      setMessage(error.message || "Could not remove this entry.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-900 flex items-center gap-2"><Clock className="w-4 h-4 text-amber-600" /> Recently Added — Awaiting Approval</h2>
          <p className="text-xs text-slate-600 mt-1">These profiles are private drafts. Edit details and photographs, then approve each one to publish it.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white border border-amber-200 px-3 py-1 text-xs font-black text-amber-800">{items.length} pending</span>
          <button onClick={load} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:bg-slate-50" title="Refresh queue"><RefreshCw className="w-4 h-4" /></button>
        </div>
      </div>

      {message && <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">{message}</div>}

      {loading ? (
        <div className="py-14 text-center text-sm text-slate-500"><Loader2 className="w-5 h-5 animate-spin inline mr-2" />Loading pending profiles…</div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <Users className="w-9 h-9 mx-auto text-slate-300 mb-3" />
          <p className="font-bold text-slate-700">No politicians awaiting review</p>
          <p className="text-xs text-slate-500 mt-1">New mass imports will appear here and stay unpublished until approved.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(item => (
            <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-[150px_1fr] gap-5">
                <div className="space-y-2">
                  <div className="aspect-square w-full max-w-[150px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {item.photo_url ? <img src={getProxiedImageUrl(item.photo_url)} alt={item.full_name} className="w-full h-full object-cover" onError={e => { e.currentTarget.style.opacity = "0.25"; }} /> : <div className="h-full flex items-center justify-center text-xs text-slate-400">No photo</div>}
                  </div>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    {uploadingId === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
                    Replace photo
                    <input type="file" accept="image/*" className="hidden" disabled={uploadingId === item.id} onChange={e => uploadPhoto(item.id, e.target.files?.[0])} />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:col-span-2">Full name
                    <input value={item.full_name} onChange={e => change(item.id, "full_name", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Title
                    <input value={item.title || ""} onChange={e => change(item.id, "title", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Office / Position
                    <input value={item.office || ""} onChange={e => change(item.id, "office", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Country
                    <input value={item.country || ""} onChange={e => change(item.id, "country", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Party
                    <input value={item.party || ""} onChange={e => change(item.id, "party", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Date of birth
                    <input type="date" value={item.date_of_birth || ""} onChange={e => change(item.id, "date_of_birth", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Party colour
                    <input type="color" value={item.party_color || "#3b82f6"} onChange={e => change(item.id, "party_color", e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white p-1" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:col-span-2">Photograph URL
                    <input value={item.photo_url || ""} onChange={e => change(item.id, "photo_url", e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900" placeholder="Paste a direct image URL or upload a photo above" />
                  </label>
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-500 sm:col-span-2">Biography
                    <textarea value={item.bio || ""} onChange={e => change(item.id, "bio", e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900" />
                  </label>
                  <div className="sm:col-span-2 flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-100">
                    <button onClick={() => remove(item)} disabled={busyId === item.id} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"><Trash2 className="w-3.5 h-3.5 inline mr-1" />Remove</button>
                    <button onClick={() => save(item)} disabled={busyId === item.id} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50">{busyId === item.id ? <Loader2 className="w-3.5 h-3.5 inline mr-1 animate-spin" /> : <Save className="w-3.5 h-3.5 inline mr-1" />}Save changes</button>
                    <button onClick={() => approve(item)} disabled={busyId === item.id} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700 disabled:opacity-50"><CheckCircle className="w-3.5 h-3.5 inline mr-1" />Approve & publish</button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
