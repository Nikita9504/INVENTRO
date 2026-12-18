const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [orders] = await db.query(`
      SELECT po.*, s.name AS supplier_name
      FROM purchase_orders po JOIN suppliers s ON s.id=po.supplier_id
      ORDER BY po.id DESC
    `);
    res.json({ orders });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  const { supplier_id, items } = req.body;
  if (!supplier_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Supplier and at least one product are required' });
  }
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    let grandTotal = 0;
    const prepared = [];
    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) throw Object.assign(new Error('Invalid item quantity'), { status: 400 });
      const [rows] = await connection.execute('SELECT purchase_price FROM products WHERE id=? FOR UPDATE', [item.product_id]);
      if (!rows.length) throw Object.assign(new Error('Product not found'), { status: 404 });
      const price = Number(rows[0].purchase_price);
      const subtotal = price * quantity;
      grandTotal += subtotal;
      prepared.push([item.product_id, quantity, price, subtotal]);
    }
    const [result] = await connection.execute(
      'INSERT INTO purchase_orders (supplier_id, status, grand_total, created_by) VALUES (?, ?, ?, ?)',
      [supplier_id, 'Pending', grandTotal, req.user.id]
    );
    for (const item of prepared) {
      await connection.execute(
        'INSERT INTO purchase_order_items (purchase_order_id, product_id, quantity, purchase_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [result.insertId, ...item]
      );
    }
    await connection.commit();
    res.status(201).json({ message: 'Purchase order created successfully', orderId: result.insertId });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally { connection.release(); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [orders] = await db.query(`
      SELECT po.*, s.name AS supplier_name, s.company_name, s.contact_number, s.email, s.address
      FROM purchase_orders po JOIN suppliers s ON s.id=po.supplier_id WHERE po.id=?
    `, [req.params.id]);
    if (!orders.length) return res.status(404).json({ message: 'Purchase order not found' });
    const [items] = await db.query(`
      SELECT poi.*, p.name AS product_name
      FROM purchase_order_items poi JOIN products p ON p.id=poi.product_id
      WHERE poi.purchase_order_id=?
    `, [req.params.id]);
    res.json({ order: orders[0], items });
  } catch (error) { next(error); }
});

router.put('/:id/status', async (req, res, next) => {
  const status = req.body.status;
  if (!['Pending','Ordered','Received','Cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid order status' });
  }
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const [orders] = await connection.execute('SELECT * FROM purchase_orders WHERE id=? FOR UPDATE', [req.params.id]);
    if (!orders.length) {
      await connection.rollback();
      return res.status(404).json({ message: 'Purchase order not found' });
    }
    const order = orders[0];
    if (status === 'Received' && order.status !== 'Received') {
      const [items] = await connection.execute('SELECT * FROM purchase_order_items WHERE purchase_order_id=?', [req.params.id]);
      for (const item of items) {
        const [products] = await connection.execute('SELECT quantity, name FROM products WHERE id=? FOR UPDATE', [item.product_id]);
        if (!products.length) throw Object.assign(new Error('Product not found'), { status: 404 });
        const previous = Number(products[0].quantity);
        const nextQuantity = previous + Number(item.quantity);
        await connection.execute('UPDATE products SET quantity=? WHERE id=?', [nextQuantity, item.product_id]);
        await connection.execute(`
          INSERT INTO stock_history (product_id, transaction_type, quantity, previous_quantity, new_quantity, note, created_by)
          VALUES (?, 'IN', ?, ?, ?, ?, ?)
        `, [item.product_id, item.quantity, previous, nextQuantity, `Purchase order #${req.params.id} received`, req.user.id]);
      }
      await connection.execute('UPDATE purchase_orders SET status=?, received_at=CURRENT_TIMESTAMP WHERE id=?', [status, req.params.id]);
    } else {
      await connection.execute('UPDATE purchase_orders SET status=? WHERE id=?', [status, req.params.id]);
    }
    await connection.commit();
    res.json({ message: 'Purchase order status updated successfully' });
  } catch (error) {
    await connection.rollback();
    next(error);
  } finally { connection.release(); }
});

module.exports = router;
