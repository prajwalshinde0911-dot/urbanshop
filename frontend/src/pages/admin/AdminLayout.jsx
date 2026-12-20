import { Outlet } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import useSeo from '../../hooks/useSeo';
import './admin.css';

export default function AdminLayout() {
  useSeo('Admin');
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-content">
        <Outlet />
      </div>
    </div>
  );
}