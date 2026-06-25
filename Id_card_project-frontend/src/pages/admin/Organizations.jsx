import { useState } from 'react';
import { Copy, Check, ExternalLink, Building2, Plus, Edit, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOrgs } from '../../hooks/useOrgs';
import { TEMPLATE_OPTIONS } from '../../components/cards';
import { GenerateLinkModal } from '../../components/modals';
import { Spinner, PageHeader, EmptyState } from '../../components/ui';
import { regenerateOrgToken } from '../../utils/storage';

export default function Organizations() {
  const navigate = useNavigate();
  const { orgs, loading, reload, remove } = useOrgs();
  const [showModal, setShowModal] = useState(false);
  const [copied, setCopied] = useState(null);
  const [regenerating, setRegenerating] = useState(null);

  const handleCopy = (url, id) => {
    navigator.clipboard.writeText(url);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleRegenerate = async (id) => {
    if (!window.confirm('Generate a new registration link? The old link will stop working.')) return;
    setRegenerating(id);
    try {
      await regenerateOrgToken(id);
      reload();
    } catch {
      alert('Failed to regenerate link');
    }
    setRegenerating(null);
  };

  return (
    <div className="p-7 max-w-6xl mx-auto">
      <PageHeader
        title="Institutions"
        subtitle="Manage institutions and their registration links"
        actions={
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-[#1e2a4a]"
            style={{ background: '#c9a84c' }}>
            <Plus size={15} /> Add Institution
          </button>
        }
      />

      {loading ? (
        <Spinner text="Loading institutions..." />
      ) : orgs.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No institutions yet"
          action={
            <button onClick={() => setShowModal(true)}
              className="px-4 py-2 rounded-xl text-sm font-bold text-[#1e2a4a]" style={{ background: '#c9a84c' }}>
              <Plus size={13} className="inline mr-1" />Add First Institution
            </button>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {orgs.map(org => {
            const formUrl = `${window.location.origin}/form/${org.token}`;
            return (
              <div key={org.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-all animate-fade-up">
                <div className="h-1.5" style={{ background: 'linear-gradient(90deg, #1e2a4a, #c9a84c)' }} />
                <div className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-[#1e2a4a] text-sm">{org.name}</h3>
                      <p className="text-[11px] text-slate-400 capitalize mt-0.5">
                        {org.type} · {org.academicYear || '2025 – 2026'}
                      </p>
                    </div>
                    <button onClick={() => remove(org.id)}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all">
                      ✕
                    </button>
                  </div>
<div className="grid grid-cols-3 gap-3 mb-4 text-center">
                     {[
                       [org.studentCount || 0, 'Students'],
                       [org.expiry ? new Date(org.expiry).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : 'Never', org.expiry ? 'Expires' : 'Link'],
                       [TEMPLATE_OPTIONS.find(t => t.key === org.template)?.label || 'Classic', 'Template'],
                     ].map(([v, l]) => (
                       <div key={l} className="bg-slate-50 rounded-lg py-2">
                         <p className={`font-bold text-[#1e2a4a] text-sm truncate px-1 ${org.expiry && new Date(org.expiry) < new Date() ? 'text-red-500' : ''}`}>{v}</p>
                         <p className="text-[10px] text-slate-400">{l}</p>
                       </div>
                     ))}
                   </div>
                   <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                     <code className="flex-1 text-[11px] text-slate-400 truncate font-mono">/form/{org.token}</code>
                     <button onClick={() => handleCopy(formUrl, org.id)} className="p-1 rounded hover:bg-slate-200 transition-colors">
                       {copied === org.id ? <Check size={11} className="text-green-500" /> : <Copy size={11} className="text-slate-400" />}
                     </button>
                     <a href={`/form/${org.token}`} target="_blank" rel="noreferrer" className="p-1 rounded hover:bg-slate-200 transition-colors">
                       <ExternalLink size={11} className="text-slate-400" />
                     </a>
                     <button onClick={() => handleRegenerate(org.id)} disabled={regenerating === org.id} className="p-1 rounded hover:bg-slate-200 transition-colors" title="Regenerate Link">
                       <RefreshCw size={11} className={regenerating === org.id ? 'text-green-500 animate-spin' : 'text-slate-400'} />
                     </button>
                   </div>
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button onClick={() => navigate(`/admin/template-editor/${org.id}`)}
                      className="w-full py-2 rounded-lg text-xs font-bold text-[#1e2a4a] border border-slate-200 hover:bg-slate-50 flex items-center justify-center gap-2 transition-all">
                      <Edit size={12} /> Edit ID Template
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && <GenerateLinkModal onClose={() => setShowModal(false)} onCreated={reload} />}
    </div>
  );
}
