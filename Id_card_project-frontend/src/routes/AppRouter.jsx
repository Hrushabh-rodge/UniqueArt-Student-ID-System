import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login, Signup } from '../pages/auth';
import { AdminLayout } from '../components/layout';
import {
  Dashboard, Students, Organizations, GenerateLinks,
  IDCardsPage, BulkUpload, UserRoles, Settings, TemplateEditor
} from '../pages/admin';
import { StudentForm } from '../pages/public';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth */}
        <Route path="/admin/login"  element={<Login />} />
        <Route path="/admin/signup" element={<Signup />} />

        {/* Public student form */}
        <Route path="/form/:token" element={<StudentForm />} />

        {/* Protected admin routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard"           element={<Dashboard />} />
          <Route path="students"            element={<Students />} />
          <Route path="generate-links"      element={<GenerateLinks />} />
          <Route path="id-cards"            element={<IDCardsPage />} />
          <Route path="organizations"       element={<Organizations />} />
          <Route path="bulk-upload"         element={<BulkUpload />} />
          <Route path="user-roles"          element={<UserRoles />} />
          <Route path="settings"            element={<Settings />} />
          <Route path="template-editor/:id" element={<TemplateEditor />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
