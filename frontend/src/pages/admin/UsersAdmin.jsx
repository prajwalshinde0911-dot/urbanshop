import { useEffect, useState } from 'react';
import { getUsers, updateUserRole, apiError } from '../../api/admin';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/DataTable';

export default function UsersAdmin() {
  const { user: me } = useAuth();
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    getUsers()
      .then(setUsers)
      .catch(() => showToast('Could not load users', 'error'))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const changeRole = async (u) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await updateUserRole(u.id, newRole);
      showToast(`${u.full_name || u.email} is now ${newRole}`);
      load();
    } catch (err) {
      showToast(apiError(err, 'Could not change role'), 'error');
    }
  };

  const adminCount = users.filter((u) => u.role === 'admin').length;

  const columns = [
    { key: 'full_name', label: 'Name', render: (u) => u.full_name || '-' },
    { key: 'email', label: 'Email', render: (u) => u.email || '-' },
    {
      key: 'role',
      label: 'Role',
      render: (u) => <span className={`badge ${u.role === 'admin' ? 'badge-green' : 'badge-grey'}`}>{u.role}</span>,
    },
    {
      key: 'created_at',
      label: 'Joined',
      render: (u) => (u.created_at ? new Date(u.created_at).toLocaleDateString() : '-'),
    },
    {
      key: 'actions',
      label: '',
      render: (u) => (
        <button className="btn-sm" disabled={u.id === me?.id} onClick={() => changeRole(u)}>
          {u.role === 'admin' ? 'Make user' : 'Make admin'}
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-head">
        <h1>Users</h1>
        <span className="muted">Admin accounts: {adminCount} of 3</span>
      </div>
      <DataTable columns={columns} rows={users} loading={loading} emptyMessage="No users yet." />
    </div>
  );
}