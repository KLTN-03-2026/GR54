import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: { type: Array, required: true },

  // 🌟 THÊM CÁC TRƯỜNG NÀY ĐỂ QUẢN LÝ TIỀN CHI TIẾT
  cartAmount: { type: Number, required: true }, // Tổng tiền sản phẩm trước giảm giá
  discount: { type: Number, required: true, default: 0 }, // Số tiền được giảm từ voucher
  deliveryFee: { type: Number, required: true, default: 0 }, // Phí vận chuyển

  amount: { type: Number, required: true }, // Tổng tiền cuối cùng khách phải trả (= cartAmount + deliveryFee - discount)
  address: { type: Object, required: true },
  status: { type: String, required: true, default: "Đặt hàng thành công" },
  paymentMethod: { type: String, required: true },
  payment: { type: Boolean, required: true, default: false },
  date: { type: Number, required: true },
  orderCode: { type: String },
});

const orderModel =
  mongoose.models.order || mongoose.model("order", orderSchema);
export default orderModel;
