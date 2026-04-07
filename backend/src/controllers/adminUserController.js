import userModel from "../models/userModel.js";
import orderModel from "../models/orderModel.js"; // Giả sử bạn có orderModel

// Lấy tất cả user (có search email)
const getAllUsers = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    if (search) query.email = { $regex: search };

    const users = await userModel.find(query).select("-password");
    res.json({ success: true, users });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Xóa user
const removeUser = async (req, res) => {
  try {
    const { id } = req.body;
    await userModel.findByIdAndDelete(id);
    res.json({ success: true, message: "Xóa khách hàng thành công" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Khóa / mở khóa tài khoản
const toggleLockUser = async (req, res) => {
  try {
    const { id } = req.body;
    const user = await userModel.findById(id);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "Người dùng không tồn tại" });

    user.isLocked = !user.isLocked;
    await user.save();
    res.json({
      success: true,
      message: `Tài khoản đã ${user.isLocked ? "khóa" : "mở khóa"}`,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Gán role
const setRole = async (req, res) => {
  try {
    const { id, role } = req.body;
    if (!["admin", "customer"].includes(role))
      return res
        .status(400)
        .json({ success: false, message: "Role không hợp lệ" });

    const user = await userModel
      .findByIdAndUpdate(id, { role }, { new: true })
      .select("-password");
    res.json({ success: true, user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Lấy lịch sử đơn hàng của user
const getUserOrders = async (req, res) => {
  try {
    const userId = req.params.id;
    const orders = await orderModel.find({ userId });
    res.json({ success: true, orders });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMonthlyStats = async (req, res) => {
  try {
    const stats = await userModel.aggregate([
      {
        $project: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
      },
      {
        $group: {
          _id: { year: "$year", month: "$month" },
          total: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Format lại dữ liệu để frontend dễ dùng
    const formatted = stats.map((s) => ({
      year: s._id.year,
      month: s._id.month,
      total: s.total,
    }));

    res.json({ success: true, stats: formatted });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllUsersWithRank = async (req, res) => {
  try {
    const { search = "", rank = "all", page = 1, limit = 10 } = req.query;

    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query.email = { $regex: search };
    }

    // Lấy các user theo trang
    const users = await userModel
      .find(query)
      .select("-password")
      .skip(skip)
      .limit(parseInt(limit));

    // Lấy số lượng để tính tổng trang
    const totalUsers = await userModel.countDocuments(query);

    // Thống kê đơn hàng
    const stats = await orderModel.aggregate([
      { $match: {} },
      {
        $group: {
          _id: "$userId",
          totalAmount: { $sum: "$amount" },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    const usersWithRank = users
      .map((u) => {
        const st = stats.find((s) => s._id.toString() === u._id.toString());

        let rank = "Chưa mua";
        if (st) {
          if (st.totalAmount >= 1_000_000) rank = "Vàng";
          else if (st.totalAmount >= 500_000) rank = "Bạc";
          else rank = "Đồng";
        }

        return {
          ...u.toObject(),
          totalOrders: st ? st.totalOrders : 0,
          totalAmount: st ? st.totalAmount : 0,
          rank,
        };
      })
      .filter((u) => (rank === "all" ? true : u.rank === rank));

    res.json({
      success: true,
      users: usersWithRank,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export {
  getAllUsers,
  removeUser,
  toggleLockUser,
  setRole,
  getUserOrders,
  getMonthlyStats,
  getAllUsersWithRank,
};
