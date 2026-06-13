const express = require("express");
const router = express.Router();
const ordersController = require("../controllers/orders.controller");
const auth = require("../middleware/authMiddleware");

/* CREATE A NEW ORDER */
router.post("/", auth, ordersController.createOrder);

/* GET ORDER HISTORY FOR LOGGED IN USER */
router.get("/", auth, ordersController.getOrders);

module.exports = router;
