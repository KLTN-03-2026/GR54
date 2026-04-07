import express from "express";
import {
  placeOrder,
  allOrders,
  userOrders,
  updateStatus,
} from "../controllers/orderController.js";
import adminAuth from "../middleware/adminAuth.js";
import authUser from "../middleware/auth.js";

const orderRouter = express.Router();

// Admin feature
orderRouter.post("/list", adminAuth, allOrders);
orderRouter.post("/status", adminAuth, updateStatus);

// Payment feature
orderRouter.post("/place", authUser, placeOrder);
// Chú ý: xóa route momo cũ vì đã có riêng route /api/payment/momo
// orderRouter.post("/momo", authUser, placeOrderMomo);

// User feature
orderRouter.post("/userorders", authUser, userOrders);

export default orderRouter;
