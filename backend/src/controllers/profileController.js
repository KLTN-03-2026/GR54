import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

// Lấy thông tin user từ token
const getProfile = async (req, res) => {
  try {
    const token = req.headers.token;
    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "Không có token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    if (!mongoose.Types.ObjectId.isValid(userId))
      return res
        .status(400)
        .json({ success: false, message: "ID không hợp lệ" });

    const user = await userModel.findById(userId).select("-password"); // không trả password
    res.json({ success: true, user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// Cập nhật thông tin user
const updateProfile = async (req, res) => {
  try {
    const token = req.headers.token;
    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "Không có token" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const { name, email, phone, address } = req.body;

    const updatedUser = await userModel
      .findByIdAndUpdate(userId, { name, email, phone, address }, { new: true })
      .select("-password");

    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: "Cập nhật thất bại" });
  }
};

export { getProfile, updateProfile };
