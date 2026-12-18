require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function setup() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  const schema = fs.readFileSync(path.join(__dirname, '..', 'database', 'schema.sql'), 'utf8');
  await connection.query(schema);

  await connection.query('USE inventory_management');
  const [productColumns] = await connection.query('SHOW COLUMNS FROM products');
  const columnNames = productColumns.map((column) => column.Field);

  if (!columnNames.includes('purchase_price')) {
    await connection.query(
      'ALTER TABLE products ADD COLUMN purchase_price DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0 AFTER quantity'
    );
  }
  if (!columnNames.includes('selling_price')) {
    await connection.query(
      'ALTER TABLE products ADD COLUMN selling_price DECIMAL(12,2) UNSIGNED NOT NULL DEFAULT 0 AFTER purchase_price'
    );
  }
  if (!columnNames.includes('created_at')) {
    await connection.query(
      'ALTER TABLE products ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP AFTER date_added'
    );
  }

  if (columnNames.includes('price')) {
    await connection.query(`
      UPDATE products
      SET purchase_price = CASE WHEN purchase_price = 0 THEN price ELSE purchase_price END,
          selling_price = CASE WHEN selling_price = 0 THEN price ELSE selling_price END
      WHERE purchase_price = 0 OR selling_price = 0
    `);
    await connection.query('ALTER TABLE products DROP COLUMN price');
  }

  const [categoryColumns] = await connection.query('SHOW COLUMNS FROM products');
  const productColumnNames = categoryColumns.map((column) => column.Field);
  if (!productColumnNames.includes('description')) {
    await connection.query('ALTER TABLE products ADD COLUMN description TEXT NULL AFTER category');
  }
  if (!productColumnNames.includes('minimum_stock_level')) {
    await connection.query('ALTER TABLE products ADD COLUMN minimum_stock_level INT UNSIGNED NOT NULL DEFAULT 10 AFTER selling_price');
  }
  if (!productColumnNames.includes('category_id')) {
    await connection.query('ALTER TABLE products ADD COLUMN category_id INT UNSIGNED NULL AFTER minimum_stock_level');
  }

  const defaultCategories = [
    'Electronics', 'Clothing', 'Grocery', 'Furniture', 'Stationery',
    'Accessories', 'Beauty & Personal Care', 'Home Appliances', 'Sports', 'Other'
  ];
  for (const category of defaultCategories) {
    await connection.query('INSERT IGNORE INTO categories (name) VALUES (?)', [category]);
  }
  await connection.query(`
    UPDATE products p
    JOIN categories c ON c.name = p.category
    SET p.category_id = c.id
  `);

  await connection.query(
    'UPDATE products SET created_at = date_added WHERE created_at IS NULL OR created_at < date_added'
  );

  const [userColumns] = await connection.query('SHOW COLUMNS FROM users');
  const userColumnNames = userColumns.map((column) => column.Field);
  if (!userColumnNames.includes('username')) {
    await connection.query('ALTER TABLE users ADD COLUMN username VARCHAR(100) NULL AFTER name');
  }
  if (!userColumnNames.includes('profile_image')) {
    await connection.query('ALTER TABLE users ADD COLUMN profile_image VARCHAR(255) NULL AFTER password_hash');
  }
  await connection.query(`
    UPDATE users
    SET username = LOWER(REPLACE(TRIM(SUBSTRING_INDEX(email, '@', 1)), ' ', '-'))
    WHERE username IS NULL OR TRIM(username) = ''
  `);
  const [userIndexes] = await connection.query("SHOW INDEX FROM users WHERE Key_name = 'uq_users_username'");
  if (userIndexes.length === 0) {
    await connection.query('ALTER TABLE users ADD UNIQUE KEY uq_users_username (username)');
  }

  const [users] = await connection.query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [process.env.ADMIN_EMAIL || 'admin@example.com']
  );

  if (users.length === 0) {
    const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'Admin123!', 12);
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminUsername = adminEmail.split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '-');
    await connection.query(
      'INSERT INTO users (name, username, email, password_hash) VALUES (?, ?, ?, ?)',
      ['Administrator', adminUsername, adminEmail, passwordHash]
    );
  }

  await connection.end();
  console.log('Database setup completed.');
  console.log(`Login: ${process.env.ADMIN_EMAIL || 'admin@example.com'}`);
}

setup().catch((error) => {
  console.error('Database setup failed:', error.message || error.code || error);
  process.exit(1);
});
