import { useState } from 'react';
import { useToast } from '../context/ToastContext';
import useSeo from '../hooks/useSeo';

const CONTACT_EMAIL = 'aegon0911@gmail.com';

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  useSeo('Contact', 'Get in touch with the Urbanshop team.');

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Message from ${form.name}`);
    const body = encodeURIComponent(`${form.message}\n\nFrom: ${form.name} (${form.email})`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    showToast('Opening your email app...');
  };

  return (
    <div className="page static-page">
      <h1 className="page-title">Contact us</h1>
      <p className="lead">Questions about a product or the site? Send us a message.</p>

      <div className="contact-grid">
        <div className="info-card">
          <h3>Get in touch</h3>
          <p>Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
          <p>Built at AIMLCore.com</p>
          <p className="muted">
            For order, delivery or refund questions, please contact the seller you bought from, since purchases are completed on their site.
          </p>
        </div>

        <form className="info-card" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Your name</label>
            <input value={form.name} onChange={(e) => setField('name', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Your email</label>
            <input type="email" value={form.email} onChange={(e) => setField('email', e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Message</label>
            <textarea rows={5} value={form.message} onChange={(e) => setField('message', e.target.value)} required />
          </div>
          <button className="btn-primary">Send message</button>
        </form>
      </div>
    </div>
  );
}