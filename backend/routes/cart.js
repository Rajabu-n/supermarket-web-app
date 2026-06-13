const express = require("express");
const router = express.Router();
const pool = require("../db");
const auth = require("../middleware/authMiddleware");

/* ================= ADD TO CART ================= */4

router.post("/add", auth, async (req, res) => {

  console.log("ADD TO CART API CALLED");
  console.log("BODY:", req.body);
  console.log("USER:", req.user);

  const { productId } = req.body;
  const userId = req.user.id;

  try {
    // check if already exists
    const existing = await pool.query(
      "SELECT id, quantity FROM cart_items WHERE user_id=$1 AND product_id=$2",
      [userId, productId]
    );

    if (existing.rows.length > 0) {
      // update quantity
      const newQuantity = existing.rows[0].quantity + 1;

      await pool.query(
        "UPDATE cart_items SET quantity=$1 WHERE id=$2",
        [newQuantity, existing.rows[0].id]
      );

      res.json({
        message: "Quantity updated",
        quantity: newQuantity
      });

    } else {
      // insert new item
      await pool.query(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1,$2,$3)",
        [userId, productId, 1]
      );

      res.json({
        message: "Product added to cart",
        quantity: 1
      });
    }

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});


/* ================= GET CART ================= */
router.get("/", auth, async (req, res) => {
  const userId = req.user.id;

  try {
    const result = await pool.query(
      `
      SELECT 
        c.id AS cart_id,
        p.id AS product_id,
        p.name,
        p.price,
        p.image,
        c.quantity
      FROM cart_items c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = $1
      ORDER BY c.id DESC
      `,
      [userId]
    );

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});
/* ================= REMOVE FROM CART ================= */

router.delete("/:id", auth, async (req, res) => {

  const cartId = req.params.id;
  const userId = req.user.id;

  try {

    await pool.query(
      "DELETE FROM cart_items WHERE id=$1 AND user_id=$2",
      [cartId, userId]
    );

    res.json({
      message: "Item removed from cart"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: "Server error"
    });
  }
});
/* ================= INCREASE QUANTITY ================= */

router.put("/increase/:id", auth, async (req, res) => {

  const cartId = req.params.id;
  const userId = req.user.id;

  try {

    await pool.query(
      `
      UPDATE cart_items
      SET quantity = quantity + 1
      WHERE id=$1 AND user_id=$2
      `,
      [cartId, userId]
    );

    res.json({
      message: "Quantity increased"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: "Server error"
    });
  }
});


/* ================= DECREASE QUANTITY ================= */

router.put("/decrease/:id", auth, async (req, res) => {

  const cartId = req.params.id;
  const userId = req.user.id;

  try {

    // get current quantity
    const result = await pool.query(
      `
      SELECT quantity
      FROM cart_items
      WHERE id=$1 AND user_id=$2
      `,
      [cartId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Item not found"
      });
    }

    const quantity = result.rows[0].quantity;

    // if quantity is 1 → delete item
    if (quantity <= 1) {

      await pool.query(
        `
        DELETE FROM cart_items
        WHERE id=$1 AND user_id=$2
        `,
        [cartId, userId]
      );

      return res.json({
        message: "Item removed"
      });
    }

    // otherwise decrease quantity
    await pool.query(
      `
      UPDATE cart_items
      SET quantity = quantity - 1
      WHERE id=$1 AND user_id=$2
      `,
      [cartId, userId]
    );

    res.json({
      message: "Quantity decreased"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: "Server error"
    });
  }
});
/* ================= CLEAR CART ================= */

router.delete("/clear/all", auth, async (req, res) => {

  const userId = req.user.id;

  try {

    await pool.query(
      "DELETE FROM cart_items WHERE user_id=$1",
      [userId]
    );

    res.json({
      message: "Cart cleared"
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: "Server error"
    });
  }
});
module.exports = router;