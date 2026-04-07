import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

const authUser = async (req, res, next) => {
  const token = req.headers.token;

  if (!token) {
    return res.json({
      success: false,
      message:
        "Bạn chưa đăng nhập hoặc phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await userModel.findById(decoded.id);

    if (!user) {
      return res.json({ success: false, message: "Người dùng không tồn tại" });
    }

    // Kiểm tra xem tài khoản có bị khóa không
    if (user.isLocked) {
      return res.json({
        success: false,
        message: "Tài khoản này đã bị khóa. Vui lòng liên hệ quản trị viên.",
      });
    }

    req.body.userId = user._id;
    next();
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: error.message });
  }
};

export default authUser;
