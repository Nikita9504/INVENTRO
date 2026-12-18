const express = require('express');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [categories] = await db.query('SELECT * FROM categories ORDER BY name');
    res.json({ categories });
  } catch (error) { next(error); }
});

router.post('/', body('name').trim().notEmpty().isLength({ max: 100 }), async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Category name is required' });
  try {
    const [result] = await db.query('INSERT INTO categories (name) VALUES (?)', [req.body.name]);
    res.status(201).json({ message: 'Category added successfully', category: { id: result.insertId, name: req.body.name } });
  } catch (error) { next(error); }
});

router.put('/:id', body('name').trim().notEmpty().isLength({ max: 100 }), async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Category name is required' });
  try {
    const [result] = await db.query('UPDATE categories SET name = ? WHERE id = ?', [req.body.name, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Category not found' });
    await db.query('UPDATE products SET category = ? WHERE category_id = ?', [req.body.name, req.params.id]);
    res.json({ message: 'Category updated successfully' });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [assigned] = await db.query('SELECT id FROM products WHERE category_id = ? LIMIT 1', [req.params.id]);
    if (assigned.length) return res.status(409).json({ message: 'Category is assigned to products. Reassign those products first.' });
    const [result] = await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) { next(error); }
});

module.exports = router;
