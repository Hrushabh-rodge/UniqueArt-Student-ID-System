import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { getSession } from '../../utils/storage';

export default function AdminLayout() {
  if (!getSession()) return <Navigate to="/admin/login" replace />;
  return (
    <div className="flex min-h-screen" style={{ background: 'var(--cream)' }}>
      <Sidebar />
      <main className="flex-1 overflow-auto min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
