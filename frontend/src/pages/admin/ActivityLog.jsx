import { useEffect, useState } from 'react';
import { getActivityLog } from '../../api/admin';
import DataTable from '../../components/DataTable';

export default function ActivityLog() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getActivityLog()
      .then(setRows)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'created_at', label: 'When', render: (r) => new Date(r.created_at).toLocaleString() },
    { key: 'admin_name', label: 'Admin' },
    { key: 'action', label: 'Action' },
    { key: 'entity', label: 'Item' },
    { key: 'details', label: 'Details', render: (r) => r.details || '-' },
  ];

  return (
    <div>
      <div className="admin-head">
        <h1>Activity Log</h1>
        <span className="muted">Latest 100 admin actions</span>
      </div>
      <DataTable columns={columns} rows={rows} loading={loading} emptyMessage="No admin activity recorded yet." />
    </div>
  );
}