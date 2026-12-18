import { useEffect, useState } from 'react';
import api from '../api';
import Message from '../components/Message';

export default function StockHistory() {
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/stock/history')
      .then(({ data }) => setHistory(data.history))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load stock history'));
  }, []);

  return (
    <>
      <h1>Stock History</h1>
      <Message type="error" text={error} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Date</th><th>Product</th><th>Type</th>
              <th>Quantity</th><th>Previous</th><th>New</th><th>Note</th><th>User</th>
            </tr>
          </thead>
          <tbody>
            {history.length === 0 ? (
              <tr><td colSpan="9" className="empty">No transactions found</td></tr>
            ) : history.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{new Date(item.created_at).toLocaleString()}</td>
                <td>{item.product_name} (#{item.product_id})</td>
                <td><span className={`stock-type ${item.transaction_type.toLowerCase()}`}>{item.transaction_type}</span></td>
                <td>{item.quantity}</td><td>{item.previous_quantity}</td><td>{item.new_quantity}</td>
                <td>{item.note || '-'}</td><td>{item.created_by || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
