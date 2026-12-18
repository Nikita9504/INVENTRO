import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import api from '../api';
import Message from '../components/Message';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [error, setError] = useState('');

  const [charts, setCharts] = useState(null);

  function loadDashboard() {
    api.get('/dashboard')
      .then(({ data }) => {
        setSummary(data.summary);
        setLowStock(data.lowStock);
        setCharts(data.charts);
        setError('');
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard'));
  }

  useEffect(() => {
    loadDashboard();
    const interval = window.setInterval(loadDashboard, 10000);
    return () => window.clearInterval(interval);
  }, []);

  const cards = summary ? [
    ['Total Products', summary.total_products],
    ['Total Stock Quantity', summary.total_stock_quantity],
    ['Total Purchase Value', currency(summary.total_purchase_value)],
    ['Total Selling Value', currency(summary.total_selling_value)],
    ['Low Stock Items', summary.low_stock_items],
    ['Out of Stock Items', summary.out_of_stock_products],
    ['Total Suppliers', summary.total_suppliers],
    ['Total Purchase Orders', summary.total_purchase_orders]
  ] : [];

  function currency(value) {
    return Number(value || 0).toLocaleString(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2
    });
  }

  return (
    <>
      <h1>Dashboard</h1>
      <Message type="error" text={error} />
      <div className="summary-grid">
        {cards.map(([label, value]) => (
          <section className="summary-box" key={label}>
            <span>{label}</span>
            <strong>{value}</strong>
          </section>
        ))}
      </div>
      {summary && (
        <div className="profit-note">
          <strong>Expected/Potential Profit:</strong> {currency(summary.expected_profit)}
        </div>
      )}

      {charts && (
        <div className="chart-grid">
          <section className="chart-box">
            <h2>Monthly Purchase vs Selling Value</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.monthlyValues}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="purchase" name="Purchase Value" fill="#6b7280" />
                <Bar dataKey="selling" name="Selling Value" fill="#276749" />
              </BarChart>
            </ResponsiveContainer>
          </section>
          <section className="chart-box">
            <h2>Product-wise Stock Quantity</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.productStock} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={100} />
                <Tooltip />
                <Legend />
                <Bar dataKey="quantity" name="Quantity" fill="#276749" />
              </BarChart>
            </ResponsiveContainer>
          </section>
          <section className="chart-box">
            <h2>Category-wise Stock Distribution</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.categoryStock}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="quantity" name="Stock Quantity" fill="#4b5563" />
              </BarChart>
            </ResponsiveContainer>
          </section>
          <section className="chart-box">
            <h2>Monthly Stock In vs Stock Out</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={charts.monthlyStock}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="stock_in" name="Stock In" fill="#276749" />
                <Bar dataKey="stock_out" name="Stock Out" fill="#b42318" />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </div>
      )}

      <h2>Low Stock Products</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Product ID</th><th>Name</th><th>Category</th><th>Quantity</th></tr>
          </thead>
          <tbody>
            {lowStock.length === 0 ? (
              <tr><td colSpan="4" className="empty">No low-stock products</td></tr>
            ) : lowStock.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td><td>{product.name}</td><td>{product.category}</td><td>{product.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
