const express = require('express');
const db = require('../config/db');
const authenticate = require('../middleware/auth');
const router = express.Router();
router.use(authenticate);

function csv(rows) {
  if (!rows.length) return '';
  const columns = Object.keys(rows[0]);
  const escape = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  return [columns.join(','), ...rows.map(row => columns.map(column => escape(row[column])).join(','))].join('\n');
}

router.get('/:type/csv', async (req, res, next) => {
  try {
    let rows = [];
    switch (req.params.type) {
      case 'inventory':
        [rows] = await db.query(`SELECT id AS product_id,name,category,description,quantity,purchase_price,selling_price,(quantity*purchase_price) AS purchase_value,(quantity*selling_price) AS selling_value,(quantity*(selling_price-purchase_price)) AS potential_profit,minimum_stock_level FROM products`);
        break;
      case 'low-stock':
        [rows] = await db.query('SELECT id AS product_id,name,category,quantity,minimum_stock_level FROM products WHERE quantity>0 AND quantity<=minimum_stock_level');
        break;
      case 'out-of-stock':
        [rows] = await db.query('SELECT id AS product_id,name,category,quantity FROM products WHERE quantity=0');
        break;
      case 'stock-in':
        [rows] = await db.query(`SELECT sh.id,sh.created_at,p.name AS product_name,sh.quantity,sh.note FROM stock_history sh JOIN products p ON p.id=sh.product_id WHERE sh.transaction_type='IN'`);
        break;
      case 'stock-out':
        [rows] = await db.query(`SELECT sh.id,sh.created_at,p.name AS product_name,sh.quantity,sh.note FROM stock_history sh JOIN products p ON p.id=sh.product_id WHERE sh.transaction_type='OUT'`);
        break;
      case 'suppliers':
        [rows] = await db.query('SELECT id,name,company_name,contact_number,email,address,created_at FROM suppliers');
        break;
      case 'purchase-orders':
        [rows] = await db.query(`SELECT po.id,po.order_date,s.name AS supplier_name,po.status,po.grand_total,po.received_at FROM purchase_orders po JOIN suppliers s ON s.id=po.supplier_id`);
        break;
      case 'purchase-history':
        [rows] = await db.query(`SELECT poi.id,po.order_date,s.name AS supplier_name,p.name AS product_name,poi.quantity,poi.purchase_price,poi.subtotal FROM purchase_order_items poi JOIN purchase_orders po ON po.id=poi.purchase_order_id JOIN suppliers s ON s.id=po.supplier_id JOIN products p ON p.id=poi.product_id`);
        break;
      default:
        return res.status(404).json({ message: 'Report not found' });
    }
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${req.params.type}-report.csv"`);
    res.send(csv(rows));
  } catch (error) { next(error); }
});

module.exports = router;
