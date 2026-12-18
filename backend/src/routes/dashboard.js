const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const [summary] = await db.query(`
      SELECT
        COUNT(*) AS total_products,
        COALESCE(SUM(quantity), 0) AS total_stock_quantity,
        COALESCE(SUM(quantity * purchase_price), 0) AS total_purchase_value,
        COALESCE(SUM(quantity * selling_price), 0) AS total_selling_value,
        COALESCE(SUM(quantity * (selling_price - purchase_price)), 0) AS expected_profit,
        COALESCE(SUM(quantity > 0 AND quantity <= minimum_stock_level), 0) AS low_stock_items,
        COALESCE(SUM(quantity = 0), 0) AS out_of_stock_products
      FROM products
    `);
    const [supplierCount] = await db.query('SELECT COUNT(*) AS total_suppliers FROM suppliers');
    const [orderCount] = await db.query('SELECT COUNT(*) AS total_purchase_orders FROM purchase_orders');
    summary[0].total_suppliers = supplierCount[0].total_suppliers;
    summary[0].total_purchase_orders = orderCount[0].total_purchase_orders;

    const [lowStock] = await db.query(
      `SELECT id, name, category, quantity, purchase_price, selling_price
       FROM products WHERE quantity > 0 AND quantity <= minimum_stock_level
       ORDER BY quantity ASC, name ASC`
    );

    const [productStock] = await db.query(
      'SELECT name, quantity FROM products ORDER BY quantity DESC, name ASC LIMIT 12'
    );

    const [categoryStock] = await db.query(
      'SELECT category AS name, COALESCE(SUM(quantity), 0) AS quantity FROM products GROUP BY category ORDER BY quantity DESC'
    );

    const [monthlyValues] = await db.query(`
      SELECT DATE_FORMAT(COALESCE(created_at, date_added), '%Y-%m') AS month,
             COALESCE(SUM(quantity * purchase_price), 0) AS purchase,
             COALESCE(SUM(quantity * selling_price), 0) AS selling
      FROM products
      GROUP BY DATE_FORMAT(COALESCE(created_at, date_added), '%Y-%m')
      ORDER BY month ASC
    `);

    const [monthlyStock] = await db.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') AS month,
             COALESCE(SUM(CASE WHEN transaction_type = 'IN' THEN quantity ELSE 0 END), 0) AS stock_in,
             COALESCE(SUM(CASE WHEN transaction_type = 'OUT' THEN quantity ELSE 0 END), 0) AS stock_out
      FROM stock_history
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month ASC
    `);

    res.json({
      summary: summary[0],
      lowStock,
      charts: {
        monthlyValues,
        productStock,
        categoryStock,
        monthlyStock
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
