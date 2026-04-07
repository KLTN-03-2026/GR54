import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import axios from "axios";
import { toast } from "sonner";

const CartTotal = ({
  cartItems,
  voucherCode,
  setVoucherCode,
  discount,
  setDiscount,
  hideVoucherInput,
}) => {
  const { products, currency, deliveryFee, backendUrl, token } =
    useContext(ShopContext);
  const [cartAmount, setCartAmount] = useState(0);

  useEffect(() => {
    const amount = cartItems.reduce((sum, item) => {
      const product = products.find((p) => p._id === item._id);
      if (!product) return sum;
      return sum + product.price * item.quantity;
    }, 0);
    setCartAmount(amount);
  }, [cartItems, products]);

  const applyVoucher = async () => {
    if (!voucherCode.trim()) {
      toast.error("Vui lòng nhập mã voucher!");
      return;
    }
    if (!token) {
      toast.error("Vui lòng đăng nhập để áp dụng voucher!");
      return;
    }

    try {
      const res = await axios.post(
        `${backendUrl}/api/coupon/apply`,
        { code: voucherCode, cartAmount },
        { headers: { token } }
      );
      if (res.data.success) {
        const discountValue = res.data.discountValue || 0;
        setDiscount(discountValue);
        toast.success(
          res.data.message || `Áp dụng voucher giảm ${discountValue}${currency}`
        );
      } else {
        setDiscount(0);
        toast.error(res.data.message);
      }
    } catch (err) {
      setDiscount(0);
      toast.error(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const totalAmount = cartAmount + deliveryFee - discount;

  return (
    <div className="w-full">
      <div className="text-2xl">
        <Title text1={"Thông tin đơn hàng"} />
      </div>

      <div className="flex flex-col gap-2 mt-2 text-sm">
        <div className="flex justify-between">
          <p>Tạm tính</p>
          <p>
            {cartAmount.toLocaleString("vi-VN")}
            {currency}
          </p>
        </div>

        {!hideVoucherInput && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              placeholder="Nhập mã voucher"
              className="border p-1 flex-1 rounded"
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
            />
            <button
              onClick={applyVoucher}
              type="button"
              className="bg-blue-600 text-white px-3 rounded hover:bg-blue-700"
            >
              Áp dụng
            </button>
          </div>
        )}

        {cartAmount > 0 && (
          <>
            <hr className="border-gray-300" />
            <div className="flex justify-between">
              <p>Phí giao hàng</p>
              <p>
                {deliveryFee.toLocaleString("vi-VN")}
                {currency}
              </p>
            </div>

            {discount > 0 && (
              <>
                <hr className="border-gray-300" />
                <div className="flex justify-between text-green-600 font-medium">
                  <p>Giảm giá</p>
                  <p>
                    -{discount.toLocaleString("vi-VN")}
                    {currency}
                  </p>
                </div>
              </>
            )}

            <hr className="border-gray-300" />
            <div className="flex justify-between font-medium text-gray-800">
              <p>Tổng cộng</p>
              <p>
                {totalAmount.toLocaleString("vi-VN")}
                {currency}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartTotal;
