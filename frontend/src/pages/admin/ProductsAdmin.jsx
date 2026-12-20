import { useEffect, useState } from 'react';
import { getAdminProducts, uploadImage, saveProduct, removeProduct, apiError } from '../../api/admin';
import { getCategories } from '../../api/categories';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/DataTable';
import Modal from '../../components/Modal';
import { PLACEHOLDER_IMAGE } from '../../constants';

const EMPTY = {
  title: '',
  description: '',
  price: '',
  category_id: '',
  location: '',
  reseller_link: '',
  is_active: true,
  images: [],
};

export default function ProductsAdmin() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = () =>
    Promise.all([getAdminProducts(), getCategories()])
      .then(([p, c]) => {
        setProducts(p);
        setCategories(c);
      })
      .catch(() => showToast('Could not load products', 'error'))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name || '-';
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const openNew = () => {
    setForm(EMPTY);
    setUrlInput('');
    setEditingId('new');
  };

  const openEdit = (p) => {
    setForm({
      title: p.title,
      description: p.description || '',
      price: p.price,
      category_id: p.category_id || '',
      location: p.location || '',
      reseller_link: p.reseller_link,
      is_active: p.is_active,
      images: p.images || [],
    });
    setUrlInput('');
    setEditingId(p.id);
  };

  const handleFiles = async (e) => {
    const input = e.target;
    const files = Array.from(input.files);
    if (files.length === 0) return;
    setUploading(true);
    try {
      for (const file of files) {
        const url = await uploadImage(file);
        setForm((f) => ({ ...f, images: [...f.images, url] }));
      }
      showToast(`${files.length} image(s) uploaded`);
    } catch (err) {
      showToast(apiError(err, 'Image upload failed'), 'error');
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!/^https?:\/\//i.test(url)) {
      showToast('Image link must start with http:// or https://', 'error');
      return;
    }
    setForm((f) => ({ ...f, images: [...f.images, url] }));
    setUrlInput('');
  };

  const removeImage = (index) =>
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^https?:\/\//i.test(form.reseller_link)) {
      showToast('Reseller link must start with http:// or https://', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveProduct(editingId === 'new' ? null : editingId, {
        ...form,
        price: Number(form.price),
        category_id: form.category_id || null,
      });
      showToast(editingId === 'new' ? 'Product created' : 'Product updated');
      setEditingId(null);
      await load();
    } catch (err) {
      showToast(apiError(err, 'Could not save product'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await removeProduct(deleting.id);
      showToast('Product deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      showToast(apiError(err, 'Could not delete product'), 'error');
    }
  };

  const columns = [
    {
      key: 'image',
      label: '',
      render: (p) => (
        <img
          className="table-thumb"
          src={p.images?.[0] || PLACEHOLDER_IMAGE}
          alt=""
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
        />
      ),
    },
    { key: 'title', label: 'Title' },
    { key: 'category', label: 'Category', render: (p) => categoryName(p.category_id) },
    { key: 'price', label: 'Price', render: (p) => `₹${Number(p.price).toLocaleString('en-IN')}` },
    { key: 'location', label: 'Location' },
    {
      key: 'status',
      label: 'Status',
      render: (p) => (
        <span className={`badge ${p.is_active ? 'badge-green' : 'badge-grey'}`}>
          {p.is_active ? 'Active' : 'Hidden'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: '',
      render: (p) => (
        <div className="row-actions">
          <button className="btn-sm" onClick={() => openEdit(p)}>Edit</button>
          <button className="btn-sm btn-danger" onClick={() => setDeleting(p)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-head">
        <h1>Products</h1>
        <button className="btn-primary" onClick={openNew}>+ Add product</button>
      </div>

      <DataTable columns={columns} rows={products} loading={loading} emptyMessage="No products yet. Add your first one." />

      {editingId && (
        <Modal title={editingId === 'new' ? 'Add product' : 'Edit product'} onClose={() => setEditingId(null)} wide>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setField('title', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows={3} value={form.description} onChange={(e) => setField('description', e.target.value)} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price (₹)</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setField('price', e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category_id} onChange={(e) => setField('category_id', e.target.value)}>
                  <option value="">No category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Location</label>
                <input value={form.location} onChange={(e) => setField('location', e.target.value)} />
              </div>
              <div className="form-group">
                <label>Reseller link (Buy Now)</label>
                <input value={form.reseller_link} onChange={(e) => setField('reseller_link', e.target.value)} placeholder="https://..." required />
              </div>
            </div>

            <div className="form-group">
              <label>Images</label>
              {form.images.length > 0 && (
                <div className="img-list">
                  {form.images.map((url, i) => (
                    <div key={i} className="img-item">
                      <img src={url} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }} />
                      <button type="button" className="img-remove" onClick={() => removeImage(i)} aria-label="Remove image">×</button>
                    </div>
                  ))}
                </div>
              )}
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFiles} disabled={uploading} />
              {uploading && <p className="muted">Uploading...</p>}
              <div className="url-row">
                <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} placeholder="Or paste an image link" />
                <button type="button" className="btn-outline" onClick={addUrl}>Add link</button>
              </div>
            </div>

            <label className="check-row">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setField('is_active', e.target.checked)} />
              Available (visible on the website)
            </label>

            <div className="modal-actions">
              <button type="button" className="btn-outline" onClick={() => setEditingId(null)}>Cancel</button>
              <button className="btn-primary" disabled={saving || uploading}>{saving ? 'Saving...' : 'Save product'}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title="Delete product?" onClose={() => setDeleting(null)}>
          <p>"{deleting.title}" will be removed permanently.</p>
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