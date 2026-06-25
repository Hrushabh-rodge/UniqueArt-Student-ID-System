import { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import Modal from '../ui/Modal';
import { TEMPLATE_OPTIONS } from '../cards';
import { saveOrg } from '../../utils/storage';
import { ACADEMIC_YEARS, ORG_TYPES } from '../../utils/constants';

export default function GenerateLinkModal({ onClose, onCreated }) {
  const [form, setForm] = useState({ name: '', type: '', academicYear: '2025 – 2026', expiry: '', template: 'classic' });
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.type) return;
    const org = await saveOrg({ ...form, address: '' });
    setCreated(org);
    onCreated?.();
  };

  const link = created ? `${window.location.origin}/form/${created.token}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal title="Generate Registration Link" onClose={onClose} maxWidth="max-w-lg">
      {created ? (
        <div className="p-6 text-center">
          <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <Check size={24} className="text-green-600" />
          </div>
          <h3 className="font-bold text-[#1e2a4a] text-lg mb-1">{created.name}</h3>
          <p className="text-slate-400 text-sm mb-5">Registration link generated successfully!</p>
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 mb-4">
            <code className="flex-1 text-xs text-slate-600 truncate font-mono">{link}</code>
            <button onClick={copyLink} className="flex-shrink-0 p-1.5 rounded-lg hover:bg-slate-200 transition-all">
              {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} className="text-slate-400" />}
            </button>
            <a href={`/form/${created.token}`} target="_blank" rel="noreferrer"
              className="flex-shrink-0 p-1.5 rounded-lg hover:bg-slate-200 transition-all">
              <ExternalLink size={13} className="text-slate-400" />
            </a>
          </div>
          <button onClick={onClose} className="w-full py-2.5 rounded-xl text-sm font-bold text-[#1e2a4a]"
            style={{ background: '#c9a84c' }}>
            Done
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Institution Name *</label>
              <input name="name" value={form.name} onChange={handle} required
                placeholder="e.g. Springfield High School"
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] transition-all" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Institution Type</label>
              <select name="type" value={form.type} onChange={handle}
                className="w-full appearance-none px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a] text-slate-600">
                <option value="">Select type</option>
                {ORG_TYPES.map(t => <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Academic Year</label>
              <select name="academicYear" value={form.academicYear} onChange={handle}
                className="w-full appearance-none px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a]">
                {ACADEMIC_YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Link Expiry</label>
              <input name="expiry" type="date" value={form.expiry} onChange={handle}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a]" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Card Template</label>
              <select name="template" value={form.template} onChange={handle}
                className="w-full appearance-none px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a]">
                {TEMPLATE_OPTIONS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>
          </div>
          <button type="submit"
            className="w-full py-3 rounded-xl text-sm font-bold text-[#1e2a4a] flex items-center justify-center gap-2"
            style={{ background: '#c9a84c' }}>
            ✦ Generate Unique Link
          </button>
        </form>
      )}
    </Modal>
  );
}
