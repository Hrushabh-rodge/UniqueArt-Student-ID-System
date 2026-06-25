import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Link2, Printer,
  Building2, Upload, Shield, Settings, LogOut
} from 'lucide-react';
import { logout, getSession, getStudents } from '../../utils/storage';
import { APP_NAME } from '../../utils/constants';

const MAIN_NAV = [
  { to: '/admin/dashboard',      icon: LayoutDashboard, label: 'Dashboard'      },
  { to: '/admin/students',       icon: Users,           label: 'Students', badge: true },
  { to: '/admin/generate-links', icon: Link2,           label: 'Generate Links' },
  { to: '/admin/id-cards',       icon: Printer,         label: 'Bulk Print'     },
];
const MGMT_NAV = [
  { to: '/admin/organizations', icon: Building2, label: 'Institutions' },
  { to: '/admin/bulk-upload',   icon: Upload,    label: 'Bulk Upload'  },
  { to: '/admin/user-roles',    icon: Shield,    label: 'User Roles'   },
  { to: '/admin/settings',      icon: Settings,  label: 'Settings'     },
];

function NavItem({ to, icon: Icon, label, badge, count }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 mx-2 group
         ${isActive ? 'nav-active' : 'text-white/50 hover:text-white/80 hover:bg-white/5'}`
      }
    >
      {({ isActive }) => (
        <>
          <Icon size={16} className={isActive ? 'text-[#c9a84c]' : 'text-white/40 group-hover:text-white/60'} />
          <span className="flex-1">{label}</span>
          {badge && count > 0 && (
            <span className="bg-[#c9a84c] text-[#1e2a4a] text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
              {count}
            </span>
          )}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const navigate = useNavigate();
  const session = getSession();
  const [studentCount, setStudentCount] = useState(0);

  useEffect(() => {
    getStudents().then(s => setStudentCount(Array.isArray(s) ? s.length : 0));
  }, []);

  return (
    <aside className="w-56 min-h-screen flex flex-col flex-shrink-0" style={{ background: '#1e2a4a' }}>
      {/* Logo */}
      <div className="px-4 py-5 border-b border-white/8">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-[#1e2a4a] text-lg"
            style={{ background: '#c9a84c' }}
          >
            L
          </div>
          <div>
            <p className="font-bold text-white text-sm tracking-wide">{APP_NAME}</p>
            <p className="text-white/30 text-[9px] tracking-widest uppercase">Admin Panel</p>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="pt-5 pb-2">
        <p className="text-[9px] font-bold tracking-widest text-white/25 uppercase px-6 mb-2">Main</p>
        <nav className="space-y-0.5">
          {MAIN_NAV.map(item => <NavItem key={item.to} {...item} count={studentCount} />)}
        </nav>
      </div>

      {/* Management nav */}
      <div className="pt-3 pb-2">
        <p className="text-[9px] font-bold tracking-widest text-white/25 uppercase px-6 mb-2">Management</p>
        <nav className="space-y-0.5">
          {MGMT_NAV.map(item => <NavItem key={item.to} {...item} />)}
        </nav>
      </div>

      {/* User footer */}
      <div className="mt-auto px-4 py-4 border-t border-white/8">
        <div className="flex items-center gap-2.5 mb-3">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-[#1e2a4a]"
            style={{ background: '#c9a84c' }}
          >
            {session?.name?.slice(0, 2).toUpperCase() || 'SA'}
          </div>
          <div className="overflow-hidden flex-1">
            <p className="text-xs font-semibold text-white truncate">{session?.name || 'Admin'}</p>
            <p className="text-[10px] text-white/35 truncate">{session?.email || ''}</p>
          </div>
<button
             onClick={() => { logout(); navigate('/admin/login'); }}
             className="p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all"
           >
             <LogOut size={13} />
           </button>
        </div>
        <div
          className="px-2 py-1 rounded-md text-center text-[10px] font-semibold"
          style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c' }}
        >
          Admin
        </div>
      </div>
    </aside>
  );
}
