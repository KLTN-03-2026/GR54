import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import { PayOS } from "@payos/node";
import { v4 as uuidv4 } from "uuid";
import dotenv from "dotenv";

dotenv.config();

const generateNumericOrderCode = () => {
  const uuid = uuidv4().replace(/-/g, "");
  const hex = uuid.slice(0, 4);
  const num = parseInt(hex, 16);
  return num;
};

const payos = new PayOS({
  clientId: process.env.PAYOS_CLIENT_ID,
  apiKey: process.env.PAYOS_API_KEY,
  checksumKey: process.env.PAYOS_CHECKSUM_KEY,
});

// =========================================================================
// 1. ĐẶT HÀNG COD
// =========================================================================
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

// =========================================================================
// 2. KHỞI TẠO LIÊN KẾT THANH TOÁN PAYOS
// =========================================================================
export const payOsCallBack = async (req, res) => {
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

    // --- Kiểm tra tồn kho trước khi thanh toán ---
    for (const item of items) {
      const product = await productModel.findById(item._id);
      if (!product) {
        return res
          .status(404)
          .json({ success: false, message: "Sản phẩm không tồn tại" });
      }

      const sizeItem = product.sizes.find((s) => s.size === item.size);
      if (!sizeItem || sizeItem.qty < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Sản phẩm ${product.name} size ${item.size} không đủ hàng trong kho.`,
        });
      }
    }

    const orderCode = generateNumericOrderCode();

    // Mã hóa thông tin đơn hàng chuyển tiếp qua URL sang hàm checkPayment xử lý khi thành công
    const queryParams = new URLSearchParams({
      userId,
      amount,
      cartAmount,
      discount,
      deliveryFee,
      address: JSON.stringify(address),
      items: JSON.stringify(items),
    }).toString();

    const order = {
      amount: amount,
      description: "MUA HANG",
      orderCode: orderCode,
      returnUrl: `http://localhost:4000/api/payos/check-payment?${queryParams}`,
      cancelUrl: `http://localhost:5173/place-order`,
      expiredAt: Math.floor(Date.now() / 1000) + 600, // Tăng lên 10 phút để khách kịp thao tác
    };

    const paymentLink = await payos.paymentRequests.create(order);

    return res.status(200).json({
      success: true,
      checkoutUrl: paymentLink.checkoutUrl,
      payUrl: paymentLink.checkoutUrl,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// 3. XÁC THỰC KẾT QUẢ GIAO DỊCH PAYOS & LƯU DB (CHỈ GIỮ LẠI HÀM NÀY)
// =========================================================================
export const checkPayment = async (req, res) => {
  try {
    const {
      cancel,
      status,
      orderCode,
      userId,
      amount,
      cartAmount,
      discount,
      deliveryFee,
      address,
      items,
    } = req.query;

    if (cancel === "true" || status === "CANCELLED") {
      console.log("Thanh toán đã bị hủy bởi người dùng");
      return res.redirect(`http://localhost:5173/place-order`);
    }

    const parsedItems = JSON.parse(items);
    const parsedAddress = JSON.parse(address);

    // --- Bước 1: Trừ kho ---
    for (const item of parsedItems) {
      await productModel.updateOne(
        { _id: item._id, "sizes.size": item.size },
        { $inc: { "sizes.$.qty": -item.quantity } },
      );

      const product = await productModel.findById(item._id);
      if (product) {
        product.quantity = product.sizes.reduce((acc, s) => acc + s.qty, 0);
        await product.save();
      }
    }

    // --- Bước 2: Cập nhật / Xóa giỏ hàng của user ---
    const userData = await userModel.findById(userId);
    if (userData) {
      const cartData = userData.cartData || {};

      for (const item of parsedItems) {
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
      await userModel.findByIdAndUpdate(userId, { cartData });
    }

    // --- Bước 3: Tạo đơn hàng hoàn chỉnh với đầy đủ các trường bắt buộc ---
    const newOrder = new orderModel({
      userId,
      items: parsedItems,
      amount: Number(amount),
      cartAmount: Number(cartAmount), // Đầy đủ trường cartAmount
      discount: Number(discount), // Đầy đủ trường discount
      deliveryFee: Number(deliveryFee), // Đầy đủ trường deliveryFee
      address: parsedAddress,
      paymentMethod: "PayOS",
      payment: true,
      date: Date.now(),
      status: "Đã thanh toán",
      orderCode,
    });

    await newOrder.save();

    // Điều hướng khách hàng về trang quản lý đơn hàng bên Frontend khi thành công
    return res.redirect(`http://localhost:5173/orders`);
  } catch (error) {
    console.error("Lỗi khi xác thực thanh toán PayOS:", error.message);
    return res.redirect(`http://localhost:5173/place-order`);
  }
};

// =========================================================================
// 4. CÁC HÀM XỬ LÝ KHÁC (MoMo, Lịch sử, Trạng thái...)
// =========================================================================
const placeOrderMomo = async (req, res) => {
  res.json({ success: true, message: "Tạo thanh toán MoMo OK" });
};

const allOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({}).sort({ date: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

const userOrders = async (req, res) => {
  try {
    const { userId } = req.body;
    const orders = await orderModel.find({ userId }).sort({ date: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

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

const momoCallback = async (req, res) => {
  try {
    const { resultCode, extraData } = req.body;
    if (resultCode === "0") {
      const decoded = JSON.parse(
        Buffer.from(extraData, "base64").toString("utf8"),
      );
      const { orderId } = decoded;

      const order = await orderModel.findById(orderId);
      order.payment = true;
      order.status = "Đã thanh toán";
      await order.save();

      for (const item of order.items) {
        await productModel.updateOne(
          { _id: item._id, "sizes.size": item.size },
          { $inc: { "sizes.$.qty": -item.quantity } },
        );

        const product = await productModel.findById(item._id);
        product.quantity = product.sizes.reduce((acc, s) => acc + s.qty, 0);
        await product.save();
      }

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
