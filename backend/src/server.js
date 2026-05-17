import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import connectCloudinary from "./config/cloudinary.js";

import userModel from "./models/userModel.js";

import userRouter from "./routes/userRoute.js";
import productRouter from "./routes/productRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import paymentRouter from "./routes/payment.js";
import profileRouter from "./routes/profileRoute.js";
import adminUserRouter from "./routes/adminUserRouter.js";
import couponRouter from "./routes/couponRoute.js";
import stockRouter from "./routes/stockRoute.js";
import chatbotRouter from "./routes/chatbotRoute.js";
import payosRouter from "./routes/payos.js";

dotenv.config();

// App config
const app = express();
const PORT = process.env.PORT || 4000;

connectDB();
connectCloudinary();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

// API endpoints
app.use("/api/user", userRouter);
app.use("/api/product", productRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api/payment", paymentRouter);
app.use("/api/profile", profileRouter);
app.use("/api/admin/users", adminUserRouter);
app.use("/api/coupon", couponRouter);
app.use("/api/stock", stockRouter);
app.use("/api/chatbot", chatbotRouter);
app.use("/api/payos", payosRouter);

// Lấy tất cả user
userRouter.get("/all", async (req, res) => {
  try {
    const users = await userModel.find({});
    res.json({ success: true, users });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
});

app.get("/", (req, res) => {
  res.send("Central Fashion");
});

app.listen(PORT, () => {
  console.log(`Server bắt đầu chạy trên cổng ${PORT}`);
});
``