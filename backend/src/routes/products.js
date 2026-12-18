const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

function validateProduct(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: 'Please correct the product fields', errors: errors.array() });
  }
  next();
}

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    const category = (req.query.category || '').trim();
    const sort = (req.query.sort || '').trim();
    let sql = `SELECT id, name, category, category_id, description, quantity, purchase_price, selling_price, minimum_stock_level,
               date_added, created_at, updated_at FROM products`;
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push('(name LIKE ? OR category LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category) {
      conditions.push('category = ?');
      params.push(category);
    }
    if (conditions.length) sql += ` WHERE ${conditions.join(' AND ')}`;

    const sorts = {
      purchase_asc: 'purchase_price ASC',
      purchase_desc: 'purchase_price DESC',
      selling_asc: 'selling_price ASC',
      selling_desc: 'selling_price DESC',
      quantity_asc: 'quantity ASC',
      quantity_desc: 'quantity DESC'
    };
    sql += ` ORDER BY ${sorts[sort] || 'id DESC'}`;

    const [products] = await db.query(sql, params);
    res.json({ products });
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT id, name, category, category_id, description, quantity, purchase_price, selling_price, minimum_stock_level,
              date_added, created_at, updated_at FROM products WHERE id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ product: rows[0] });
  } catch (error) {
    next(error);
  }
});

router.post('/',
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('category').trim().notEmpty().isLength({ max: 100 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 5000 }),
  body('quantity').isInt({ min: 0 }),
  body('minimum_stock_level').optional().isInt({ min: 0 }),
  body('purchase_price').isFloat({ min: 0 }),
  body('selling_price').isFloat({ min: 0 }),
  validateProduct,
  async (req, res, next) => {
    try {
      const { name, category, category_id, description, quantity, minimum_stock_level, purchase_price, selling_price } = req.body;
      const [result] = await db.query(
        `INSERT INTO products
         (name, category, category_id, description, quantity, purchase_price, selling_price, minimum_stock_level, date_added, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
        [name, category, category_id || null, description || null, Number(quantity), Number(purchase_price), Number(selling_price), Number(minimum_stock_level || 10)]
      );
      const [rows] = await db.query(
        `SELECT id, name, category, category_id, description, quantity, purchase_price, selling_price, minimum_stock_level,
         date_added, created_at, updated_at FROM products WHERE id = ?`,
        [result.insertId]
      );
      res.status(201).json({ message: 'Product added successfully', product: rows[0] });
    } catch (error) {
      next(error);
    }
  }
);

router.put('/:id',
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('category').trim().notEmpty().isLength({ max: 100 }),
  body('description').optional({ values: 'falsy' }).isLength({ max: 5000 }),
  body('quantity').isInt({ min: 0 }),
  body('minimum_stock_level').optional().isInt({ min: 0 }),
  body('purchase_price').isFloat({ min: 0 }),
  body('selling_price').isFloat({ min: 0 }),
  validateProduct,
  async (req, res, next) => {
    try {
      const { name, category, category_id, description, quantity, minimum_stock_level, purchase_price, selling_price } = req.body;
      const [result] = await db.query(
        `UPDATE products
         SET name = ?, category = ?, category_id = ?, description = ?, quantity = ?, purchase_price = ?, selling_price = ?, minimum_stock_level = ?
         WHERE id = ?`,
        [name, category, category_id || null, description || null, Number(quantity), Number(purchase_price), Number(selling_price), Number(minimum_stock_level || 10), req.params.id]
      );
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
      const [rows] = await db.query(
        `SELECT id, name, category, category_id, description, quantity, purchase_price, selling_price, minimum_stock_level,
         date_added, created_at, updated_at FROM products WHERE id = ?`,
        [req.params.id]
      );
      res.json({ message: 'Product updated successfully', product: rows[0] });
    } catch (error) {
      next(error);
    }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
