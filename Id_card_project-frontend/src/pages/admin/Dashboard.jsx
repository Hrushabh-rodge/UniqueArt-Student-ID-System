import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Link2, Plus } from 'lucide-react';
import { useStudents } from '../../hooks/useStudents';
import { IDCardModal } from '../../components/modals';
import { Spinner, PageHeader } from '../../components/ui';
import { StatsCard, FilterBar, StudentTable } from '../../components/dashboard';

export default function Dashboard() {
  const { students, orgs, loading, remove } = useStudents();
  const [search, setSearch] = useState('');
  const [orgFilter, setOrgFilter] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [divFilter, setDivFilter] = useState('');
  const [viewStudent, setViewStudent] = useState(null);
  const [page, setPage] = useState(1);

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    return (
      (!q || s.studentName?.toLowerCase().includes(q) || s.rollNo?.toLowerCase().includes(q) || s.idNumber?.toLowerCase().includes(q)) &&
      (!orgFilter || s.orgId === orgFilter || s.orgId?.toString() === orgFilter) &&
      (!classFilter || s.className === classFilter) &&
      (!divFilter || s.division === divFilter)
    );
  });

  const pending = students.filter(s => s.status === 'pending').length;

  const stats = [
    { label: 'Total Students',    value: students.length,                               sub: '+12%',     subColor: '#22c55e', icon: '👥', border: '#f97316' },
    { label: 'Institutions',      value: orgs.length,                                   sub: '+8%',      subColor: '#22c55e', icon: '🏛️', border: '#22c55e' },
    { label: 'IDs Generated',     value: students.filter(s => s.status === 'active').length, sub: 'This week', subColor: '#64748b', icon: '🪪', border: '#3b82f6' },
    { label: 'Awaiting Approval', value: pending,                                        sub: 'Pending',  subColor: '#f59e0b', icon: '⏳', border: '#c9a84c' },
  ];

  const clearFilters = () => { setSearch(''); setOrgFilter(''); setClassFilter(''); setDivFilter(''); setPage(1); };
  const hasFilters = search || orgFilter || classFilter || divFilter;
  const uniqueClasses = [...new Set(students.map(s => s.className).filter(Boolean))];
  const uniqueDivisions = [...new Set(students.map(s => s.division).filter(Boolean))];

  return (
    <div className="p-7 max-w-7xl mx-auto">
      <PageHeader
        title="Dashboard"
        subtitle="Overview of all registered students"
        actions={
          <>
            <Link to="/admin/generate-links"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold border border-slate-200 bg-white text-[#1e2a4a] hover:bg-slate-50 transition-all">
              <Link2 size={14} /> New Link
            </Link>
            <Link to="/admin/organizations"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold text-[#1e2a4a] transition-all"
              style={{ background: '#c9a84c' }}>
              <Plus size={14} /> Add Institution
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        {stats.map((s) => (
          <StatsCard key={s.label} {...s} border={s.border} />
        ))}
      </div>

      <FilterBar
        search={search} setSearch={setSearch}
        orgFilter={orgFilter} setOrgFilter={setOrgFilter}
        classFilter={classFilter} setClassFilter={setClassFilter}
        divFilter={divFilter} setDivFilter={setDivFilter}
        orgs={orgs}
        uniqueClasses={uniqueClasses}
        uniqueDivisions={uniqueDivisions}
        onClear={clearFilters}
        hasFilters={hasFilters}
      />

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden animate-fade-up delay-3">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h2 className="font-bold text-[#1e2a4a] text-base" style={{ fontFamily: "'Playfair Display',serif" }}>
              Registered Students
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Showing {filtered.length} students</p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-500 hover:bg-slate-50 transition-all">
              📊 Export CSV
            </button>
          </div>
        </div>

        {loading ? <Spinner text="Loading data..." /> : <StudentTable students={filtered} onView={setViewStudent} onDelete={remove} page={page} setPage={setPage} />}
      </div>

      {viewStudent && <IDCardModal student={viewStudent} onClose={() => setViewStudent(null)} orgs={orgs} />}
    </div>
  );
}
