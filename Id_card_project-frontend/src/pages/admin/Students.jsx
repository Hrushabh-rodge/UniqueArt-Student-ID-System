import { useState } from 'react';
import { Search, Filter, Trash2, Users, ChevronDown, Edit2 } from 'lucide-react';
import { useStudents } from '../../hooks/useStudents';
import { Spinner, PageHeader, EmptyState } from '../../components/ui';
import StudentEditModal from '../../components/modals/StudentEditModal';

export default function Students() {
  const { students, orgs, loading, reload, remove } = useStudents();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ org: '', className: '', division: '' });
  const [editingStudent, setEditingStudent] = useState(null);

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val }));

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    return (
      (!q || s.studentName?.toLowerCase().includes(q) || s.rollNo?.toLowerCase().includes(q) || s.contactNo?.includes(q) || s.idNumber?.toLowerCase().includes(q)) &&
      (!filters.org || s.orgId === filters.org) &&
      (!filters.className || s.className === filters.className) &&
      (!filters.division || s.division === filters.division)
    );
  });

  const uniqueClasses = [...new Set(students.map(s => s.className).filter(Boolean))];
  const uniqueDivisions = [...new Set(students.map(s => s.division).filter(Boolean))];
  const activeFilterCount = Object.values(filters).filter(Boolean).length + (search ? 1 : 0);
  const clearFilters = () => { setFilters({ org: '', className: '', division: '' }); setSearch(''); };

  const handleSave = (updatedStudent) => {
    // Update the student in the list
    reload();
  };

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto">
      <PageHeader
        title="Students"
        subtitle={`${filtered.length} of ${students.length} records`}
      />

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 mb-5 animate-fade-up">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search name, roll no, ID..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0F1F3D] focus:ring-2 focus:ring-[#0F1F3D]/10" />
          </div>
          {[
            { val: filters.org, key: 'org', placeholder: 'All Organisations', opts: orgs.map(o => ({ v: o.id, l: o.name })) },
            { val: filters.className, key: 'className', placeholder: 'All Classes', opts: uniqueClasses.map(c => ({ v: c, l: c })) },
            { val: filters.division, key: 'division', placeholder: 'All Divisions', opts: uniqueDivisions.map(d => ({ v: d, l: d })) },
          ].map(({ val, key, placeholder, opts }) => (
            <div key={key} className="relative">
              <select value={val} onChange={e => setFilter(key, e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#0F1F3D] bg-white text-slate-600 min-w-36">
                <option value="">{placeholder}</option>
                {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          ))}
          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors">
              <Filter size={12} /> Clear ({activeFilterCount})
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden animate-fade-up">
        {loading ? (
          <Spinner text="Loading..." />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="No students found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {['Student', 'ID Number', 'Organisation', 'Class', 'Division', 'Roll No', 'Contact', 'Parent Contact', 'Date', ''].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        {s.photo ? (
                          <img src={s.photo} alt="photo" className="w-7 h-7 rounded-full object-cover flex-shrink-0" />
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-[#0F1F3D]/10 flex items-center justify-center text-xs font-bold text-[#0F1F3D] flex-shrink-0">
                            {s.studentName?.charAt(0) || 'S'}
                          </div>
                        )}
                        <span className="font-medium text-slate-800 whitespace-nowrap">{s.studentName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <code className="text-[11px] bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-600">{s.idNumber}</code>
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 max-w-36 truncate">{s.schoolCollegeName}</td>
                    <td className="px-4 py-2.5 text-slate-600 whitespace-nowrap">{s.className}</td>
                    <td className="px-4 py-2.5">
                      <span className="px-2 py-0.5 bg-[#0F1F3D]/8 text-[#0F1F3D] rounded-full text-[11px] font-medium">{s.division}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 font-mono text-xs">{s.rollNo}</td>
                    <td className="px-4 py-2.5 text-slate-500 text-xs whitespace-nowrap">{s.contactNo}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs whitespace-nowrap">{s.parentContactNo || '—'}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs whitespace-nowrap">
                      {new Date(s.submittedAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditingStudent(s)}
                          className="p-1.5 rounded opacity-0 group-hover:opacity-100 text-slate-300 hover:text-[#0F1F3D] hover:bg-slate-100 transition-all">
                          <Edit2 size={13} />
                        </button>
                        <button onClick={() => remove(s.id)}
                          className="p-1.5 rounded opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingStudent && (
        <StudentEditModal
          student={editingStudent}
          org={orgs.find(o => o.id === editingStudent.orgId || o._id === editingStudent.orgId)}
          onClose={() => setEditingStudent(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
