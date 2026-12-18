import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight, BarChart3, Boxes, Building2, Check, ChevronRight, ClipboardCheck,
  Contact, LayoutDashboard, Menu, Package, PackageCheck, PieChart, Search,
  ShieldCheck, ShoppingCart, Truck, Users, Warehouse, X
} from 'lucide-react';
import {
  Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import api from '../api';
import Message from '../components/Message';

const navItems = [
  ['home', 'Home'],
  ['features', 'Features'],
  ['solutions', 'Solutions'],
  ['about', 'About'],
  ['contact', 'Contact']
];

const featureCards = [
  [LayoutDashboard, 'Dashboard Analytics', 'Monitor inventory statistics, stock values, and business performance.'],
  [Package, 'Product Management', 'Add, edit, delete, search, and organize products.'],
  [Boxes, 'Category Management', 'Organize products into clear and manageable categories.'],
  [Users, 'Supplier Management', 'Maintain supplier details and contact information.'],
  [Truck, 'Stock Management', 'Track stock-in and stock-out transactions with complete history.'],
  [ShoppingCart, 'Purchase Orders', 'Manage suppliers, purchases, quantities, and order status.'],
  [BarChart3, 'Reports & Export', 'Generate inventory reports and export data as CSV files.'],
  [ClipboardCheck, 'Low Stock Alerts', 'Identify products that need restocking before they run out.']
];

const previewChart = [
  { month: 'Jan', purchase: 62, selling: 78 },
  { month: 'Feb', purchase: 68, selling: 84 },
  { month: 'Mar', purchase: 74, selling: 92 },
  { month: 'Apr', purchase: 71, selling: 88 },
  { month: 'May', purchase: 82, selling: 105 },
  { month: 'Jun', purchase: 88, selling: 112 }
];

const categoryChart = [
  { name: 'Electronics', quantity: 46 },
  { name: 'Office', quantity: 32 },
  { name: 'Furniture', quantity: 24 },
  { name: 'Other', quantity: 18 }
];

export default function Landing() {
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = navItems
      .map(([id]) => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setFeedback('');
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.post('/messages', form);
      setFeedback(data.message);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to send message');
    } finally {
      setSubmitting(false);
    }
  }

  const reveal = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 18 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.16 },
        transition: { duration: 0.55, ease: 'easeOut' }
      };

  return (
    <div className="landing">
      <header className={`landing-header ${scrolled ? 'scrolled' : ''}`}>
        <a className="landing-brand" href="#home" aria-label="Inventro home">
          <span className="brand-mark"><PackageCheck size={22} strokeWidth={2} /></span>
          <span>INVENTRO</span>
        </a>
        <nav className={menuOpen ? 'open' : ''} aria-label="Main navigation">
          {navItems.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className={activeSection === id ? 'active' : ''}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="landing-nav-actions">
          <Link className="landing-login" to="/login">Login</Link>
          <motion.div whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link className="button primary landing-start" to="/login">Get Started</Link>
          </motion.div>
        </div>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <main>
        <section id="home" className="landing-hero">
          <div className="hero-copy">
            <motion.div
              initial={reduceMotion ? undefined : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="hero-badge"
            >
              <span><Check size={13} /></span> SMART INVENTORY MANAGEMENT
            </motion.div>
            <motion.h1
              initial={reduceMotion ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              Take Control of Your Inventory. <span>Grow Your Business.</span>
            </motion.h1>
            <motion.p
              initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="hero-description"
            >
              Manage products, track stock movements, organize suppliers, and monitor your business performance — all from one simple and powerful platform.
            </motion.p>
            <motion.div
              initial={reduceMotion ? undefined : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="hero-actions"
            >
              <motion.div whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link className="button primary hero-button" to="/login">
                  Get Started <ArrowRight size={17} />
                </Link>
              </motion.div>
              <a className="button secondary hero-button" href="#features">Explore Features</a>
            </motion.div>
            <motion.div
              initial={reduceMotion ? undefined : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34 }}
              className="trust-points"
            >
              <span><ShieldCheck size={16} /> Easy Stock Management</span>
              <span><BarChart3 size={16} /> Real-Time Inventory Insights</span>
              <span><LockIcon /> Secure Admin Access</span>
            </motion.div>
          </div>

          <motion.div
            initial={reduceMotion ? undefined : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: 'easeOut' }}
            className="hero-preview"
            aria-label="Inventro dashboard preview"
          >
            <div className="preview-window">
              <div className="preview-topbar">
                <span className="preview-logo"><PackageCheck size={15} /> INVENTRO</span>
                <div className="preview-user">A</div>
              </div>
              <div className="preview-body">
                <aside className="preview-sidebar">
                  <span className="active"><LayoutDashboard size={14} /></span>
                  <span><Package size={14} /></span>
                  <span><Warehouse size={14} /></span>
                  <span><Users size={14} /></span>
                </aside>
                <div className="preview-content">
                  <div className="preview-heading"><span>Dashboard</span><small>UI preview</small></div>
                  <div className="preview-cards">
                    <PreviewCard label="Total Products" value="248" tone="blue" />
                    <PreviewCard label="Total Stock" value="1,842" tone="green" />
                    <PreviewCard label="Inventory Value" value="$86.4K" tone="violet" />
                    <PreviewCard label="Low Stock" value="12" tone="amber" />
                  </div>
                  <div className="preview-chart-card">
                    <div className="preview-chart-title"><strong>Inventory Overview</strong><span>Last 6 months</span></div>
                    <div className="preview-bars" aria-hidden="true">
                      {[48, 58, 52, 68, 76, 88].map((height, index) => (
                        <motion.span
                          key={index}
                          initial={reduceMotion ? undefined : { height: 8 }}
                          animate={{ height: `${height}%` }}
                          transition={{ duration: 0.55, delay: 0.55 + index * 0.06 }}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="preview-activity">
                    <strong>Recent Stock Activity</strong>
                    <div><span className="activity-dot in">+</span><b>Wireless Mouse</b><small>Stock in · 24</small></div>
                    <div><span className="activity-dot out">−</span><b>Office Chair</b><small>Stock out · 6</small></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="highlight-strip" aria-label="Key capabilities">
          {[
            [Search, 'Smart Inventory Tracking'],
            [Package, 'Organized Product Management'],
            [ShoppingCart, 'Efficient Purchase Management'],
            [PieChart, 'Easy Reporting']
          ].map(([Icon, label]) => (
            <motion.div key={label} {...reveal} whileHover={reduceMotion ? undefined : { y: -3 }} className="highlight-item">
              <span><Icon size={20} /></span>
              <strong>{label}</strong>
              <ChevronRight size={17} className="highlight-arrow" />
            </motion.div>
          ))}
        </section>

        <motion.section id="features" className="landing-section landing-features" {...reveal}>
          <div className="section-heading centered">
            <span className="section-label">PLATFORM FEATURES</span>
            <h2>Everything You Need to Manage Your Inventory</h2>
            <p>Powerful tools designed to make your inventory operations simpler and more organized.</p>
          </div>
          <div className="feature-grid landing-feature-grid">
            {featureCards.map(([Icon, title, text], index) => (
              <motion.article
                key={title}
                initial={reduceMotion ? undefined : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: reduceMotion ? 0 : index * 0.035 }}
                whileHover={reduceMotion ? undefined : { y: -5 }}
                className="landing-feature-card"
              >
                <span className="feature-icon"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="feature-link">Learn more <ArrowRight size={15} /></span>
              </motion.article>
            ))}
          </div>
        </motion.section>

        <motion.section id="solutions" className="dashboard-showcase" {...reveal}>
          <div className="showcase-heading">
            <div className="section-heading">
              <span className="section-label">DASHBOARD OVERVIEW</span>
              <h2>Your Entire Inventory at a Glance</h2>
              <p>Stay informed with a centralized dashboard that helps you monitor stock levels, product values, and inventory activities.</p>
            </div>
            <span className="preview-badge">Dashboard UI preview</span>
          </div>
          <div className="showcase-window">
            <div className="showcase-sidebar">
              <span className="showcase-brand"><PackageCheck size={18} /></span>
              {[LayoutDashboard, Package, Boxes, Users, ShoppingCart, BarChart3].map((Icon, index) => (
                <span key={index} className={index === 0 ? 'active' : ''}><Icon size={17} /></span>
              ))}
            </div>
            <div className="showcase-main">
              <div className="showcase-title"><div><span>Dashboard</span><small>Inventory overview</small></div><span className="showcase-avatar">A</span></div>
              <div className="showcase-cards">
                <div><span>Total Products</span><strong>248</strong><small><i className="positive">+8%</i> from last month</small></div>
                <div><span>Inventory Value</span><strong>$86.4K</strong><small><i className="positive">+12%</i> from last month</small></div>
                <div><span>Low Stock Items</span><strong>12</strong><small>Needs attention</small></div>
              </div>
              <div className="showcase-charts">
                <div className="showcase-chart">
                  <div><strong>Purchase vs Selling Value</strong><small>Monthly</small></div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={previewChart}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="month" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Bar dataKey="purchase" fill="#93a4b8" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="selling" fill="#276749" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="showcase-chart">
                  <div><strong>Category-wise Stock</strong><small>Quantity</small></div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={categoryChart}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} />
                      <Tooltip />
                      <Bar dataKey="quantity" fill="#4f72a8" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="showcase-table">
                <div className="showcase-table-head"><strong>Recent Stock Activity</strong><span>View all</span></div>
                <div className="showcase-table-row"><b>Wireless Mouse</b><span>Stock in</span><strong>+24</strong></div>
                <div className="showcase-table-row"><b>Office Chair</b><span>Stock out</span><strong className="negative">−6</strong></div>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section className="landing-section how-section" {...reveal}>
          <div className="section-heading centered">
            <span className="section-label">HOW IT WORKS</span>
            <h2>Get Organized in Three Simple Steps</h2>
          </div>
          <div className="steps-grid">
            {[
              [ShieldCheck, '01', 'Secure Login', 'Access the inventory dashboard using administrator credentials.'],
              [Boxes, '02', 'Manage Your Inventory', 'Add products, manage suppliers, record stock movements, and create purchase orders.'],
              [BarChart3, '03', 'Track and Analyze', 'Monitor inventory performance through dashboards and downloadable reports.']
            ].map(([Icon, number, title, text], index) => (
              <motion.article key={title} {...reveal} transition={{ duration: 0.45, delay: index * 0.08 }} className="step-card">
                <span className="step-number">{number}</span>
                <span className="step-icon"><Icon size={24} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </motion.article>
            ))}
          </div>
        </motion.section>

        <motion.section className="benefits-section" {...reveal}>
          <div className="benefits-image">
            <img
              src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=82"
              alt="Warehouse workers organizing inventory for shipment"
              loading="lazy"
            />
          </div>
          <div className="benefits-copy">
            <span className="section-label">WHY CHOOSE INVENTRO</span>
            <h2>Inventory Management Made Simple</h2>
            <p>Bring everyday inventory work into one clear and dependable workspace.</p>
            <div className="benefits-list">
              {[
                'Centralized Inventory Management',
                'Accurate Stock Tracking',
                'Better Purchase Organization',
                'Easy Data Access',
                'Secure Administrator Authentication',
                'Simple and User-Friendly Interface'
              ].map((benefit) => (
                <div key={benefit}><span><Check size={15} /></span>{benefit}</div>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section id="about" className="about-section" {...reveal}>
          <div className="about-copy">
            <span className="section-label">ABOUT INVENTRO</span>
            <h2>Built for clearer, more organized operations</h2>
            <p>INVENTRO is a web-based inventory management solution designed to simplify business operations. It brings product management, supplier records, stock tracking, purchase orders, and reporting together in one centralized platform.</p>
            <p>Our goal is to make inventory management more organized, efficient, and accessible.</p>
            <a className="text-link" href="#features">Explore the platform <ArrowRight size={16} /></a>
          </div>
          <motion.div
            initial={reduceMotion ? undefined : { opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="about-image"
          >
            <img
              src="https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=82"
              alt="Organized warehouse shelving and stocked inventory"
              loading="lazy"
            />
          </motion.div>
        </motion.section>

        <motion.section id="contact" className="contact-section landing-contact" {...reveal}>
          <div className="contact-copy">
            <span className="section-label">CONTACT US</span>
            <h2>Have a question about INVENTRO?</h2>
            <p>Send a message to the administrator. We will review your inquiry through the admin inbox.</p>
            <div className="contact-detail"><span><Contact size={20} /></span><div><strong>Admin Inbox</strong><small>Messages are stored securely in the system.</small></div></div>
          </div>
          <form onSubmit={handleSubmit} className="contact-form">
            <Message text={feedback} />
            <Message type="error" text={error} />
            <div className="contact-form-grid">
              <label>Full Name<input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
              <label>Email Address<input name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
            </div>
            <label>Subject<input name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required /></label>
            <label>Message<textarea name="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required /></label>
            <motion.button
              type="submit"
              className="button primary contact-submit"
              disabled={submitting}
              whileHover={reduceMotion ? undefined : { scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
            >
              {submitting ? 'Sending...' : 'Submit Message'} <ArrowRight size={16} />
            </motion.button>
          </form>
        </motion.section>

        <motion.section className="landing-cta" {...reveal}>
          <div>
            <span className="section-label">START WITH INVENTRO</span>
            <h2>Ready to Manage Your Inventory Smarter?</h2>
            <p>Bring your inventory operations together with INVENTRO and make everyday management easier.</p>
          </div>
          <motion.div whileHover={reduceMotion ? undefined : { scale: 1.03 }} whileTap={{ scale: 0.98 }}>
            <Link className="button primary cta-button" to="/login">Get Started <ArrowRight size={17} /></Link>
          </motion.div>
        </motion.section>
      </main>

      <footer className="landing-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="landing-brand" href="#home"><span className="brand-mark"><PackageCheck size={20} /></span><span>INVENTRO</span></a>
            <p>A centralized inventory management platform for products, stock, suppliers, purchasing, and reporting.</p>
          </div>
          <div><strong>Quick Links</strong><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About</a><a href="#contact">Contact</a></div>
          <div><strong>Product</strong><Link to="/dashboard">Dashboard</Link><Link to="/products">Products</Link><Link to="/suppliers">Suppliers</Link><Link to="/reports">Reports</Link></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} INVENTRO. All rights reserved.</span></div>
      </footer>
    </div>
  );
}

function PreviewCard({ label, value, tone }) {
  return (
    <div className={`preview-card ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function LockIcon() {
  return <ShieldCheck size={16} />;
}
