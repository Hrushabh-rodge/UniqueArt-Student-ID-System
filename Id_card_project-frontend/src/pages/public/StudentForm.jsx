import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Camera, X, AlertCircle, CheckCircle, ChevronRight } from 'lucide-react';
import { getOrgByToken, saveStudent } from '../../utils/storage';
import IDCard from '../../components/cards/IDCard';
import CustomIDCard from '../../components/cards/CustomIDCard';
import { ReactTransliterate } from "react-transliterate";
import "react-transliterate/dist/index.css";

const BLOOD_GROUPS = ['A+','A-','B+','B-','O+','O-','AB+','AB-'];
const DIVISIONS    = ['A','B','C','D','E'];
const DIVISION_LABELS_MR = { A: 'अ', B: 'ब', C: 'क', D: 'ड', E: 'इ' };

const steps = [
  { num: 1, label: 'Personal Info'     },
  { num: 2, label: 'Academic Details'  },
  { num: 3, label: 'Preview & Submit'  },
];

export default function StudentForm() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const urlToken = searchParams.get('token');
  const effectiveToken = token || urlToken;
  const fileRef   = useRef();
  const [org, setOrg]         = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [step, setStep]       = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [savedStudent, setSavedStudent] = useState(null);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

const [form, setForm] = useState({
    studentName:'',
    contactNo:'', parentContactNo:'', email:'', bloodGroup:'', address:'',
    className:'', division:'', rollNo:'', academicYear:'2025 – 2026',
  });

  useEffect(() => {
    const fetchOrg = async () => {
      const found = await getOrgByToken(effectiveToken);
      if (!found) setNotFound(true);
      else setOrg(found);
    };
    fetchOrg();
  }, [effectiveToken]);

  const handle = e => { setError(''); setForm(f => ({ ...f, [e.target.name]: e.target.value })); };

  const renderFieldInput = (field, props) => {
    const { isTextarea, ...restProps } = props;
    if (field.language === 'mr') {
      return (
        <ReactTransliterate
          value={form[props.name] || ''}
          onChangeText={(text) => handle({ target: { name: props.name, value: text } })}
          lang="mr"
          containerClassName="w-full"
          renderComponent={(p) => isTextarea ? (
            <textarea {...p} {...restProps} />
          ) : (
            <input {...p} {...restProps} />
          )}
        />
      );
    }
    return isTextarea ? (
      <textarea value={form[props.name] || ''} onChange={handle} {...restProps} />
    ) : (
      <input value={form[props.name] || ''} onChange={handle} {...restProps} />
    );
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setPreview(ev.target.result);
      setPhotoFile(file);
    };
    reader.readAsDataURL(file);
  };

  const getUsedFields = () => {
    if (!org || !org.customTemplate || !org.customTemplate.fields) return [];
    const fields = org.customTemplate.fields;
    const dynamicFields = fields.filter(f => !['shape', 'static_text', 'static_image'].includes(f.type));
    const uniqueFields = [];
    const seen = new Set();
    dynamicFields.forEach(f => {
      if (!seen.has(f.fieldId)) {
        seen.add(f.fieldId);
        uniqueFields.push(f);
      }
    });
    return uniqueFields;
  };

  const usedFields = getUsedFields();
  
  // Categorize fields dynamically
  const personalFieldIds = ['studentName', 'photo', 'contactNo', 'parentContactNo', 'email', 'bloodGroup', 'address', 'dob'];
  const academicFieldIds = ['className', 'division', 'rollNo', 'academicYear', 'qrCode'];
  
  const personalFields = usedFields.filter(f => personalFieldIds.includes(f.fieldId));
  const academicFields = usedFields.filter(f => academicFieldIds.includes(f.fieldId) || (!personalFieldIds.includes(f.fieldId) && f.fieldId !== 'qrCode'));

  const validateStep1 = () => {
    for (const f of personalFields) {
      if (f.fieldId === 'photo' && !photoFile) return 'Photo is required.';
      if (f.fieldId === 'studentName' && !form.studentName.trim()) return 'Full name is required.';
      if (f.fieldId === 'contactNo' && (!form.contactNo || !/^\d{10}$/.test(form.contactNo))) return 'Enter a valid 10-digit contact number.';
      if (f.fieldId === 'bloodGroup' && !form.bloodGroup) return 'Please select a blood group.';
      if (f.fieldId === 'address' && !form.address.trim()) return 'Residential address is required.';
    }
    return null;
  };
  const validateStep2 = () => {
    for (const f of academicFields) {
      // className and rollNo are always mandatory if present
      if (f.fieldId === 'className' && !form.className?.trim()) return 'Class is required.';
      if (f.fieldId === 'rollNo' && !form.rollNo?.trim()) return 'Roll / Enrollment number is required.';
      
      // For any other custom fields added by user, check if they are filled
      if (!academicFieldIds.includes(f.fieldId) && !form[f.fieldId]?.trim()) {
        return `${f.label} is required.`;
      }
    }
    return null;
  };

  const next = () => {
    setError('');
    const err = step === 1 ? validateStep1() : step === 2 ? validateStep2() : null;
    if (err) { setError(err); return; }
    
    // If no fields in Step 2, skip to Step 3
    if (step === 1 && academicFields.length === 0) {
      setStep(3);
    } else {
      setStep(s => s + 1);
    }
  };

  const submit = async () => {
    setError(''); setLoading(true);
    const formData = new FormData();
    formData.append('orgId', org._id || org.id);
    formData.append('schoolCollegeName', org.name);
    Object.entries(form).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
    if (photoFile) {
      formData.append('photo', photoFile);
    }
    const res = await saveStudent({ formData });
    setLoading(false);
    if (res.error) { setError(res.error); return; }
    setSavedStudent(res.data);
    setSubmitted(true);
  };

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center" style={{background:'#f0ede5'}}>
      <div className="text-center p-8">
        <AlertCircle size={40} className="mx-auto text-red-400 mb-4"/>
        <h2 className="text-base sm:text-lg font-bold text-[#1e2a4a] mb-2">Invalid Link</h2>
        <p className="text-slate-400 text-sm">This registration link is not valid or has expired.</p>
      </div>
    </div>
  );
  if (!org) return <div className="min-h-screen flex items-center justify-center" style={{background:'#f0ede5'}}><div className="w-8 h-8 rounded-full border-2 border-[#1e2a4a] border-t-transparent animate-spin"/></div>;

  if (submitted && savedStudent) return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8" style={{background:'#f0ede5'}}>
      <div className="w-full max-w-sm text-center animate-fade-up">
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={26} className="text-green-600"/>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#1e2a4a] mb-1" style={{fontFamily:"'Playfair Display',serif"}}>
          Registration Complete!
        </h2>
        <p className="text-slate-500 text-sm mb-6">Here's your ID card preview</p>
        {org.customTemplate ? (
          <CustomIDCard student={savedStudent} org={org} customTemplate={org.customTemplate} interactive={true}/>
        ) : (
          <IDCard student={savedStudent} org={org} template={org.template||'classic'} interactive={true}/>
        )}
        <div className="mt-5 bg-white rounded-xl p-4 text-sm text-slate-600 shadow-sm">
          Your ID: <strong className="text-[#1e2a4a] font-mono">{savedStudent.idNumber}</strong>
          <br/><span className="text-xs text-slate-400">Save this ID for your records</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{background:'#f0ede5'}}>
      {/* Navbar */}
      <header className="flex items-center justify-between px-6 py-3.5 shadow-sm" style={{background:'#1e2a4a'}}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-[#1e2a4a] text-base" style={{background:'#c9a84c'}}>L</div>
          <span className="font-bold text-white text-sm">UniqueArt</span>
        </div>
        <span className="text-sm font-medium text-white/80 border border-white/20 px-3 py-1 rounded-full">
          {org.name}
        </span>
      </header>

      {/* Hero */}
      <div className="text-center py-10 px-4" style={{background:'#1e2a4a'}}>
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-1.5 text-white/70 text-xs mb-5">
          🏛️ {org.name}
        </div>
        <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2" style={{fontFamily:"'Playfair Display',serif"}}>
          Student Identity Card
        </h1>
        <h2 className="text-xl sm:text-3xl font-bold mb-3" style={{fontFamily:"'Playfair Display',serif", color:'#c9a84c'}}>
          Registration
        </h2>
        <p className="text-white/50 text-sm max-w-md mx-auto">
          Fill in your details carefully. All fields marked * are required. Takes about 3 minutes.
        </p>
      </div>

      {/* Step indicator */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-2">
            {steps.map((s, i) => (
              <div key={s.num} className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                    step === s.num
                      ? 'text-white'
                      : step > s.num
                        ? 'bg-green-500 text-white'
                        : 'bg-slate-100 text-slate-400'
                  }`} style={step === s.num ? {background:'#1e2a4a'} : {}}>
                    {step > s.num ? '✓' : s.num}
                  </div>
                  <span className={`text-sm font-medium ${step === s.num ? 'text-[#1e2a4a]' : 'text-slate-400'}`}>
                    {s.label}
                  </span>
                </div>
                {i < steps.length - 1 && <div className="w-12 h-px bg-slate-200 mx-1"/>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form body */}
      <div className="max-w-2xl mx-auto px-4 py-4 sm:py-8">
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 mb-5 text-sm">
            <AlertCircle size={14} className="flex-shrink-0"/> {error}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="animate-fade-up">
            {/* Section header */}
            <div className="flex items-center gap-3 p-4 rounded-xl mb-5" style={{background:'#fdf8ee'}}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{background:'#c9a84c22'}}>
                👤
              </div>
              <div>
                <h3 className="font-bold text-[#1e2a4a]">Personal Information</h3>
                <p className="text-slate-400 text-xs">Your basic details and contact information</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 mb-5 text-sm text-blue-700 flex items-start gap-2">
              <span className="flex-shrink-0 mt-0.5">ℹ️</span>
              Fields marked * are required. Please ensure your name matches your official school/college records.
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
              {/* Institution (Autofilled) */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                  Institution Name <span className="normal-case font-normal text-slate-400">(Autofilled from link)</span>
                </label>
                <input value={org.name} readOnly
                  className="w-full px-4 py-3 border border-slate-100 rounded-xl text-sm bg-slate-50 text-slate-500 cursor-not-allowed font-medium"/>
              </div>

              {personalFields.map(field => {
                if (field.fieldId === 'studentName') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    {renderFieldInput(field, {
                      name: "studentName",
                      placeholder: "Full name as on official records",
                      className: "w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"
                    })}
                  </div>
                );
                if (field.fieldId === 'photo') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    {preview ? (
                      <div className="flex items-center gap-4">
                        <div className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-[#c9a84c]">
                          <img src={preview} alt="preview" className="w-full h-full object-cover"/>
<button type="button" onClick={() => { setPreview(null); setPhotoFile(null); }}
                             className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center">
                             <X size={10} className="text-white"/>
                           </button>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#1e2a4a]">Photo uploaded</p>
                          <button type="button" onClick={() => fileRef.current.click()}
                            className="text-xs text-[#1e2a4a] font-semibold underline mt-0.5">Change photo</button>
                        </div>
                      </div>
                    ) : (
                      <button type="button" onClick={() => fileRef.current.click()}
                        className="w-full border-2 border-dashed border-slate-200 rounded-xl py-8 flex flex-col items-center gap-2 hover:border-[#1e2a4a] transition-all">
                        <Camera size={24} className="text-slate-300"/>
                        <span className="text-sm font-medium text-slate-400">Click to upload your photo</span>
                        <span className="text-xs text-slate-300">JPG or PNG · Max 5MB</span>
                      </button>
                    )}
                    <input type="file" ref={fileRef} onChange={handlePhoto} accept="image/*" className="hidden"/>
                  </div>
                );
                if (field.fieldId === 'contactNo') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    <input name="contactNo" value={form.contactNo} onChange={handle}
                      placeholder="10-digit mobile number"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"/>
                  </div>
                );
                if (field.fieldId === 'parentContactNo') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    <input name="parentContactNo" value={form.parentContactNo} onChange={handle} type="tel"
                      placeholder="Parent's 10-digit number"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] transition-all"/>
                  </div>
                );
                if (field.fieldId === 'email') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label}
                    </label>
                    <input name="email" value={form.email} onChange={handle} type="email"
                      placeholder="student@email.com"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] transition-all"/>
                  </div>
                );
                if (field.fieldId === 'bloodGroup') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    <select name="bloodGroup" value={form.bloodGroup} onChange={handle}
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all appearance-none bg-white">
                      <option value="">Select Blood Group</option>
                      {BLOOD_GROUPS.map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                );
if (field.fieldId === 'address') return (
                   <div key={field.id}>
                     <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                       {field.label} *
                     </label>
                     {renderFieldInput(field, {
                       name: "address",
                       placeholder: "Complete residential address",
                       rows: 3,
                       isTextarea: true,
                       className: "w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all resize-none"
                     })}
                   </div>
                 );
                 if (field.fieldId === 'dob') return (
                   <div key={field.id}>
                     <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                       {field.label}
                     </label>
                     <input type="date" name="dob" value={form.dob || ''} onChange={handle}
                       className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"/>
                   </div>
                 );
                 return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label}
                    </label>
                    {renderFieldInput(field, {
                      name: field.fieldId,
                      placeholder: `Enter ${field.label}`,
                      className: "w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="animate-fade-up">
            <div className="flex items-center gap-3 p-4 rounded-xl mb-5" style={{background:'#fdf8ee'}}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{background:'#c9a84c22'}}>
                📚
              </div>
              <div>
                <h3 className="font-bold text-[#1e2a4a]">Academic Details</h3>
                <p className="text-slate-400 text-xs">Your class, division and roll number</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-5">
{academicFields.map(field => {
                const isClassName = field.fieldId === 'className' || field.fieldId === 'class';
                const isRollNo = field.fieldId === 'rollNo';
                const isAcademicYear = field.fieldId === 'academicYear';
                const actualFieldId = isClassName ? 'className' : field.fieldId;

                if (isClassName) return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    {renderFieldInput(field, {
                      name: "className",
                      placeholder: "e.g. 10th Standard, B.Tech 2nd Year",
                      className: "w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"
                    })}
                  </div>
                );
                if (field.fieldId === 'division') return (
                  <div key={field.id} className="relative">
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label}
                    </label>
                    <select name="division" value={form.division} onChange={handle}
                      className="w-full appearance-none px-4 py-3 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a]">
                      <option value="">Select Division</option>
                      {DIVISIONS.map(d => <option key={d} value={d}>{(field.language || org?.customTemplate?.defaultLanguage) === 'mr' ? DIVISION_LABELS_MR[d] : d}</option>)}
                    </select>
                    <span className="absolute right-3 top-1/2 translate-y-1 text-slate-400 pointer-events-none">▾</span>
                  </div>
                );
                if (field.fieldId === 'rollNo') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label} *
                    </label>
                    <input name="rollNo" value={form.rollNo} onChange={handle}
                      placeholder="Your unique ID / Roll No"
                      className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"/>
                  </div>
                );
                if (field.fieldId === 'academicYear') return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label}
                    </label>
                    <input name="academicYear" value={form.academicYear} readOnly
                      className="w-full px-4 py-3 border border-slate-100 rounded-xl text-sm bg-slate-50 text-slate-500 cursor-not-allowed font-medium"/>
                  </div>
                );
                if (field.fieldId === 'qrCode') return null;
                
                if (field.dataType === 'image') {
                  return (
                    <div key={field.id}>
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                        {field.label}
                      </label>
                      {form[field.fieldId] ? (
                        <div className="flex items-center gap-4">
                          <div className="relative w-24 h-24 rounded-xl overflow-hidden border-2 border-[#c9a84c]">
                            <img src={form[field.fieldId]} alt="preview" className="w-full h-full object-cover"/>
                            <button type="button" onClick={() => setForm(f=>({...f,[field.fieldId]:null}))}
                              className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center">
                              <X size={10} className="text-white"/>
                            </button>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#1e2a4a]">{field.label} uploaded</p>
                            <label className="text-xs text-[#1e2a4a] font-semibold underline mt-0.5 cursor-pointer">
                              Change image
                              <input type="file" onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = ev => setForm(f => ({ ...f, [field.fieldId]: ev.target.result }));
                                reader.readAsDataURL(file);
                              }} accept="image/*" className="hidden"/>
                            </label>
                          </div>
                        </div>
                      ) : (
                        <label className="w-full border-2 border-dashed border-slate-200 rounded-xl py-6 flex flex-col items-center gap-2 hover:border-[#1e2a4a] transition-all cursor-pointer">
                          <Camera size={20} className="text-slate-300"/>
                          <span className="text-sm font-medium text-slate-400">Click to upload {field.label}</span>
                          <input type="file" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = ev => setForm(f => ({ ...f, [field.fieldId]: ev.target.result }));
                            reader.readAsDataURL(file);
                          }} accept="image/*" className="hidden"/>
                        </label>
                      )}
                    </div>
                  );
                }

                return (
                  <div key={field.id}>
                    <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                      {field.label}
                    </label>
                    {renderFieldInput(field, {
                      name: field.fieldId,
                      type: field.dataType === 'number' ? 'number' : 'text',
                      placeholder: `Enter ${field.label}`,
                      className: "w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3 — Preview */}
        {step === 3 && (
          <div className="animate-fade-up">
            <div className="flex items-center gap-3 p-4 rounded-xl mb-5" style={{background:'#fdf8ee'}}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{background:'#c9a84c22'}}>
                🪪
              </div>
              <div>
                <h3 className="font-bold text-[#1e2a4a]">Preview & Submit</h3>
                <p className="text-slate-400 text-xs">Review your ID card before submitting</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 sm:gap-6">
              {/* Details summary */}
              <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
                <h3 className="font-bold text-[#1e2a4a] text-sm border-b border-slate-100 pb-3">Your Details</h3>
{usedFields.map(field => {
                   let value = form[field.fieldId === 'class' ? 'className' : field.fieldId];
                   if (field.fieldId === 'className' || field.fieldId === 'class') {
                     const hasDivisionField = usedFields.some(f => f.fieldId === 'division');
                     const divField = usedFields.find(f => f.fieldId === 'division');
                     value = (form.className || '') + (hasDivisionField && form.division ? ' – Div. ' + ((divField?.language || org?.customTemplate?.defaultLanguage) === 'mr' ? DIVISION_LABELS_MR[form.division] : form.division) : '');
                   }
                   if (field.fieldId === 'photo' || field.fieldId === 'qrCode') return null;
                  
                  return (
                    <div key={field.id} className="flex gap-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide w-28 flex-shrink-0 mt-0.5">{field.label}</span>
                      <span className="text-sm text-[#1e2a4a] font-medium leading-snug">{value || '—'}</span>
                    </div>
                  );
                })}
              </div>
              {/* Card preview */}
<div className="flex flex-col items-center gap-3">
                 <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Card Preview</p>
                 {org.customTemplate ? (
                   <CustomIDCard
                     student={{ ...form, photo: preview, idNumber: 'PREVIEW', submittedAt: new Date().toISOString() }}
                     org={org} customTemplate={org.customTemplate} interactive={true}/>
                 ) : (
                   <IDCard
                     student={{ ...form, photo: preview, idNumber: 'PREVIEW', submittedAt: new Date().toISOString() }}
                     org={org} template={org.template || 'classic'} interactive={true}/>
                 )}
                 <p className="text-xs text-slate-400 text-center">Click the card to see the back</p>
               </div>
            </div>
          </div>
        )}

        {/* Navigation footer */}
        <div className="bg-white rounded-2xl shadow-sm px-6 py-4 mt-5 flex items-center justify-between">
          <div>
            {step > 1 && (
              <button onClick={() => { setError(''); setStep(s => s-1); }}
                className="text-sm font-medium text-slate-500 hover:text-[#1e2a4a] transition-colors">
                ← Back
              </button>
            )}
            {step === 1 && <span className="text-sm text-slate-400">Step 1 of 3</span>}
          </div>
          <div className="text-xs text-slate-400">
            {step < 3 ? `Step ${step} of 3` : ''}
          </div>
          {step < 3 ? (
            <button onClick={next}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition-all"
              style={{background:'#1e2a4a'}}>
              Continue <ChevronRight size={14}/>
            </button>
          ) : (
            <button onClick={submit} disabled={loading}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-[#1e2a4a] disabled:opacity-60 transition-all"
              style={{background:'#c9a84c'}}>
              {loading ? 'Submitting...' : '✓ Submit Registration'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
