const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    let sql = 'SELECT * FROM suppliers';
    const params = [];
    if (search) { sql += ' WHERE name LIKE ? OR company_name LIKE ? OR email LIKE ?'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    sql += ' ORDER BY id DESC';
    const [suppliers] = await db.query(sql, params);
    res.json({ suppliers });
  } catch (error) { next(error); }
});

const validators = [
  body('name').trim().notEmpty().isLength({ max: 150 }),
  body('email').optional({ values: 'falsy' }).isEmail(),
  body('contact_number').optional().isLength({ max: 50 })
];

router.post('/', validators, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Please correct supplier fields', errors: errors.array() });
  try {
    const { name, company_name, contact_number, email, address } = req.body;
    const [result] = await db.query(
      'INSERT INTO suppliers (name, company_name, contact_number, email, address) VALUES (?, ?, ?, ?, ?)',
      [name, company_name || null, contact_number || null, email || null, address || null]
    );
    res.status(201).json({ message: 'Supplier added successfully', supplier: { id: result.insertId, name } });
  } catch (error) { next(error); }
});

router.put('/:id', validators, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Please correct supplier fields', errors: errors.array() });
  try {
    const { name, company_name, contact_number, email, address } = req.body;
    const [result] = await db.query(
      'UPDATE suppliers SET name=?, company_name=?, contact_number=?, email=?, address=? WHERE id=?',
      [name, company_name || null, contact_number || null, email || null, address || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier updated successfully' });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [orders] = await db.query('SELECT id FROM purchase_orders WHERE supplier_id=? LIMIT 1', [req.params.id]);
    if (orders.length) return res.status(409).json({ message: 'Supplier is used by purchase orders and cannot be deleted' });
    const [result] = await db.query('DELETE FROM suppliers WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) { next(error); }
});

module.exports = router;
