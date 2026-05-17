import express from "express";
import { payOsCallBack, checkPayment } from "../controllers/orderController.js";
import authUser from "../middleware/auth.js";

const router = express.Router();

router.post("/create", authUser, payOsCallBack);
router.get("/check-payment", checkPayment);

export default router;
