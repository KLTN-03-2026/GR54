import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET);
};

// Route for user login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
      return res.json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác!",
      });
    }

    // Kiểm tra tài khoản có bị khóa không
    if (user.isLocked) {
      return res.json({
        success: false,
        message: "Tài khoản này đã bị khóa. Vui lòng liên hệ quản trị viên.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (isMatch) {
      const token = createToken(user._id);
      res.json({ success: true, token });
    } else {
      res.json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác!",
      });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Route for user register
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check user exist
    const exists = await userModel.findOne({ email });

    if (exists) {
      return res.json({ success: false, message: "Email đã tồn tại!" });
    }

    // validating email format && strong password
    if (!validator.isEmail(email)) {
      return res.json({
        success: false,
        message: "Vui lòng nhập email hợp lệ!",
      });
    }

    if (!password || password.length < 6) {
      return res.json({
        success: false,
        message: "Mật khẩu phải có ít nhất 6 ký tự!",
      });
    }

    // Hashing user password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new userModel({
      name,
      email,
      password: hashedPassword,
    });

    const user = await newUser.save();

    const token = createToken(user._id);

    return res.json({ success: true, token });
  } catch (error) {
    console.log(error);
    return res.json({ success: false, message: error.message });
  }
};

// Route for admin login
const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = jwt.sign(email + password, process.env.JWT_SECRET);

      res.json({ success: true, token });
    } else {
      res.json({
        success: false,
        message: "Email hoặc mật khẩu không chính xác!",
      });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Cấu hình email transporter (sử dụng Gmail)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // App Password 16 ký tự
  },
});

// Lưu OTP tạm thời (trong production nên dùng Redis)
const otpStore = new Map();

// Tạo OTP ngẫu nhiên 6 số
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Gửi OTP qua email
// Gửi OTP
const sendOTP = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await userModel.findOne({ email });

    if (!user)
      return res.json({ success: false, message: "Email không tồn tại!" });

    const otp = generateOTP();
    otpStore.set(email, { otp, expiresAt: Date.now() + 5 * 60 * 1000 }); // 5 phút

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Mã OTP Đặt Lại Mật Khẩu",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Đặt Lại Mật Khẩu</h2>
          <p>Mã OTP của bạn là:</p>
          <div style="background-color: #f5f5f5; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p>Mã OTP sẽ hết hạn sau <strong>5 phút</strong>.</p>
          <p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: "Mã OTP đã gửi đến email của bạn" });
  } catch (error) {
    console.log("Send OTP Error:", error);
    res.json({ success: false, message: error.message });
  }
};

// Xác thực OTP
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const data = otpStore.get(email);

    if (!data)
      return res.json({
        success: false,
        message: "OTP không hợp lệ hoặc đã hết hạn",
      });
    if (Date.now() > data.expiresAt) {
      otpStore.delete(email);
      return res.json({ success: false, message: "OTP đã hết hạn" });
    }
    if (data.otp !== otp)
      return res.json({ success: false, message: "OTP không đúng" });

    otpStore.set(email, { ...data, verified: true });
    res.json({ success: true, message: "Xác thực OTP thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

// Đặt lại mật khẩu
const resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;
    const data = otpStore.get(email);

    if (!data || !data.verified)
      return res.json({
        success: false,
        message: "Vui lòng xác thực OTP trước",
      });
    if (!newPassword || newPassword.length < 6)
      return res.json({ success: false, message: "Mật khẩu >= 6 ký tự!" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await userModel.findOneAndUpdate({ email }, { password: hashedPassword });
    otpStore.delete(email);

    res.json({ success: true, message: "Đặt lại mật khẩu thành công" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export {
  loginUser,
  registerUser,
  adminLogin,
  sendOTP,
  verifyOTP,
  resetPassword,
};
