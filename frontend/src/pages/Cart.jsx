import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import QuantityControl from "../components/QuantityControl";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";

const Cart = () => {
  // 🌟 ĐÃ GOM LẠI: Chỉ khai báo useContext đúng 1 lần duy nhất tại đây
  const {
    products,
    cartItems,
    updateQuantity,
    currency,
    discount,
    setDiscount,
  } = useContext(ShopContext);

  const navigate = useNavigate();

  const [cartData, setCartData] = useState([]);
  const [selectedItems, setSelectedItems] = useState({});
  const [voucherCode, setVoucherCode] = useState("");

  // Chuyển cartItems từ context thành array dễ dùng
  useEffect(() => {
    const tempData = [];
    for (const productId in cartItems) {
      for (const size in cartItems[productId]) {
        if (cartItems[productId][size] > 0) {
          tempData.push({
            _id: productId,
            size,
            quantity: cartItems[productId][size],
          });
        }
      }
    }
    setCartData(tempData);
  }, [cartItems]);

  const toggleSelect = (key) =>
    setSelectedItems((prev) => ({ ...prev, [key]: !prev[key] }));

  const allSelected =
    cartData.length > 0 &&
    cartData.every((item) => selectedItems[`${item._id}_${item.size}`]);

  const toggleSelectAll = () => {
    if (allSelected) setSelectedItems({});
    else {
      const newSelected = {};
      cartData.forEach(
        (item) => (newSelected[`${item._id}_${item.size}`] = true),
      );
      setSelectedItems(newSelected);
    }
  };

  const selectedCartData = cartData.filter(
    (item) => selectedItems[`${item._id}_${item.size}`],
  );

  return (
    <div className="border-t pt-14">
      <div className="text-2xl mb-3">
        <Title text1={"Giỏ hàng"} />
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* LEFT: danh sách sản phẩm */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-3 px-1">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleSelectAll}
            />
            <p className="text-gray-700 font-medium cursor-pointer">
              Chọn tất cả
            </p>
          </div>

          {cartData.map((item, index) => {
            const productData = products.find((p) => p._id === item._id);
            if (!productData) return null;

            const key = `${item._id}_${item.size}`;

            // lấy tồn kho theo size
            const sizeItem = productData.sizes.find(
              (s) => s.size === item.size,
            );
            const maxQty = sizeItem?.qty || 0;

            return (
              <div
                key={index}
                className="py-4 border-t border-gray-300 grid grid-cols-[0.5fr_4fr_0.5fr_0.5fr] items-center gap-4 text-gray-700"
              >
                <input
                  type="checkbox"
                  checked={selectedItems[key] || false}
                  onChange={() => toggleSelect(key)}
                />

                <div className="flex items-start gap-6">
                  <img
                    src={productData.image[0]}
                    className="w-16 sm:w-20"
                    alt=""
                  />
                  <div>
                    <p className="text-xs sm:text-lg font-medium">
                      {productData.name}
                    </p>
                    <div className="flex items-center gap-5 mt-2">
                      <p>
                        {productData.price.toLocaleString("vi-VN")}
                        {currency}
                      </p>
                      <p className="px-2 sm:px-3 py-1 border border-gray-300 bg-slate-50">
                        {item.size}
                      </p>
                    </div>
                  </div>
                </div>

                <QuantityControl
                  value={item.quantity}
                  max={maxQty}
                  onChange={(val) => {
                    if (val === "") return;
                    updateQuantity(item._id, item.size, val);
                  }}
                />

                <img
                  src={assets.bin_icon}
                  className="w-4 mr-4 sm:w-5 cursor-pointer"
                  onClick={() => updateQuantity(item._id, item.size, 0)}
                  alt=""
                />
              </div>
            );
          })}
        </div>

        {/* RIGHT: tổng tiền */}
        <div className="w-full lg:w-[400px]">
          <CartTotal
            cartItems={selectedCartData}
            voucherCode={voucherCode}
            setVoucherCode={setVoucherCode}
            discount={discount}
            setDiscount={setDiscount}
          />

          <div className="w-full text-end">
            <button
              onClick={() => {
                if (selectedCartData.length === 0) {
                  toast.error("Vui lòng chọn ít nhất 1 sản phẩm");
                  return;
                }

                navigate("/place-order", {
                  state: {
                    selectedCartData,
                    discount,
                  },
                });
              }}
              className="bg-black text-white text-sm my-8 px-8 py-3 cursor-pointer hover:bg-gray-900"
            >
              Đặt hàng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
