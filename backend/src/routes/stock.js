const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/history', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT sh.id, sh.product_id, p.name AS product_name, sh.transaction_type,
             sh.quantity, sh.previous_quantity, sh.new_quantity, sh.note,
             sh.created_at, u.name AS created_by
      FROM stock_history sh
      JOIN products p ON p.id = sh.product_id
      LEFT JOIN users u ON u.id = sh.created_by
      ORDER BY sh.created_at DESC, sh.id DESC
      LIMIT 500
    `);
    res.json({ history: rows });
  } catch (error) {
    next(error);
  }
});

router.post('/:id',
  body('type').isIn(['IN', 'OUT']),
  body('quantity').isInt({ min: 1 }),
  body('note').optional({ values: 'falsy' }).trim().isLength({ max: 255 }),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Invalid stock transaction', errors: errors.array() });
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.execute(
        'SELECT id, name, quantity FROM products WHERE id = ? FOR UPDATE',
        [req.params.id]
      );

      if (rows.length === 0) {
        await connection.rollback();
        return res.status(404).json({ message: 'Product not found' });
      }

      const product = rows[0];
      const amount = Number(req.body.quantity);
      const type = req.body.type;
      let newQuantity = type === 'IN'
        ? product.quantity + amount
        : product.quantity - amount;

      if (newQuantity < 0) {
        await connection.rollback();
        return res.status(400).json({ message: 'Stock out quantity cannot exceed available stock' });
      }

      await connection.execute(
        'UPDATE products SET quantity = ? WHERE id = ?',
        [newQuantity, product.id]
      );
      await connection.execute(
        `INSERT INTO stock_history
         (product_id, transaction_type, quantity, previous_quantity, new_quantity, note, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [product.id, type, amount, product.quantity, newQuantity, req.body.note || null, req.user.id]
      );

      await connection.commit();
      res.json({
        message: `Stock ${type === 'IN' ? 'added' : 'removed'} successfully`,
        product: { id: product.id, name: product.name, quantity: newQuantity }
      });
    } catch (error) {
      await connection.rollback();
      next(error);
    } finally {
      connection.release();
    }
  }
);

module.exports = router;
