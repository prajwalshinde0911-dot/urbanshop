import { Link } from 'react-router-dom';
import useSeo from '../hooks/useSeo';

export default function About() {
  useSeo('About', 'Learn how Urbanshop curates products from trusted sellers.');
  return (
    <div className="page static-page">
      <h1 className="page-title">About Urbanshop</h1>
      <p className="lead">
        Urbanshop is a curated storefront. We find good products from trusted sellers and present them clearly, so you can discover what you need in one place.
      </p>

      <div className="cards-3">
        <div className="info-card">
          <h3>We curate</h3>
          <p>Every product is added by our team, with clear photos, prices and details.</p>
        </div>
        <div className="info-card">
          <h3>Sellers deliver</h3>
          <p>When you click Buy Now, you go to the seller's own website to complete the purchase.</p>
        </div>
        <div className="info-card">
          <h3>We stay transparent</h3>
          <p>We never take payments on this site. Prices and availability are confirmed by the seller.</p>
        </div>
      </div>

      <p className="disclosure">
        Some product links may be affiliate links, which means Urbanshop may earn a commission if you buy, at no extra cost to you.
      </p>

      <Link to="/products" className="btn-primary">Start shopping</Link>
    </div>
  );
}