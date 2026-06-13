const pool = require("../db");

exports.createOrder = async (req, res) => {
  const { shippingAddress, paymentMethod, discountAmount, totalAmount, finalAmount } = req.body;
  const userId = req.user.id;

  if (!shippingAddress || !paymentMethod) {
    return res.status(400).json({ error: "Shipping address and payment method are required" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Get user cart items
    const cartResult = await client.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock, p.name
       FROM cart_items c 
       JOIN products p ON c.product_id = p.id 
       WHERE c.user_id = $1`,
      [userId]
    );

    if (cartResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "Cart is empty" });
    }

    // 2. Check stock levels
    for (const item of cartResult.rows) {
      if (item.stock < item.quantity) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: `Not enough stock for ${item.name}. Available: ${item.stock}` });
      }
    }

    // 3. Create the order
    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, discount_amount, final_amount, shipping_address, payment_method, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [userId, totalAmount, discountAmount || 0, finalAmount, shippingAddress, paymentMethod, "Pending"]
    );
    const orderId = orderResult.rows[0].id;

    // 4. Create order items and update stock
    for (const item of cartResult.rows) {
      // Insert item
      await client.query(
        `INSERT INTO order_items (order_id, product_id, price, quantity)
         VALUES ($1, $2, $3, $4)`,
        [orderId, item.product_id, item.price, item.quantity]
      );

      // Update product stock
      await client.query(
        `UPDATE products SET stock = stock - $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    // 5. Clear the user's cart
    await client.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);

    await client.query("COMMIT");

    res.json({
      message: "Order placed successfully!",
      orderId: orderId
    });

  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Order creation transaction error:", err);
    res.status(500).json({ error: "Server error during checkout" });
  } finally {
    client.release();
  }
};

exports.getOrders = async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `SELECT 
         o.id AS order_id, o.total_amount, o.discount_amount, o.final_amount, o.shipping_address, o.payment_method, o.status, o.created_at,
         oi.id AS item_id, oi.product_id, oi.price, oi.quantity,
         p.name AS product_name, p.image AS product_image, p.unit AS product_unit
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = $1
       ORDER BY o.id DESC`,
      [userId]
    );

    // Group the rows by order_id
    const ordersMap = {};
    result.rows.forEach(row => {
      if (!ordersMap[row.order_id]) {
        ordersMap[row.order_id] = {
          id: row.order_id,
          total_amount: row.total_amount,
          discount_amount: row.discount_amount,
          final_amount: row.final_amount,
          shipping_address: row.shipping_address,
          payment_method: row.payment_method,
          status: row.status,
          created_at: row.created_at,
          items: []
        };
      }

      if (row.item_id) {
        ordersMap[row.order_id].items.push({
          id: row.item_id,
          product_id: row.product_id,
          price: row.price,
          quantity: row.quantity,
          product_name: row.product_name,
          product_image: row.product_image,
          product_unit: row.product_unit
        });
      }
    });

    const ordersList = Object.values(ordersMap).sort((a, b) => b.id - a.id);
    res.json(ordersList);

  } catch (err) {
    console.error("Get orders error:", err);
    res.status(500).json({ error: "Server error fetching order history" });
  }
};
