import { useEffect, useState } from 'react';
import { getAddresses, createAddress, updateAddress, deleteAddress } from '../api/addresses';
import { apiError } from '../api/admin';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import useSeo from '../hooks/useSeo';

const EMPTY = { line1: '', line2: '', city: '', state: '', pincode: '', is_default: false };

export default function AddressBook() {
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  useSeo('Address Book');

  const load = () =>
    getAddresses()
      .then(setAddresses)
      .catch(() => showToast('Could not load addresses', 'error'))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const openNew = () => {
    setForm(EMPTY);
    setEditingId('new');
  };

  const openEdit = (a) => {
    setForm({
      line1: a.line1,
      line2: a.line2 || '',
      city: a.city,
      state: a.state,
      pincode: a.pincode,
      is_default: a.is_default,
    });
    setEditingId(a.id);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId === 'new') await createAddress(form);
      else await updateAddress(editingId, form);
      showToast(editingId === 'new' ? 'Address saved' : 'Address updated');
      setEditingId(null);
      await load();
    } catch (err) {
      showToast(apiError(err, 'Could not save address'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const makeDefault = async (a) => {
    try {
      await updateAddress(a.id, {
        line1: a.line1,
        line2: a.line2 || '',
        city: a.city,
        state: a.state,
        pincode: a.pincode,
        is_default: true,
      });
      showToast('Default address updated');
      load();
    } catch (err) {
      showToast(apiError(err, 'Could not update address'), 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await deleteAddress(deleting.id);
      showToast('Address deleted');
      setDeleting(null);
      load();
    } catch (err) {
      showToast(apiError(err, 'Could not delete address'), 'error');
    }
  };

  return (
    <div className="page">
      <div className="admin-head">
        <div>
          <h1 className="page-title">Address Book</h1>
          <p className="page-sub">Saved for your own reference. Urbanshop does not ship or deliver orders.</p>
        </div>
        <button className="btn-primary" onClick={openNew}>+ Add address</button>
      </div>

      {loading ? (
        <p className="loading-state">Loading...</p>
      ) : addresses.length === 0 ? (
        <p className="empty-state">You haven't saved any addresses yet.</p>
      ) : (
        <div className="addr-grid">
          {addresses.map((a) => (
            <div key={a.id} className={`addr-card ${a.is_default ? 'default' : ''}`}>
              {a.is_default && <span className="badge badge-green">Default</span>}
              <p className="addr-line">{a.line1}</p>
              {a.line2 && <p className="addr-line">{a.line2}</p>}
              <p className="addr-line">{a.city}, {a.state} {a.pincode}</p>
              <div className="row-actions addr-actions">
                <button className="btn-sm" onClick={() => openEdit(a)}>Edit</button>
                {!a.is_default && <button className="btn-sm" onClick={() => makeDefault(a)}>Make default</button>}
                <button className="btn-sm btn-danger" onClick={() => setDeleting(a)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingId && (
        <Modal title={editingId === 'new' ? 'Add address' : 'Edit address'} onClose={() => setEditingId(null)}>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Address line 1</label>
              <input value={form.line1} onChange={(e) => setField('line1', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Address line 2 (optional)</label>
              <input value={form.line2} onChange={(e) => setField('line2', e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input value={form.city} onChange={(e) => setField('city', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>State</label>
                <input value={form.state} onChange={(e) => setField('state', e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label>Pincode (6 digits)</label>
              <input
                value={form.pincode}
                onChange={(e) => setField('pincode', e.target.value)}
                pattern="\d{6}"
                title="Enter a 6 digit pincode"
                maxLength={6}
                required
              />
            </div>
            <label className="check-row">
              <input type="checkbox" checked={form.is_default} onChange={(e) => setField('is_default', e.target.checked)} />
              Set as default address
            </label>
            <div className="modal-actions">
              <button type="button" className="btn-outline" onClick={() => setEditingId(null)}>Cancel</button>
              <button className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save address'}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete address?" onClose={() => setDeleting(null)}>
          <p>{deleting.line1}, {deleting.city} will be removed.</p>
          <br />
          <div className="modal-actions">
            <button className="btn-outline" onClick={() => setDeleting(null)}>Cancel</button>
            <button className="btn-primary" onClick={confirmDelete}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}