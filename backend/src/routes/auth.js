const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const db = require('../config/db');
const authenticate = require('../middleware/auth');

const router = express.Router();

const profileDirectory = path.join(__dirname, '..', '..', 'uploads', 'profiles');
fs.mkdirSync(profileDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: profileDirectory,
    filename: (req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `admin-${req.user.id}-${Date.now()}${extension}`);
    }
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(Object.assign(new Error('Only JPG, JPEG, PNG, and WebP images are allowed'), { status: 400 }));
    }
    callback(null, true);
  }
});

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    profile_image: row.profile_image,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function signedUserToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, username: user.username, email: user.email, profile_image: user.profile_image },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
}

router.post('/login',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Valid email and password are required', errors: errors.array() });
    }

    try {
      const [rows] = await db.query(
        'SELECT id, name, username, email, password_hash, profile_image, created_at, updated_at FROM users WHERE email = ? LIMIT 1',
        [req.body.email]
      );

      if (rows.length === 0) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const user = rows[0];
      const passwordMatches = await bcrypt.compare(req.body.password, user.password_hash);
      if (!passwordMatches) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const token = signedUserToken(user);

      res.json({
        token,
        user: publicUser(user)
      });
    } catch (error) {
      next(error);
    }
  }
);

router.get('/me', authenticate, async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, username, email, profile_image, created_at, updated_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'Admin profile not found' });
    res.json({ user: publicUser(rows[0]) });
  } catch (error) {
    next(error);
  }
});

router.put('/profile',
  authenticate,
  body('name').trim().notEmpty().isLength({ min: 2, max: 100 }),
  body('email').isEmail().normalizeEmail().isLength({ max: 255 }),
  body('username').trim().notEmpty().isLength({ min: 3, max: 100 }).matches(/^[a-zA-Z0-9._-]+$/),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Please correct the profile fields', errors: errors.array() });
    try {
      const [duplicates] = await db.query(
        'SELECT id FROM users WHERE (email = ? OR username = ?) AND id <> ? LIMIT 1',
        [req.body.email, req.body.username, req.user.id]
      );
      if (duplicates.length) return res.status(409).json({ message: 'Email or username is already in use' });

      await db.query(
        'UPDATE users SET name = ?, email = ?, username = ? WHERE id = ?',
        [req.body.name, req.body.email, req.body.username, req.user.id]
      );
      const [rows] = await db.query(
        'SELECT id, name, username, email, profile_image, created_at, updated_at FROM users WHERE id = ?',
        [req.user.id]
      );
      const user = publicUser(rows[0]);
      res.json({ message: 'Profile updated successfully', token: signedUserToken(rows[0]), user });
    } catch (error) {
      next(error);
    }
  }
);

router.put('/password',
  authenticate,
  body('current_password').isLength({ min: 6 }),
  body('new_password').isLength({ min: 8 }),
  body('confirm_password').custom((value, { req }) => value === req.body.new_password),
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Please correct the password fields', errors: errors.array() });
    try {
      const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.user.id]);
      if (!rows.length) return res.status(404).json({ message: 'Admin profile not found' });
      const matches = await bcrypt.compare(req.body.current_password, rows[0].password_hash);
      if (!matches) return res.status(401).json({ message: 'Current password is incorrect' });
      if (await bcrypt.compare(req.body.new_password, rows[0].password_hash)) {
        return res.status(400).json({ message: 'New password must be different from the current password' });
      }
      const passwordHash = await bcrypt.hash(req.body.new_password, 12);
      await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, req.user.id]);
      res.json({ message: 'Password changed successfully' });
    } catch (error) {
      next(error);
    }
  }
);

router.post('/photo', authenticate, (req, res, next) => {
  upload.single('photo')(req, res, async (uploadError) => {
    if (uploadError) return next(uploadError);
    if (!req.file) return res.status(400).json({ message: 'Please select a profile photo' });
    try {
      const [existing] = await db.query('SELECT profile_image FROM users WHERE id = ?', [req.user.id]);
      const oldImage = existing[0]?.profile_image;
      const profileImage = `/uploads/profiles/${req.file.filename}`;
      await db.query('UPDATE users SET profile_image = ? WHERE id = ?', [profileImage, req.user.id]);
      if (oldImage && oldImage.startsWith('/uploads/profiles/')) {
        const oldPath = path.join(profileDirectory, path.basename(oldImage));
        fs.unlink(oldPath, () => {});
      }
      const [rows] = await db.query(
        'SELECT id, name, username, email, profile_image, created_at, updated_at FROM users WHERE id = ?',
        [req.user.id]
      );
      const user = publicUser(rows[0]);
      res.json({ message: 'Profile photo updated successfully', token: signedUserToken(rows[0]), user });
    } catch (error) {
      fs.unlink(req.file.path, () => {});
      next(error);
    }
  });
});

module.exports = router;
