import { X } from 'lucide-react';

export default function FilterBar({ search, setSearch, orgFilter, setOrgFilter, classFilter, setClassFilter, divFilter, setDivFilter, orgs, uniqueClasses, uniqueDivisions, onClear, hasFilters }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm mb-4 animate-fade-up delay-2">
      <div className="grid grid-cols-4 gap-3 items-end">
        <div className="col-span-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Search Student</label>
          <input value={search} onChange={e => { setSearch(e.target.value); }}
            placeholder="Name, Roll No, ID..."
            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] transition-all" 
          />
        </div>
        {[
          { label: 'Institution', val: orgFilter, setter: setOrgFilter, opts: orgs.map(o => ({ v: o._id || o.id, l: o.name })), placeholder: 'All Institutions' },
          { label: 'Class', val: classFilter, setter: setClassFilter, opts: uniqueClasses.map(c => ({ v: c, l: c })), placeholder: 'All Classes' },
          { label: 'Division', val: divFilter, setter: setDivFilter, opts: uniqueDivisions.map(d => ({ v: d, l: d })), placeholder: 'All Divisions' },
        ].map(({ label, val, setter, opts, placeholder }) => (
          <div key={label}>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">{label}</label>
            <div className="relative">
              <select value={val} onChange={e => { setter(e.target.value); }}
                className="w-full appearance-none px-3 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a] transition-all text-slate-600">
                <option value="">{placeholder}</option>
                {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs">▾</span>
            </div>
          </div>
        ))}
        {hasFilters && (
          <button onClick={onClear} className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors">
            <X size={12} /> Clear
          </button>
        )}
      </div>
    </div>
  );
}