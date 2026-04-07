import express from "express";
import {
  createCoupon,
  allCoupons,
  updateCoupon,
  deleteCoupon,
  applyCoupon,
  todayCoupons,
  filterCoupons,
} from "../controllers/couponController.js";
import adminAuth from "../middleware/adminAuth.js";
import auth from "../middleware/auth.js";

const couponRouter = express.Router();

// Admin chỉ quản lý coupon
couponRouter.post("/create", adminAuth, createCoupon);
couponRouter.get("/list", adminAuth, allCoupons);
couponRouter.put("/update/:couponId", adminAuth, updateCoupon);
couponRouter.delete("/delete/:couponId", adminAuth, deleteCoupon);
couponRouter.get("/filter", adminAuth, filterCoupons);

// Khách hàng thực hiện coupon
couponRouter.post("/apply", auth, applyCoupon);
couponRouter.get("/today", todayCoupons);

export default couponRouter;
