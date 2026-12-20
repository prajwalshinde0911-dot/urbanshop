import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { getAddresses } from '../api/addresses';
import { getMyClicks } from '../api/analytics';
import { PLACEHOLDER_IMAGE } from '../constants';
import useSeo from '../hooks/useSeo';

export default function Account() {
  const { user } = useAuth();
  const { items } = useWishlist();
  const [addresses, setAddresses] = useState([]);
  const [clicks, setClicks] = useState([]);
  useSeo('My Account');

  useEffect(() => {
    getAddresses().then(setAddresses).catch(() => {});
    getMyClicks().then(setClicks).catch(() => {});
  }, []);

  const saved = items.map((i) => i.products).filter(Boolean);
  const initial = (user?.full_name || user?.email || '?').charAt(0).toUpperCase();

  const imgFallback = (e) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = PLACEHOLDER_IMAGE;
  };

  return (
    <div className="page">
      <div className="profile-head">
        <div className="avatar">{initial}</div>
        <div>
          <h1 className="page-title">{user?.full_name || 'My Account'}</h1>
          <p className="page-sub">
            {user?.email} · <span className="badge badge-green">{user?.role}</span>
          </p>
        </div>
      </div>

      <div className="panel-grid">
        <div className="panel">
          <h3>Saved products ({saved.length})</h3>
          {saved.length === 0 ? (
            <p className="muted">Nothing saved yet.</p>
          ) : (
            saved.slice(0, 4).map((p) => (
              <Link key={p.id} to={`/products/${p.id}`} className="mini-row">
                <img src={p.images?.[0] || PLACEHOLDER_IMAGE} alt="" onError={imgFallback} />
                <span>{p.title}</span>
              </Link>
            ))
          )}
          <p className="panel-link"><Link to="/wishlist">View wishlist →</Link></p>
        </div>

        <div className="panel">
          <h3>Saved addresses ({addresses.length})</h3>
          {addresses.length === 0 ? (
            <p className="muted">No addresses saved.</p>
          ) : (
            addresses.slice(0, 3).map((a) => (
              <p key={a.id} className="mini-text">
                {a.line1}, {a.city} {a.pincode} {a.is_default && <span className="badge badge-green">Default</span>}
              </p>
            ))
          )}
          <p className="panel-link"><Link to="/addresses">Manage addresses →</Link></p>
        </div>

        <div className="panel">
          <h3>Click history</h3>
          {clicks.length === 0 ? (
            <p className="muted">Products you open with Buy Now will appear here.</p>
          ) : (
            clicks.slice(0, 8).map((c, i) => (
              <Link key={i} to={`/products/${c.product.id}`} className="mini-row">
                <img src={c.product.images?.[0] || PLACEHOLDER_IMAGE} alt="" onError={imgFallback} />
                <span>
                  {c.product.title}
                  <small>{new Date(c.clicked_at).toLocaleString()}</small>
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}