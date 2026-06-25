import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link2 } from 'lucide-react';
import { saveOrg } from '../../utils/storage';
import { TEMPLATE_OPTIONS } from '../../components/cards';
import { PageHeader } from '../../components/ui';
import { ACADEMIC_YEARS, ORG_TYPES } from '../../utils/constants';

export default function GenerateLinks() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', type: '', academicYear: '2025 – 2026', expiry: '', template: 'classic' });
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.type) return;
    const org = await saveOrg({ ...form, address: '' });
    setCreated(org);
  };

  const link = created ? `${window.location.origin}/form/${created.token}` : '';
  const copyLink = () => { navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="p-7 max-w-2xl mx-auto">
      <PageHeader title="Generate Links" subtitle="Create a unique registration link for any institution" />
      <div className="bg-white rounded-2xl shadow-sm p-6 animate-fade-up delay-1">
        {created ? (
          <div className="text-center py-4">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <Link2 size={24} className="text-green-600" />
            </div>
            <h3 className="font-bold text-[#1e2a4a] text-lg mb-1">{created.name}</h3>
            <p className="text-slate-400 text-sm mb-5">Share this link with students to register</p>
            <div className="flex items-center gap-2 bg-slate-50 border rounded-xl px-4 py-3 mb-4 text-left">
              <code className="flex-1 text-xs text-slate-600 truncate font-mono">{link}</code>
              <button onClick={copyLink}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1e2a4a] transition-all"
                style={{ background: '#c9a84c' }}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="flex gap-3">
              <button onClick={() => navigate('/admin/organizations')}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50">
                View All Institutions
              </button>
              <button onClick={() => { setCreated(null); setForm({ name: '', type: '', academicYear: '2025 – 2026', expiry: '', template: 'classic' }); }}
                className="flex-1 py-2.5 rounded-xl text-sm font-bold text-[#1e2a4a]" style={{ background: '#c9a84c' }}>
                Create Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <h2 className="text-lg font-bold text-[#1e2a4a]" style={{ fontFamily: "'Playfair Display',serif" }}>
              Generate Registration Link
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Institution Name *</label>
                <input name="name" value={form.name} onChange={handle} required placeholder="e.g. Springfield High School"
                  className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a]" />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Institution Type</label>
                <select name="type" value={form.type} onChange={handle}
                  className="w-full appearance-none px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a] text-slate-600">
                  <option value="">Select type</option>
                  {ORG_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Academic Year</label>
                <select name="academicYear" value={form.academicYear} onChange={handle}
                  className="w-full appearance-none px-3 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a]">
                  {ACADEMIC_YEARS.map(y => <option key={y}>{y}</option>)}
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
      </div>
    </div>
  );
}
