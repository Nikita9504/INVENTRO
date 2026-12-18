const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();

router.post('/', async (req, res, next) => {
  const { name, email, subject, message } = req.body;
  if (!name || !email || !subject || !message) return res.status(400).json({ message: 'All contact fields are required' });
  try {
    await db.query('INSERT INTO messages (name,email,subject,message) VALUES (?, ?, ?, ?)', [name.trim(), email.trim(), subject.trim(), message.trim()]);
    res.status(201).json({ message: 'Thank you. Your message has been received.' });
  } catch (error) { next(error); }
});

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const search = (req.query.search || '').trim();
    let sql = 'SELECT * FROM messages';
    const params = [];
    if (search) { sql += ' WHERE name LIKE ? OR email LIKE ? OR subject LIKE ? OR message LIKE ?'; params.push(`%${search}%`,`%${search}%`,`%${search}%`,`%${search}%`); }
    sql += ' ORDER BY created_at DESC';
    const [messages] = await db.query(sql, params);
    res.json({ messages });
  } catch (error) { next(error); }
});

router.put('/:id/read', async (req, res, next) => {
  try {
    await db.query('UPDATE messages SET is_read=TRUE WHERE id=?', [req.params.id]);
    res.json({ message: 'Message marked as read' });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM messages WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Message not found' });
    res.json({ message: 'Message deleted successfully' });
  } catch (error) { next(error); }
});

module.exports = router;
