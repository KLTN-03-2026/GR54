import couponModel from "../models/couponModel.js";

// Tạo coupon mới
const createCoupon = async (req, res) => {
  try {
    const { code, discount, type, status, startDate, endDate } = req.body;

    // Kiểm tra bắt buộc
    if (!code || discount === undefined) {
      return res
        .status(400)
        .json({ success: false, message: "Code và Discount là bắt buộc" });
    }

    // Không cho discount bằng 0
    if (discount === 0) {
      return res.status(400).json({
        success: false,
        message: "Giá trị discount phải lớn hơn 0",
      });
    }

    // Không cho discount âm
    if (discount < 0) {
      return res.status(400).json({
        success: false,
        message: "Discount không được là số âm",
      });
    }

    // Kiểm tra trùng code
    const existing = await couponModel.findOne({ code: code.trim() });

    if (existing) {
      const now = new Date();

      // Nếu coupon cùng code còn hiệu lực => không cho tạo
      if (existing.endDate >= now && existing.status === "active") {
        return res.status(400).json({
          success: false,
          message: "Mã voucher này đang còn hiệu lực, không thể tạo trùng!",
        });
      }

      // Nếu coupon đã hết hạn => cho phép tạo mới
    }

    // Tạo coupon mới
    const newCoupon = new couponModel({
      code,
      discount,
      type,
      status,
      startDate,
      endDate,
    });

    await newCoupon.save();

    res.status(201).json({ success: true, message: "Tạo coupon thành công" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Lấy danh sách coupon
// Lấy danh sách coupon
const allCoupons = async (req, res) => {
  try {
    const now = new Date();

    // Tự động chuyển trạng thái những coupon hết hạn
    await couponModel.updateMany(
      { endDate: { $lt: now }, status: "active" },
      { status: "inactive" }
    );

    const coupons = await couponModel.find().sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Cập nhật coupon
const updateCoupon = async (req, res) => {
  try {
    const { couponId } = req.params;
    const data = req.body;

    // Kiểm tra discount khi update
    if (data.discount !== undefined) {
      if (data.discount === 0) {
        return res.status(400).json({
          success: false,
          message: "Giá trị discount phải lớn hơn 0",
        });
      }
      if (data.discount < 0) {
        return res.status(400).json({
          success: false,
          message: "Discount không được là số âm",
        });
      }
    }

    // Kiểm tra code trùng khi update
    if (data.code) {
      const existing = await couponModel.findOne({ code: data.code.trim() });
      if (existing && existing._id.toString() !== couponId) {
        const now = new Date();
        if (existing.endDate >= now && existing.status === "active") {
          return res.status(400).json({
            success: false,
            message: "Mã voucher này đang còn hiệu lực, không thể tạo trùng!",
          });
        }
      }
    }

    const updated = await couponModel.findByIdAndUpdate(couponId, data, {
      new: true,
    });
    res.json({
      success: true,
      message: "Cập nhật thành công",
      coupon: updated,
    });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Xóa coupon
const deleteCoupon = async (req, res) => {
  try {
    const { couponId } = req.params;
    await couponModel.findByIdAndDelete(couponId);
    res.json({ success: true, message: "Xóa thành công" });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Áp mã giảm giá
const applyCoupon = async (req, res) => {
  try {
    const { code, cartAmount } = req.body;
    if (!code)
      return res
        .status(400)
        .json({ success: false, message: "Chưa nhập mã voucher" });

    const coupon = await couponModel.findOne({ code: code.trim() });

    if (!coupon) {
      return res
        .status(404)
        .json({ success: false, message: "Voucher không tồn tại" });
    }

    if (coupon.status !== "active") {
      return res
        .status(400)
        .json({ success: false, message: "Voucher không còn hoạt động" });
    }

    const now = new Date();
    if (now < coupon.startDate) {
      return res
        .status(400)
        .json({ success: false, message: "Voucher chưa bắt đầu" });
    }
    if (now > coupon.endDate) {
      return res
        .status(400)
        .json({ success: false, message: "Voucher đã hết hạn" });
    }

    // Tính giá trị giảm
    let discountValue = 0;
    if (coupon.type === "percent") {
      discountValue = Math.round(cartAmount * (coupon.discount / 100));
    } else {
      discountValue = coupon.discount;
    }

    res.json({
      success: true,
      discountValue,
      message: `Áp dụng voucher thành công! Giảm ${discountValue.toLocaleString(
        "vi-VN"
      )}₫`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// Lấy coupon còn hiệu lực hôm nay
const todayCoupons = async (req, res) => {
  try {
    const now = new Date();
    const coupons = await couponModel
      .find({
        status: "active",
        startDate: { $lte: now },
        endDate: { $gte: now },
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, coupons });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// Lọc coupon theo trạng thái
const filterCoupons = async (req, res) => {
  try {
    const { status } = req.query;

    let query = {};

    if (status === "active") query = { status: "active" };
    if (status === "inactive") query = { status: "inactive" };

    const coupons = await couponModel.find(query).sort({ createdAt: -1 });

    res.json({ success: true, coupons });
  } catch (err) {
    console.error(err);
    res.json({ success: false, message: err.message });
  }
};

export {
  createCoupon,
  allCoupons,
  updateCoupon,
  deleteCoupon,
  applyCoupon,
  todayCoupons,
  filterCoupons,
};
