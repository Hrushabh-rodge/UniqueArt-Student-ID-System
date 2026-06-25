import { useState, useEffect, useMemo, Fragment } from 'react';
import { Printer, ChevronDown, CreditCard, Search, CheckSquare, Square, Building2, X, FileText } from 'lucide-react';
import { IDCard } from '../../components/cards';
import { CustomIDCard } from '../../components/cards';
import { getStudents, getOrgs } from '../../utils/storage';

// ── Helpers ──────────────────────────────────────────────────────────────────

function getCardSides(student, org) {
  const tpl = student.snapshotTemplate || org?.customTemplate;
  if (tpl?.layout?.sides === 2) return 2;
  if (tpl?.layout?.sides === 1) return 1;
  if (!tpl) return 2; // Default standard is 2-sided
  return 1;
}

function chunk(arr, n) {
  const result = [];
  for (let i = 0; i < arr.length; i += n) result.push(arr.slice(i, i + n));
  return result;
}

function PrintCard({ student, org, side, template }) {
  const customTpl = student.snapshotTemplate || org?.customTemplate;
  if (customTpl) {
    return <CustomIDCard student={student} org={org} customTemplate={customTpl} interactive={false} forceSide={side} />;
  }
  return <IDCard student={student} org={org} template={template || org?.template || 'classic'} interactive={false} forceSide={side} />;
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
export default function IDCardsPage() {
  const [students, setStudents] = useState([]);
  const [orgs, setOrgs]         = useState([]);
  const [loading, setLoading]   = useState(true);

  const [selectedOrg, setSelectedOrg]     = useState('');
  const [classFilter, setClassFilter]     = useState('');
  const [divFilter, setDivFilter]         = useState('');
  const [searchQuery, setSearchQuery]     = useState('');
  const template = 'classic'; // Default fallback since selector is removed

  const [selectedIds, setSelectedIds]     = useState(new Set());
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [printMode, setPrintMode]         = useState('all');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [s, o] = await Promise.all([getStudents(), getOrgs()]);
        setStudents(Array.isArray(s) ? s : []);
        setOrgs(Array.isArray(o) ? o : []);
      } catch (err) {
        console.error('Failed to load ID cards:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered = useMemo(() => {
    return students.filter(s => {
      if (selectedOrg && s.orgId !== selectedOrg) return false;
      if (classFilter && s.className !== classFilter) return false;
      if (divFilter && s.division !== divFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const match =
          s.studentName?.toLowerCase().includes(q) ||
          s.rollNo?.toLowerCase().includes(q) ||
          s.idNumber?.toLowerCase().includes(q) ||
          s.contactNo?.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [students, selectedOrg, classFilter, divFilter, searchQuery]);

  const orgStudents = selectedOrg ? students.filter(s => s.orgId === selectedOrg) : students;
  const uniqueClasses   = [...new Set(orgStudents.map(s => s.className).filter(Boolean))].sort();
  const uniqueDivisions = [...new Set(orgStudents.map(s => s.division).filter(Boolean))].sort();

  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filtered.map(s => s.id)));
  };
  const allSelected = filtered.length > 0 && selectedIds.size === filtered.length;

  const openPrintPreview = (mode) => {
    setPrintMode(mode);
    setShowPrintPreview(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const printStudents = printMode === 'selected' ? filtered.filter(s => selectedIds.has(s.id)) : filtered;

  // Detect orientation from the first card to set global print page size
  const isLandscapeCard = useMemo(() => {
    if (!printStudents.length) return false;
    const s = printStudents[0];
    const org = orgs.find(o => o.id === s.orgId || o._id === s.orgId);
    const tpl = s.snapshotTemplate || org?.customTemplate;
    return tpl?.layout?.orientation === 'landscape';
  }, [printStudents, orgs]);

  const buildPrintPages = () => {
    if (printStudents.length === 0) return [];
    const twoSided = [];
    const oneSided = [];
    printStudents.forEach(s => {
      const org = orgs.find(o => o.id === s.orgId || o._id === s.orgId);
      if (getCardSides(s, org) === 2) twoSided.push(s);
      else oneSided.push(s);
    });

    const pages = [];
    chunk(twoSided, 5).forEach(group => pages.push({ type: 'two-sided', students: group }));
    chunk(oneSided, 10).forEach(group => pages.push({ type: 'one-sided', students: group }));
    return pages;
  };

  const printPages = showPrintPreview ? buildPrintPages() : [];
  const hasFilters = selectedOrg || classFilter || divFilter || searchQuery;
  const clearFilters = () => {
    setSelectedOrg(''); setClassFilter(''); setDivFilter(''); setSearchQuery(''); setSelectedIds(new Set());
  };

  // Render a single print page
  const renderPrintPage = (page, idx, isPreview = false) => {
    // Landscape native cards fit 2x5 on A4 Portrait.
    // Portrait native cards fit 5x2 on A4 Landscape.
    const isLand = isLandscapeCard; 

    const gridClasses = isLand 
      ? "grid grid-cols-2 grid-rows-5 gap-0 justify-items-center relative" // 2 cols, 5 rows
      : "grid grid-cols-5 grid-rows-2 gap-0 justify-items-center relative"; // 5 cols, 2 rows

    return (
      <div key={idx} className={isPreview ? "bg-white rounded-xl shadow-lg border border-slate-200 p-6 mx-auto w-full max-w-[1000px] mb-8 overflow-hidden" : "print-page"}>
        {isPreview && (
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4 text-center">
            Page {idx + 1} — {isLand ? 'A4 Portrait Setup' : 'A4 Landscape Setup'} ({page.type})
          </p>
        )}
        
        <div className={gridClasses} style={{ width: '100%', height: '100%' }}>
          {page.type === 'two-sided' && (
            <>
              {/* Fold line */}
              <div className={`absolute border-dashed border-slate-300 pointer-events-none ${isLand ? 'top-0 bottom-0 left-1/2 border-l-2 -translate-x-1/2' : 'left-0 right-0 top-1/2 border-t-2 -translate-y-1/2'}`} style={{ zIndex: 5 }}>
                {isPreview && <span className={`absolute bg-white px-1 text-[8px] text-slate-300 font-bold uppercase tracking-widest ${isLand ? 'top-4 left-1/2 -translate-x-1/2' : 'left-4 top-1/2 -translate-y-1/2'}`}>✂ Fold Here</span>}
              </div>

              {isLand ? (
                // Landscape native cards: Col 1 = Back, Col 2 = Front
                page.students.map(s => {
                  const org = orgs.find(o => o.id === s.orgId || o._id === s.orgId);
                  return (
                    <Fragment key={s.id}>
                      <div className="flex justify-center items-center w-full h-full transform scale-[0.98]"><PrintCard student={s} org={org} side="back" template={template} /></div>
                      <div className="flex justify-center items-center w-full h-full transform scale-[0.98]"><PrintCard student={s} org={org} side="front" template={template} /></div>
                    </Fragment>
                  );
                })
              ) : (
                // Portrait native cards: Row 1 = Fronts, Row 2 = Backs
                <>
                  {page.students.map(s => {
                    const org = orgs.find(o => o.id === s.orgId || o._id === s.orgId);
                    return <div key={`f-${s.id}`} className="flex justify-center items-center w-full h-full transform scale-[0.98]"><PrintCard student={s} org={org} side="front" template={template} /></div>;
                  })}
                  {page.students.map(s => {
                    const org = orgs.find(o => o.id === s.orgId || o._id === s.orgId);
                    return <div key={`b-${s.id}`} className="flex justify-center items-center w-full h-full transform scale-[0.98]"><PrintCard student={s} org={org} side="back" template={template} /></div>;
                  })}
                </>
              )}
            </>
          )}

          {page.type === 'one-sided' && (
            page.students.map(s => {
              const org = orgs.find(o => o.id === s.orgId || o._id === s.orgId);
              return <div key={s.id} className="flex justify-center items-center w-full h-full transform scale-[0.98]"><PrintCard student={s} org={org} side="front" template={template} /></div>;
            })
          )}
        </div>
      </div>
    );
  };

  if (showPrintPreview) {
    return (
      <>
        {/* Dynamic print styles for page orientation */}
        <style>{`
          @media print {
            @page { size: A4 ${isLandscapeCard ? 'portrait' : 'landscape'}; margin: 4mm; }
          }
        `}</style>
        
        <div className="no-print p-6 max-w-7xl mx-auto">
          {/* Header bar */}
          <div className="flex items-center justify-between mb-6 animate-fade-up">
            <div>
              <h1 className="text-2xl font-bold text-[#0F1F3D]" style={{ fontFamily: "'Playfair Display', serif" }}>
                Print Preview
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                {printStudents.length} student{printStudents.length !== 1 ? 's' : ''} · {printPages.length} page{printPages.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setShowPrintPreview(false)}
                className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all">
                <X size={14} /> Back to Cards
              </button>
              <button onClick={handlePrint}
                className="flex items-center gap-2 px-5 py-2.5 bg-[#0F1F3D] text-white rounded-xl text-sm font-bold hover:bg-[#1a2f52] transition-all shadow-md">
                <Printer size={15} /> Print Now
              </button>
            </div>
          </div>

          {/* Previews */}
          <div className="flex flex-col items-center animate-fade-up delay-1">
            {printPages.map((page, idx) => renderPrintPage(page, idx, true))}
            {printPages.length === 0 && (
              <div className="py-20 text-center bg-white rounded-xl border border-slate-100 w-full max-w-3xl">
                <FileText size={36} className="mx-auto text-slate-200 mb-3" />
                <p className="text-slate-400 text-sm">No cards to print.</p>
              </div>
            )}
          </div>
        </div>

        <div className="print-area">
          {printPages.map((page, idx) => renderPrintPage(page, idx, false))}
        </div>
      </>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // RENDER — Main Bulk Print Dashboard
  // ══════════════════════════════════════════════════════════════
  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6 animate-fade-up no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#0F1F3D]" style={{ fontFamily: "'Playfair Display', serif" }}>
            Bulk Print
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {filtered.length} card{filtered.length !== 1 ? 's' : ''}{selectedIds.size > 0 ? ` · ${selectedIds.size} selected` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {selectedIds.size > 0 && (
            <button onClick={() => openPrintPreview('selected')}
              className="flex items-center gap-2 px-4 py-2.5 border-2 border-[#c9a84c] text-[#0F1F3D] rounded-xl text-sm font-bold hover:bg-[#c9a84c]/10 transition-all">
              <Printer size={15} /> Print Selected ({selectedIds.size})
            </button>
          )}
          <button onClick={() => openPrintPreview('all')}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0F1F3D] text-white rounded-xl text-sm font-bold hover:bg-[#1a2f52] transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed">
            <Printer size={15} /> Print All ({filtered.length})
          </button>
        </div>
      </div>

      {/* ── Institution Picker ── */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 mb-5 animate-fade-up delay-1 no-print">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
          <Building2 size={12} className="inline mr-1.5 -mt-0.5" /> Select Institution
        </p>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => { setSelectedOrg(''); setClassFilter(''); setDivFilter(''); setSelectedIds(new Set()); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              !selectedOrg ? 'border-[#0F1F3D] bg-[#0F1F3D] text-white shadow-md' : 'border-slate-200 text-slate-500 hover:border-slate-400'
            }`}>
            All Institutions
          </button>
          {orgs.map(o => (
            <button key={o.id} onClick={() => { setSelectedOrg(o.id); setClassFilter(''); setDivFilter(''); setSelectedIds(new Set()); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                selectedOrg === o.id ? 'border-[#0F1F3D] bg-[#0F1F3D] text-white shadow-md' : 'border-slate-200 text-slate-500 hover:border-slate-400'
              }`}>
              {o.name}
            </button>
          ))}
        </div>
      </div>

      {/* ── Search & Filters ── */}
      <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 mb-5 animate-fade-up delay-2 no-print">
        <div className="flex flex-wrap gap-4 items-end">
          {/* Search */}
          <div className="flex-1 min-w-60">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              <Search size={10} className="inline mr-1 -mt-0.5" /> Search Student
            </p>
            <div className="relative">
              <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder="Name, Roll No, ID, Contact..."
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0F1F3D] transition-all" />
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500">
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {/* Class & Division */}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Class</p>
            <div className="relative">
              <select value={classFilter} onChange={e => setClassFilter(e.target.value)}
                className="appearance-none pl-3 pr-7 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 focus:outline-none focus:border-[#0F1F3D]">
                <option value="">All</option>
                {uniqueClasses.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Division</p>
            <div className="relative">
              <select value={divFilter} onChange={e => setDivFilter(e.target.value)}
                className="appearance-none pl-3 pr-7 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 focus:outline-none focus:border-[#0F1F3D]">
                <option value="">All</option>
                {uniqueDivisions.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Clear */}
          {hasFilters && (
            <button onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-2 text-xs text-slate-400 hover:text-red-500 transition-colors font-medium">
              <X size={12} /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* ── Select All Bar ── */}
      {filtered.length > 0 && (
        <div className="flex items-center gap-4 mb-4 animate-fade-up delay-3 no-print">
          <button onClick={toggleSelectAll}
            className="flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#0F1F3D] transition-colors">
            {allSelected ? <CheckSquare size={16} className="text-[#c9a84c]" /> : <Square size={16} />}
            {allSelected ? 'Deselect All' : 'Select All'}
          </button>
          <span className="text-xs text-slate-300">|</span>
          <p className="text-xs text-slate-400">{filtered.length} cards shown</p>
        </div>
      )}

      {/* ── Cards grid ── */}
      <div className="print-area">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 no-print">
            <div className="w-8 h-8 rounded-full border-2 border-[#0F1F3D] border-t-transparent animate-spin" />
            <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">Loading cards...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-xl border border-slate-100 no-print">
            <CreditCard size={36} className="mx-auto text-slate-200 mb-3" />
            <p className="text-slate-400 text-sm">
              {selectedOrg ? 'No students found in this institution.' : 'No cards to display. Select an institution or adjust filters.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            {filtered.map(student => {
              const org = orgs.find(o => o.id === student.orgId || o._id === student.orgId);
              const cardTemplate = selectedOrg ? (org?.template || template) : template;
              const isSelected = selectedIds.has(student.id);
              return (
                <div key={student.id}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all cursor-pointer ${
                    isSelected ? 'bg-blue-50/70 ring-2 ring-[#c9a84c] shadow-md' : 'hover:bg-white/60'
                  }`}
                  onClick={() => toggleSelect(student.id)}>
                  {/* Selection checkbox */}
                  <div className="w-full flex items-center justify-between no-print mb-1">
                    <div className="flex items-center gap-2">
                      {isSelected
                        ? <CheckSquare size={16} className="text-[#c9a84c]" />
                        : <Square size={16} className="text-slate-300" />
                      }
                      <span className="text-[11px] font-semibold text-slate-500 truncate max-w-[140px]">
                        {student.studentName}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">{student.rollNo}</span>
                  </div>

                  {/* Card */}
                  <div onClick={(e) => e.stopPropagation()}>
                    {student.snapshotTemplate ? (
                      <CustomIDCard student={student} org={org} customTemplate={student.snapshotTemplate} interactive={true} />
                    ) : org?.customTemplate ? (
                      <CustomIDCard student={student} org={org} customTemplate={org.customTemplate} interactive={true} />
                    ) : (
                      <IDCard student={student} org={org} template={cardTemplate} interactive={true} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
