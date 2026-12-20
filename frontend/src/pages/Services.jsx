import { Link } from 'react-router-dom';
import useSeo from '../hooks/useSeo';

const services = [
  { title: 'Curated catalogue', text: 'Hand-picked products across categories, added and checked by our team.' },
  { title: 'Search and filters', text: 'Narrow products by category, price range and location, and sort the way you like.' },
  { title: 'Wishlist', text: 'Save products for later with one tap. Your list is kept with your account.' },
  { title: 'Direct seller links', text: "Buy Now opens the seller's page in a new tab, so you always buy from the source." },
];

export default function Services() {
  useSeo('Services', 'What Urbanshop offers: curated products, search, wishlist and direct seller links.');
  return (
    <div className="page static-page">
      <h1 className="page-title">Our Services</h1>
      <p className="lead">What you can do on Urbanshop.</p>
      <div className="cards-2">
        {services.map((s) => (
          <div key={s.title} className="info-card">
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
      <Link to="/products" className="btn-primary">Browse products</Link>
    </div>
  );
}