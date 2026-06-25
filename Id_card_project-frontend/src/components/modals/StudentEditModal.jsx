import { useState, useEffect, useRef } from 'react';
import { Camera, X, Save } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { updateStudent } from '../../utils/storage.js';
import { normalizePhotoUrl } from '../../utils/api';

const DIVISIONS = ['A', 'B', 'C', 'D', 'E'];

export default function StudentEditModal({ student, org, onClose, onSave }) {
  const fileRef = useRef(null);
  const [preview, setPreview] = useState(normalizePhotoUrl(student.photo) || null);
  const [photoFile, setPhotoFile] = useState(null);
  const [form, setForm] = useState({
    studentName: student.studentName || '',
    className: student.className || '',
    division: student.division || '',
    rollNo: student.rollNo || '',
    contactNo: student.contactNo || '',
    parentContactNo: student.parentContactNo || '',
    email: student.email || '',
    bloodGroup: student.bloodGroup || '',
    address: student.address || '',
    dob: student.dob || ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

useEffect(() => {
    setPreview(normalizePhotoUrl(student.photo) || null);
    setPhotoFile(null);
    setForm({
      studentName: student.studentName || '',
      className: student.className || '',
      division: student.division || '',
      rollNo: student.rollNo || '',
      contactNo: student.contactNo || '',
      parentContactNo: student.parentContactNo || '',
      email: student.email || '',
      bloodGroup: student.bloodGroup || '',
      address: student.address || '',
      dob: student.dob || ''
    });
  }, [student]);

  const handle = e => {
    setError('');
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handlePhoto = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setPreview(ev.target.result);
      setPhotoFile(file);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    setError('');
    setSaving(true);
    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
    if (photoFile) {
      formData.append('photo', photoFile);
    }
    const res = await updateStudent(student._id, formData);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onSave(res.data);
    onClose();
  };

  return (
    <Modal title="Edit Student" onClose={onClose} maxWidth="max-w-2xl"
      footer={
        <>
          <button onClick={onClose} className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold text-white bg-[#1e2a4a] hover:bg-[#0F1F3D] transition-all disabled:opacity-50">
            <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </>
      }>
      <div className="p-6 space-y-5">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-2 text-sm">
            {error}
          </div>
        )}

        {/* Photo */}
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase block mb-1.5">
            Photo
          </label>
          {preview ? (
            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-full overflow-hidden border-2 border-slate-200">
                <img src={preview} alt="preview" className="w-full h-full object-cover" />
<button type="button" onClick={() => { setPreview(null); setPhotoFile(null); }}
                   className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                   <X size={10} />
                 </button>
              </div>
              <button onClick={() => fileRef.current?.click()} className="text-xs text-slate-600 underline">
                Change photo
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-200 rounded-lg py-6 flex flex-col items-center gap-2 hover:border-slate-300">
              <Camera size={20} className="text-slate-400" />
              <span className="text-xs text-slate-500">Click to upload photo</span>
            </button>
          )}
          <input type="file" ref={fileRef} onChange={handlePhoto} accept="image/*" className="hidden" />
        </div>

        {/* Personal Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Full Name *</label>
            <input name="studentName" value={form.studentName} onChange={handle}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Contact No *</label>
            <input name="contactNo" value={form.contactNo} onChange={handle} type="tel"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Parent Contact</label>
            <input name="parentContactNo" value={form.parentContactNo} onChange={handle} type="tel"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Email</label>
            <input name="email" value={form.email} onChange={handle} type="email"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Blood Group</label>
            <select name="bloodGroup" value={form.bloodGroup} onChange={handle}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
              <option value="">Select Blood Group</option>
              {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Date of Birth</label>
            <input type="date" name="dob" value={form.dob} onChange={handle}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
        </div>

        {/* Academic Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Class *</label>
            <input name="className" value={form.className} onChange={handle}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Division</label>
            <select name="division" value={form.division} onChange={handle}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white">
              <option value="">Select Division</option>
              {DIVISIONS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Roll No *</label>
            <input name="rollNo" value={form.rollNo} onChange={handle}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a]" />
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Address</label>
          <textarea name="address" value={form.address} onChange={handle} rows={2}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-[#1e2a4a] resize-none" />
        </div>
      </div>
    </Modal>
  );
}
