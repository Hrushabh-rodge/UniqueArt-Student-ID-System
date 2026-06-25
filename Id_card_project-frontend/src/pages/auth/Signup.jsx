import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Building2, AlertCircle } from 'lucide-react';
import { saveAdmin, loginAdmin } from '../../utils/storage';

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', organization:'', password:'', confirm:'' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const pwdScore = p => {
    if (!p) return 0;
    return [p.length >= 8, /[A-Z]/.test(p), /[0-9]/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
  };
  const score = pwdScore(form.password);
  const scoreColor = ['','bg-red-400','bg-orange-400','bg-yellow-400','bg-green-500'][score];
  const scoreLabel = ['','Weak','Fair','Good','Strong'][score];

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!form.name || !form.email || !form.organization || !form.password) { setError('All fields are required.'); return; }
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    const res = await saveAdmin({ ...form, role: 'admin' });
    setLoading(false);
    if (res.error) { setError(res.error); return; }
    await loginAdmin(form.email, form.password);
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: '#f0ede5' }}>
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fade-up">
        <div className="px-8 py-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[#1e2a4a] text-lg"
            style={{ background: '#c9a84c' }}>L</div>
          <div>
            <p className="font-bold text-[#1e2a4a]">UniqueArt</p>
            <p className="text-slate-400 text-xs">Create Admin Account</p>
          </div>
        </div>

        <div className="px-8 py-6">
          <h2 className="text-2xl font-bold text-[#1e2a4a] mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
            Create Account
          </h2>
          <p className="text-slate-400 text-sm mb-5">Set up your admin profile to get started</p>

          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 mb-4 text-sm">
              <AlertCircle size={14}/> {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {[
                { name:'name',         icon: User,      label:'Full Name',    placeholder:'Your name',         type:'text'  },
                { name:'email',        icon: Mail,      label:'Email',        placeholder:'admin@example.com', type:'email' },
                { name:'organization', icon: Building2, label:'Organisation', placeholder:'School / College',  type:'text'  },
              ].map(({ name, icon: Icon, label, placeholder, type }) => (
                <div key={name} className={name === 'organization' ? 'col-span-2' : ''}>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">{label}</label>
                  <div className="relative">
                    <Icon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                    <input name={name} type={type} value={form[name]} onChange={handle} placeholder={placeholder}
                      className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] transition-all"/>
                  </div>
                </div>
              ))}

              {/* Password */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                  <input name="password" type={showPwd?'text':'password'} value={form.password} onChange={handle}
                    placeholder="Min. 6 chars"
                    className="w-full pl-9 pr-9 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#1e2a4a] transition-all"/>
                  <button type="button" onClick={()=>setShowPwd(s=>!s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPwd?<EyeOff size={13}/>:<Eye size={13}/>}
                  </button>
                </div>
                {form.password && (
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div className={`h-full ${scoreColor} transition-all`} style={{width:`${score*25}%`}}/>
                    </div>
                    <span className="text-[10px] text-slate-400">{scoreLabel}</span>
                  </div>
                )}
              </div>

              {/* Confirm */}
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                  <input name="confirm" type="password" value={form.confirm} onChange={handle}
                    placeholder="Re-enter password"
                    className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                      form.confirm && form.password !== form.confirm
                        ? 'border-red-300 focus:border-red-400'
                        : 'border-slate-200 focus:border-[#1e2a4a]'
                    }`}/>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold text-[#1e2a4a] transition-all disabled:opacity-60 mt-2"
              style={{ background: '#c9a84c' }}>
              {loading ? 'Creating Account...' : 'Create Account →'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link to="/admin/login" className="font-semibold text-[#1e2a4a]">Sign In</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
