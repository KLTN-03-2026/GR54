// controllers/orderController.js
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import { PayOS } from "@payos/node"
import { v4 as uuidv4 } from "uuid";
import dotenv from "dotenv"
dotenv.config();
const generateNumericOrderCode = () => {
    const uuid = uuidv4().replace(/-/g, "");
    const hex = uuid.slice(0, 4);
    const num = parseInt(hex, 16);
    return num;
  }
const payos = new PayOS({
    clientId: process.env.PAYOS_CLIENT_ID,
    apiKey: process.env.PAYOS_API_KEY,
    checksumKey: process.env.PAYOS_CHECKSUM_KEY,
  });

// COD
const placeOrder = async (req, res) => {
  try {
    const {
      userId,
      items,
      amount,
      cartAmount,
      discount,
      deliveryFee,
      address,
    } = req.body;

    if (
      cartAmount === undefined ||
      discount === undefined ||
      deliveryFee === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Thiếu thông tin thanh toán (cartAmount, discount, deliveryFee)",
      });
    }

    // --- Kiểm tra tồn kho ---
    for (const item of items) {
      const product = await productModel.findById(item._id);
      if (!product)
        return res
          .status(404)
          .json({ success: false, message: "Sản phẩm không tồn tại" });

      const sizeItem = product.sizes.find((s) => s.size === item.size);
      if (!sizeItem || sizeItem.qty < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${product.name} size ${item.size} chỉ còn ${
            sizeItem ? sizeItem.qty : 0
          } trong kho`,
        });
      }
    }

    // --- Trừ kho ---
    for (const item of items) {
      await productModel.updateOne(
        { _id: item._id, "sizes.size": item.size },
        { $inc: { "sizes.$.qty": -item.quantity } },
      );

      const product = await productModel.findById(item._id);
      product.quantity = product.sizes.reduce((acc, s) => acc + s.qty, 0);
      await product.save();
    }

    // --- Tạo đơn hàng ---
    const newOrder = new orderModel({
      userId,
      items,
      amount,
      cartAmount,
      discount,
      deliveryFee,
      address,
      paymentMethod: "COD",
      payment: false,
      date: Date.now(),
      status: "Đã đặt hàng",
    });

    await newOrder.save();
    await userModel.findByIdAndUpdate(userId, { cartData: {} });

    res.json({
      success: true,
      message: "Đặt hàng COD thành công",
      order: newOrder,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// MoMo (chỉ redirect, tạo đơn hàng ở callback)
const placeOrderMomo = async (req, res) => {
  res.json({ success: true, message: "Tạo thanh toán MoMo OK" });
};

// All orders
const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({});
    res.json({ success: true, orders });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Orders của user
const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;
    const orders = await orderModel.find({ userId });
    res.json({ success: true, orders });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Update trạng thái đơn hoặc thanh toán
const updateStatus = async (req, res) => {
  try {
    const { orderId, status, payment } = req.body;

    if (!orderId)
      return res
        .status(400)
        .json({ success: false, message: "Missing orderId" });

    const order = await orderModel.findById(orderId);
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });

    if (status) order.status = status;
    if (payment !== undefined) order.payment = payment;

    await order.save();
    res.json({ success: true, message: "Cập nhật thành công", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

//Call PayOS (ngothanhtrong)
export const checkPayment = async (req,res) => {
  try {
      const { cancel, status, code, orderCode } = req.query;
      console.log(cancel, status, code, orderCode);
      if (cancel === "true" || status === "CANCELLED") {
        console.log("Thanh toán đã bị hủy");
        return res.redirect(`http://localhost:5173/place-order`);
      }
      console.log("Thanh toán thành công");
      return res.redirect(`http://localhost:5173/place-order`);
    } catch (error) {
      console.error("Lỗi khi xử lý thanh toán:", error.message);
      res.status(500).json({
        message: "Đã xảy ra lỗi khi xử lý thanh toán",
        error: error.message,
      });
    }
}
//Call PayOS (ngothanhtrong)
export const payOsCallBack = async (req,res) => {
  try{
    
    const orderCode = generateNumericOrderCode()
    const tong_tien = req.body.amount
    const userData = await userModel.findById(req.body.userId);
    if (!userData) {
      return res.status(404).json({ message: "Không tìm thấy người dùng để cập nhật giỏ hàng" });
    }

    const order = {
        amount: tong_tien,
        description: "MUA HANG",
        orderCode: orderCode,
        returnUrl: `http://localhost:5173`,
        cancelUrl: `http://localhost:5173`,
        expiredAt: Math.floor(Date.now() / 1000) + 60,
      };
      const paymentLink = await payos.paymentRequests.create(order);

      for (const item of req.body.items) {
        await productModel.updateOne(
          { _id: item._id, "sizes.size": item.size },
          { $inc: { "sizes.$.qty": -item.quantity } },
        );

        const product = await productModel.findById(item._id);
        product.quantity = product.sizes.reduce((acc, s) => acc + s.qty, 0);
        await product.save();
      }

      const cartData = userData.cartData || {};

      for (const item of req.body.items) {
        if (!cartData[item._id] || !cartData[item._id][item.size]) continue;

        const remainingQty = cartData[item._id][item.size] - item.quantity;
        if (remainingQty > 0) {
          cartData[item._id][item.size] = remainingQty;
        } else {
          delete cartData[item._id][item.size];
        }

        if (Object.keys(cartData[item._id]).length === 0) {
          delete cartData[item._id];
        }
      }

      await userModel.findByIdAndUpdate(req.body.userId, { cartData });

      const newOrder = new orderModel({
        userId: req.body.userId,
        items: req.body.items,
        amount: tong_tien,
        address: req.body.address,
        paymentMethod: "PayOS",
        payment: true,
        date: Date.now(),
        status: "Đã thanh toán",
        orderCode,
      });

      await newOrder.save();

      setTimeout(async () => {
        try {
          console.log("Đã tự động hủy đơn:", orderCode);
        } catch (err) {
          console.error("Lỗi khi xóa đơn:", err.message);
        }
      }, 60000);
      return res.status(200).json({
        checkoutUrl: paymentLink.checkoutUrl,
        payUrl: paymentLink.checkoutUrl,
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: error.message });
    }
  }

// Callback MoMo
const momoCallback = async (req, res) => {
  try {
    const { resultCode, extraData } = req.body;
    if (resultCode === "0") {
      const decoded = JSON.parse(
        Buffer.from(extraData, "base64").toString("utf8"),
      );
      const { orderId } = decoded;

      // Cập nhật order đã thanh toán
      const order = await orderModel.findById(orderId);
      order.payment = true;
      order.status = "Đã thanh toán";
      await order.save();

      // Trừ kho giống COD
      for (const item of order.items) {
        await productModel.updateOne(
          { _id: item._id, "sizes.size": item.size },
          { $inc: { "sizes.$.qty": -item.quantity } },
        );

        const product = await productModel.findById(item._id);
        product.quantity = product.sizes.reduce((acc, s) => acc + s.qty, 0);
        await product.save();
      }

      // Xóa giỏ hàng
      await userModel.findByIdAndUpdate(order.userId, { cartData: {} });

      return res.status(200).json({ message: "Order thanh toán thành công" });
    } else {
      return res.status(400).json({ message: "Thanh toán thất bại" });
    }
  } catch (error) {
    console.error("Lỗi callback MoMo:", error.message);
    return res.status(500).send("Lỗi server");
  }
};

export {
  placeOrder,
  placeOrderMomo,
  allOrders,
  userOrders,
  updateStatus,
  momoCallback,
};
