import { Badge } from '../ui';
import { Trash2 } from 'lucide-react';

export default function StudentTable({ students, orgs, onView, onDelete, page, setPage }) {
  if (students.length === 0) {
    return <div className="py-16 text-center text-slate-400 text-sm">No students found</div>;
  }

  const PER_PAGE = 10;
  const totalPages = Math.ceil(students.length / PER_PAGE);
  const paginated = students.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100">
            <th className="w-10 px-4 py-3"><input type="checkbox" className="rounded" /></th>
            {['Student', 'Institution', 'Class', 'Division', 'Roll No.', 'Status', 'Actions'].map(h => (
              <th key={h} className="text-left px-3 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wide">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {paginated.map(s => {
            const initials = s.studentName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
            return (
              <tr key={s._id || s.id} className="hover:bg-slate-50/60 transition-colors group">
                <td className="px-4 py-3"><input type="checkbox" className="rounded" /></td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                      style={{ background: '#1e2a4a' }}>
                      {s.photo ? <img src={s.photo} className="w-full h-full object-cover rounded-xl" alt="" /> : initials}
                    </div>
                    <div>
                      <p className="font-semibold text-[#1e2a4a] text-xs">{s.studentName}</p>
                      <p className="text-[10px] text-slate-400">{s.idNumber}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3 text-xs text-slate-500 max-w-32 truncate">{s.schoolCollegeName}</td>
                <td className="px-3 py-3">
                  <Badge variant="slate">{s.className}</Badge>
                </td>
                <td className="px-3 py-3 text-xs text-slate-500">{s.division}</td>
                <td className="px-3 py-3 text-xs font-mono text-slate-500">{s.rollNo}</td>
                <td className="px-3 py-3">
                  <Badge variant={s.status === 'active' ? 'green' : 'amber'}>
                    {s.status === 'active' ? 'Active' : 'Pending'}
                  </Badge>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => onView(s)}
                      className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-500 transition-all" title="View ID">🪪</button>
                    <button onClick={() => onDelete(s._id || s.id)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-400 transition-all" title="Delete">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-slate-100">
          <p className="text-xs text-slate-400">Page {page} of {totalPages}</p>
          <div className="flex items-center gap-1">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-500 disabled:opacity-40 hover:bg-slate-50 transition-all">←</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold transition-all ${page === p ? 'text-[#1e2a4a] font-bold' : 'text-slate-400 hover:bg-slate-50'}`}
                style={page === p ? { background: '#c9a84c' } : {}}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-500 disabled:opacity-40 hover:bg-slate-50 transition-all">→</button>
          </div>
        </div>
      )}
    </>
  );
}