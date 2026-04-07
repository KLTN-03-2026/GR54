import express from "express";
import axios from "axios";
import crypto from "crypto";
import dotenv from "dotenv";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

dotenv.config();
const router = express.Router();

/**
 * 1️⃣ Tạo URL thanh toán MOMO
 * FE gọi route này để nhận payUrl
 */
router.post("/create", async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const accessKey = process.env.MOMO_ACCESS_KEY;
    const secretKey = process.env.MOMO_SECRET_KEY;
    const requestId = partnerCode + Date.now();
    const orderId = requestId;
    const orderInfo = "Thanh toán đơn hàng MoMo";
    const redirectUrl = process.env.MOMO_REDIRECT_URL;
    const ipnUrl = process.env.MOMO_IPN_URL; // Có thể vẫn giữ
    const requestType = "captureWallet";

    // Gửi kèm dữ liệu order để nhận lại khi callback hoặc FE tự lưu
    const extraData = JSON.stringify({ userId, items, address });

    const rawSignature =
      `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}` +
      `&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}` +
      `&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;

    const signature = crypto
      .createHmac("sha256", secretKey)
      .update(rawSignature)
      .digest("hex");

    const requestBody = {
      partnerCode,
      accessKey,
      requestId,
      amount,
      orderId,
      orderInfo,
      redirectUrl,
      ipnUrl,
      requestType,
      extraData,
      signature,
      lang: "vi",
    };

    const response = await axios.post(process.env.MOMO_API_URL, requestBody, {
      headers: { "Content-Type": "application/json" },
    });

    return res.json({ payUrl: response.data.payUrl });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Lỗi tạo thanh toán MoMo" });
  }
});

/**
 * 2️⃣ FE gọi route này sau khi thanh toán thành công
 * Thay thế việc Momo gọi IPN
 */
router.post("/place-order", async (req, res) => {
  try {
    const { userId, items, amount, address } = req.body;

    const orderData = {
      userId,
      items,
      address,
      amount,
      paymentMethod: "MOMO",
      payment: true,
      status: "Đặt hàng thành công",
      date: Date.now(),
    };

    const newOrder = new orderModel(orderData);
    await newOrder.save();

    // Xóa giỏ hàng user
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    return res.json({
      success: true,
      message: "Đơn hàng MOMO đã được lưu thành công",
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Lỗi lưu đơn hàng MOMO" });
  }
});

export default router;
