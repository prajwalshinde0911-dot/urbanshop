import { useEffect, useState } from 'react';
import { addCategory, renameCategory, removeCategory, apiError } from '../../api/admin';
import { getCategories } from '../../api/categories';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';

export default function CategoriesAdmin() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [renaming, setRenaming] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const load = () =>
    getCategories()
      .then(setCategories)
      .catch(() => showToast('Could not load categories', 'error'))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await addCategory(newName.trim());
      showToast('Category added');
      setNewName('');
      load();
    } catch (err) {
      showToast(apiError(err, 'Could not add category'), 'error');
    }
  };

  const handleRename = async (e) => {
    e.preventDefault();
    try {
      await renameCategory(renaming.id, renaming.name.trim());
      showToast('Category renamed');
      setRenaming(null);
      load();
    } catch (err) {
      showToast(apiError(err, 'Could not rename category'), 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await removeCategory(deleting.id);
      showToast('Category deleted');
      setDeleting(null);
      load();
    } catch (err) {
      showToast(apiError(err, 'Could not delete category'), 'error');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    {
      key: 'created_at',
      label: 'Created',
      render: (c) => (c.created_at ? new Date(c.created_at).toLocaleDateString() : '-'),
    },
    {
      key: 'actions',
      label: '',
      render: (c) => (
        <div className="row-actions">
          <button className="btn-sm" onClick={() => setRenaming({ id: c.id, name: c.name })}>Rename</button>
          <button className="btn-sm btn-danger" onClick={() => setDeleting(c)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-head">
        <h1>Categories</h1>
      </div>

      <form className="inline-form" onSubmit={handleAdd}>
        <input placeholder="New category name" value={newName} onChange={(e) => setNewName(e.target.value)} />
        <button className="btn-primary">Add</button>
      </form>

      <DataTable columns={columns} rows={categories} loading={loading} emptyMessage="No categories yet." />

      {renaming && (
        <Modal title="Rename category" onClose={() => setRenaming(null)}>
          <form onSubmit={handleRename}>
            <div className="form-group">
              <label>Name</label>
              <input value={renaming.name} onChange={(e) => setRenaming({ ...renaming, name: e.target.value })} required />
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-outline" onClick={() => setRenaming(null)}>Cancel</button>
              <button className="btn-primary">Save</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete category?" onClose={() => setDeleting(null)}>
          <p>"{deleting.name}" will be removed. Products in it will become uncategorised.</p>
          <br />
          <div className="modal-actions">
            <button className="btn-outline" onClick={() => setDeleting(null)}>Cancel</button>
            <button className="btn-primary" onClick={handleDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}