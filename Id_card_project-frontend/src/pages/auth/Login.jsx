import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { loginAdmin } from '../../utils/storage';

const FEATURES = [
  'Create unique registration links per institution',
  'Filter students by school, class, or division',
  'Print ID cards individually or in bulk',
  'Analytics dashboard with class distribution',
];

export default function Login() {
  const navigate = useNavigate();
  const [showPwd, setShowPwd] = useState(false);
  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    const res = await loginAdmin(form.email, form.password);
    setLoading(false);
    if (res.error) { setError(res.error); return; }
    navigate('/admin/dashboard');
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between w-[55%] p-12 relative overflow-hidden"
        style={{ background: '#1e2a4a' }}>
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)', backgroundSize: '40px 40px' }}/>

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-[#1e2a4a] text-xl"
            style={{ background: '#c9a84c' }}>L</div>
          <div>
            <p className="font-bold text-white">UniqueArt</p>
            <p className="text-white/30 text-[10px] tracking-widest uppercase">Student Identity Card System</p>
          </div>
        </div>

        <div className="relative z-10">
          <h1 className="text-5xl font-bold text-white leading-tight mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}>
            Manage Student<br/>Identity Cards<br/>
            <span style={{ color: '#c9a84c' }}>Effortlessly.</span>
          </h1>
          <p className="text-white/50 text-sm mb-8 max-w-sm">
            One platform to collect student data, generate professional ID cards,
            and print them — for any number of schools and colleges.
          </p>
          <ul className="space-y-3">
            {FEATURES.map(f => (
              <li key={f} className="flex items-center gap-3 text-sm text-white/60">
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#c9a84c' }}/>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-white/15 text-xs relative z-10">© 2025 UniqueArt. All rights reserved.</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8" style={{ background: '#f8f6f0' }}>
        <div className="w-full max-w-md animate-fade-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[#1e2a4a] text-xl"
              style={{ background: '#c9a84c' }}>L</div>
            <p className="font-bold text-[#1e2a4a] text-lg">UniqueArt</p>
          </div>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] uppercase tracking-widest px-3 py-1 rounded-full font-semibold border border-[#1e2a4a]/20 text-[#1e2a4a]/60">
              🔒 Secure Access
            </span>
          </div>
          <h2 className="text-3xl font-bold text-[#1e2a4a] mb-1"
            style={{ fontFamily: "'Playfair Display', serif" }}>Welcome Back</h2>
          <p className="text-slate-500 text-sm mb-6">Sign in to your UniqueArt admin account</p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg px-4 py-3 text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail size={14}/>
                </span>
                <input name="email" type="email" value={form.email} onChange={handle}
                  placeholder="admin@example.com"
                  className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"/>
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Lock size={14}/>
                </span>
                <input name="password" type={showPwd ? 'text' : 'password'} value={form.password} onChange={handle}
                  placeholder="Enter your password"
                  className="w-full pl-9 pr-10 py-2.5 border border-slate-200 rounded-xl text-sm bg-white focus:outline-none focus:border-[#1e2a4a] focus:ring-2 focus:ring-[#1e2a4a]/8 transition-all"/>
                <button type="button" onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPwd ? <EyeOff size={14}/> : <Eye size={14}/>}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-bold text-[#1e2a4a] transition-all disabled:opacity-60"
              style={{ background: '#c9a84c' }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-slate-400">
            New admin?{' '}
            <Link to="/admin/signup" className="font-semibold text-[#1e2a4a] hover:text-[#c9a84c] transition-colors">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
