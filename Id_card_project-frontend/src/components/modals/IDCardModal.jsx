import { useState } from 'react';
import { Printer } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Modal from '../ui/Modal';
import { IDCard } from '../cards';
import { CustomIDCard } from '../cards';

export default function IDCardModal({ student, onClose, orgs }) {
  const org = orgs.find(o => o.id === student.orgId || o._id === student.orgId);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const containerEl = document.getElementById('hidden-pdf-render');
      if (!containerEl) return;
      const canvas = await html2canvas(containerEl, { scale: 2, useCORS: true, backgroundColor: null });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [canvas.width * 0.264583, canvas.height * 0.264583],
      });
      pdf.addImage(imgData, 'PNG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
      const defaultFileName = `${student.studentName.replace(/\s+/g, '_')}_ID_Card.pdf`;
      if (window.showSaveFilePicker) {
        try {
          const handle = await window.showSaveFilePicker({ suggestedName: defaultFileName, types: [{ description: 'PDF Document', accept: { 'application/pdf': ['.pdf'] } }] });
          const writable = await handle.createWritable();
          await writable.write(pdf.output('blob'));
          await writable.close();
        } catch (err) {
          if (err.name !== 'AbortError') pdf.save(defaultFileName);
        }
      } else {
        pdf.save(defaultFileName);
      }
    } catch {
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const renderCard = (forceSide) => {
    if (student.snapshotTemplate) return <CustomIDCard student={student} org={org} customTemplate={student.snapshotTemplate} forceSide={forceSide} />;
    if (org?.customTemplate) return <CustomIDCard student={student} org={org} customTemplate={org.customTemplate} forceSide={forceSide} />;
    return <IDCard student={student} org={org} template={org?.template || 'classic'} forceSide={forceSide} />;
  };

  const renderInteractiveCard = () => {
    if (student.snapshotTemplate) return <CustomIDCard student={student} org={org} customTemplate={student.snapshotTemplate} interactive />;
    if (org?.customTemplate) return <CustomIDCard student={student} org={org} customTemplate={org.customTemplate} interactive />;
    return <IDCard student={student} org={org} template={org?.template || 'classic'} interactive />;
  };

  const FIELDS = [
    ['FULL NAME', student.studentName],
    ['DATE OF BIRTH', student.dob],
    ['STUDENT ID', student.idNumber],
    ['ROLL NUMBER', student.rollNo],
    ['INSTITUTION', student.schoolCollegeName],
    ['CLASS', student.className],
    ['DIVISION', student.division],
    ['CONTACT', student.contactNo],
    ['ACADEMIC YEAR', student.academicYear || '2025 – 2026'],
  ];

  return (
    <Modal
      title="Student ID Card"
      onClose={onClose}
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
            Close
          </button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all">
            <Printer size={14} /> Print Card
          </button>
          <button onClick={handleDownloadPDF} disabled={isDownloading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-[#1e2a4a] transition-all disabled:opacity-50"
            style={{ background: '#c9a84c' }}>
            <Printer size={14} /> {isDownloading ? 'Generating...' : 'Download PDF'}
          </button>
        </>
      }
    >
      <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8">
        {/* Details */}
        <div className="space-y-4">
          {FIELDS.map(([label, val]) => (
            <div key={label}>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
              <p className="text-sm font-semibold text-[#1e2a4a] mt-0.5">{val || '—'}</p>
            </div>
          ))}
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">STATUS</p>
            <span className={`inline-block mt-0.5 text-xs font-semibold px-2.5 py-1 rounded-full ${student.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
              {student.status === 'active' ? 'Active' : 'Pending'}
            </span>
          </div>
        </div>
        {/* Card preview */}
        <div className="flex items-center justify-center">
          {renderInteractiveCard()}
        </div>
        {/* Hidden PDF render */}
        <div style={{ position: 'fixed', left: '-9999px', top: '-9999px' }}>
          <div id="hidden-pdf-render" style={{ display: 'flex', gap: '20px', padding: '10px' }}>
            {renderCard('front')}
            {renderCard('back')}
          </div>
        </div>
      </div>
    </Modal>
  );
}
