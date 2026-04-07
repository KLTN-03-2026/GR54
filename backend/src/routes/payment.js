import express from "express";
import crypto from "crypto";
import axios from "axios";
import dotenv from "dotenv";

import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";

dotenv.config();
const router = express.Router();

// 🔹 Tạo thanh toán MoMo
router.post("/momo", async (req, res) => {
  try {
    const { amount, userId, items, address } = req.body;

    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const accessKey = process.env.MOMO_ACCESS_KEY;
    const secretKey = process.env.MOMO_SECRET_KEY;
    const requestId = partnerCode + Date.now();
    const orderId = requestId;
    const orderInfo = "Thanh toán đơn hàng MoMo";
    const redirectUrl = process.env.MOMO_REDIRECT_URL;
    const ipnUrl = process.env.MOMO_IPN_URL;
    const requestType = "captureWallet";

    // Chuyển dữ liệu cần dùng khi callback MoMo về dạng JSON string
    const extraDataObj = { userId, items, address };
    const extraData = Buffer.from(JSON.stringify(extraDataObj)).toString(
      "base64"
    );

    // Tạo chữ ký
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

    // Gọi API MoMo tạo payment
    const response = await axios.post(process.env.MOMO_API_URL, requestBody, {
      headers: { "Content-Type": "application/json" },
    });

    return res.json({ payUrl: response.data.payUrl });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Lỗi tạo thanh toán MoMo" });
  }
});

// 🔹 Callback MoMo khi thanh toán xong
router.post("/momo-callback", async (req, res) => {
  try {
    console.log("===== MoMo CALLBACK BODY =====");
    console.log(req.body);

    const { resultCode, extraData, amount } = req.body;

    if (resultCode === "0") {
      const decoded = JSON.parse(
        Buffer.from(extraData, "base64").toString("utf8")
      );
      const { userId, items, address } = decoded;

      const newOrder = new orderModel({
        userId,
        items,
        amount,
        address,
        paymentMethod: "Momo",
        payment: false,
        date: Date.now(),
        status: "Đang chờ thanh toán",
      });

      await newOrder.save();
      await userModel.findByIdAndUpdate(userId, { cartData: {} });

      return res.status(200).json({ message: "Order saved successfully" });
    } else {
      return res.status(400).json({ message: "Payment failed" });
    }
  } catch (error) {
    console.error("Lỗi callback MoMo:", error.message);
    return res.status(500).send("Lỗi server");
  }
});

export default router;
