import { useEffect, useState } from 'react';
import api from '../api';
import Message from '../components/Message';

const emptyForm = {
  name: '',
  category: '',
  category_id: '',
  description: '',
  quantity: 0,
  minimum_stock_level: 10,
  purchase_price: '',
  selling_price: ''
};

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sort, setSort] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [stock, setStock] = useState({ type: 'IN', quantity: '', note: '' });
  const [stockProduct, setStockProduct] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function loadProducts(searchValue = '') {
    api.get('/products', {
      params: {
        search: searchValue || undefined,
        category: categoryFilter || undefined,
        sort: sort || undefined
      }
    })
      .then(({ data }) => setProducts(data.products))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load products'));
  }

  useEffect(() => { loadProducts(search); }, [categoryFilter, sort]);
  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories)).catch(() => {});
  }, []);

  function submitProduct(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    const request = editingId
      ? api.put(`/products/${editingId}`, form)
      : api.post('/products', form);
    request
      .then(({ data }) => {
        setMessage(data.message);
        setForm(emptyForm);
        setEditingId(null);
        loadProducts(search);
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to save product'));
  }

  function editProduct(product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      category_id: product.category_id || '',
      description: product.description || '',
      quantity: product.quantity,
      minimum_stock_level: product.minimum_stock_level,
      purchase_price: product.purchase_price,
      selling_price: product.selling_price
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function deleteProduct(product) {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    setMessage('');
    setError('');
    api.delete(`/products/${product.id}`)
      .then(({ data }) => {
        setMessage(data.message);
        loadProducts(search);
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to delete product'));
  }

  function submitStock(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    api.post(`/stock/${stockProduct.id}`, stock)
      .then(({ data }) => {
        setMessage(data.message);
        setStockProduct(null);
        setStock({ type: 'IN', quantity: '', note: '' });
        loadProducts(search);
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to update stock'));
  }

  function formatDate(value) {
    return value ? new Date(value).toLocaleDateString() : '';
  }

  return (
    <>
      <h1>Products</h1>
      <Message text={message} />
      <Message type="error" text={error} />

      <section className="panel">
        <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>
        <form className="product-form" onSubmit={submitProduct}>
          <div>
            <label>Name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div>
            <label>Category</label>
            <select value={form.category_id} onChange={(e) => {
              const category = categories.find((item) => String(item.id) === e.target.value);
              setForm({ ...form, category_id: e.target.value, category: category?.name || '' });
            }} required>
              <option value="">Select category</option>
              {categories.map((category) => (
                <option value={category.id} key={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label>Quantity</label>
            <input type="number" min="0" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} required />
          </div>
          <div>
            <label>Minimum Stock Level</label>
            <input type="number" min="0" value={form.minimum_stock_level} onChange={(e) => setForm({ ...form, minimum_stock_level: e.target.value })} required />
          </div>
          <div>
            <label>Purchase Price</label>
            <input type="number" min="0" step="0.01" value={form.purchase_price} onChange={(e) => setForm({ ...form, purchase_price: e.target.value })} required />
          </div>
          <div>
            <label>Selling Price</label>
            <input type="number" min="0" step="0.01" value={form.selling_price} onChange={(e) => setForm({ ...form, selling_price: e.target.value })} required />
          </div>
          <div className="form-actions">
            <button className="button primary" type="submit">{editingId ? 'Update Product' : 'Add Product'}</button>
            {editingId && (
              <button className="button secondary" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <div className="toolbar">
        <input
          aria-label="Search products"
          placeholder="Search by name or category"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            loadProducts(e.target.value);
          }}
        />
        <select aria-label="Filter by category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option value={category.name} key={category.id}>{category.name}</option>
          ))}
        </select>
        <select aria-label="Sort products" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort</option>
          <option value="purchase_asc">Purchase Price: Low to High</option>
          <option value="purchase_desc">Purchase Price: High to Low</option>
          <option value="selling_asc">Selling Price: Low to High</option>
          <option value="selling_desc">Selling Price: High to Low</option>
          <option value="quantity_asc">Quantity: Low to High</option>
          <option value="quantity_desc">Quantity: High to Low</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Product ID</th><th>Product Name</th><th>Category</th>
              <th>Quantity</th><th>Purchase Price</th><th>Selling Price</th>
              <th>Profit Per Unit</th><th>Date Added</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="9" className="empty">No products found</td></tr>
            ) : products.map((product) => (
              <tr key={product.id} className={product.quantity === 0 ? 'out-row' : product.quantity <= 10 ? 'low-row' : ''}>
                <td>{product.id}</td><td>{product.name}</td><td>{product.category}</td>
                <td>{product.quantity}</td>
                <td>{Number(product.purchase_price).toFixed(2)}</td>
                <td>{Number(product.selling_price).toFixed(2)}</td>
                <td>{(Number(product.selling_price) - Number(product.purchase_price)).toFixed(2)}</td>
                <td>{formatDate(product.date_added)}</td>
                <td className="actions">
                  <button className="link-button" onClick={() => setStockProduct(product)}>Stock</button>
                  <button className="link-button" onClick={() => editProduct(product)}>Edit</button>
                  <button className="link-button danger" onClick={() => deleteProduct(product)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {stockProduct && (
        <div className="modal-backdrop" role="presentation">
          <form className="modal" onSubmit={submitStock}>
            <h2>Update Stock: {stockProduct.name}</h2>
            <label>Transaction</label>
            <select value={stock.type} onChange={(e) => setStock({ ...stock, type: e.target.value })}>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
            </select>
            <label>Quantity</label>
            <input type="number" min="1" value={stock.quantity} onChange={(e) => setStock({ ...stock, quantity: e.target.value })} required />
            <label>Note</label>
            <input value={stock.note} onChange={(e) => setStock({ ...stock, note: e.target.value })} />
            <div className="form-actions">
              <button className="button primary" type="submit">Update Stock</button>
              <button className="button secondary" type="button" onClick={() => setStockProduct(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
