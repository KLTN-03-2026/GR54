import React, { useContext, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import Title from "../components/Title";
import CartTotal from "../components/CartTotal";
import { assets } from "../assets/assets";
import { ShopContext } from "../context/ShopContext";
import { useLocation, useNavigate } from "react-router-dom";

const PlaceOrder = () => {
  const { backendUrl, token, deliveryFee, products, setCartItems, discount } =
    useContext(ShopContext);
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedCartData = [] } = location.state || {};

  const [method, setMethod] = useState("cod");
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    country: "",
    phone: "",
  });

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Email không đúng định dạng!");
      return;
    }
    // Validate phone
    if (!/^[0-9]{10}$/.test(formData.phone)) {
      toast.error("Số điện thoại phải gồm đúng 10 chữ số!");
      return;
    }
    if (selectedCartData.length === 0) {
      toast.error("Không có sản phẩm nào để đặt hàng!");
      return;
    }

    try {
      const orderItems = selectedCartData
        .map((item) => {
          const product = structuredClone(
            products.find((p) => p._id === item._id)
          );
          if (product) {
            product.size = item.size;
            product.quantity = item.quantity;
            return product;
          }
          return null;
        })
        .filter(Boolean);

      const cartAmount = selectedCartData.reduce((sum, item) => {
        const product = products.find((p) => p._id === item._id);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0);

      const totalAmount = cartAmount + deliveryFee - discount;

      const orderData = {
        userId: localStorage.getItem("userId"),
        address: formData,
        items: orderItems,
        cartAmount, // tổng tiền sản phẩm
        discount, // voucher
        deliveryFee, // phí ship
        amount: cartAmount + deliveryFee - discount, // tổng cuối
        paymentMethod: method.toUpperCase(),
      };

      if (method === "cod") {
        const response = await axios.post(
          `${backendUrl}/api/order/place`,
          orderData,
          { headers: { token } }
        );
        if (response.data.success) {
          setCartItems({});
          toast.success("Đặt hàng thành công!");
          navigate("/orders");
        } else {
          toast.error(response.data.message);
        }
      } else if (method === "momo") {
        const response = await axios.post(
          `${backendUrl}/api/payment/momo`,
          { ...orderData },
          { headers: { token } }
        );
        if (response.data.payUrl) window.location.href = response.data.payUrl;
        else toast.error("Không nhận được link thanh toán MoMo!");
      } 
       else if (method === "payos") {
        const response = await axios.post(
          `${backendUrl}/api/payos`,
          { ...orderData },
          { headers: { token } }
        );
        const payosUrl = response.data.checkoutUrl || response.data.payUrl;
        if (payosUrl) window.location.href = payosUrl;
        else toast.error("Không nhận được link thanh toán PayOS");
      } else {
        toast.error("Vui lòng chọn phương thức thanh toán!");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
    >
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1="Thông tin giao hàng" />
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            name="firstName"
            placeholder="Tên"
            value={formData.firstName}
            onChange={onChangeHandler}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            required
          />
          <input
            type="text"
            name="lastName"
            placeholder="Họ"
            value={formData.lastName}
            onChange={onChangeHandler}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            required
          />
        </div>
        <input
          type="text"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={onChangeHandler}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          required
        />
        <input
          type="text"
          name="street"
          placeholder="Địa chỉ"
          value={formData.street}
          onChange={onChangeHandler}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          required
        />
        <input
          type="text"
          name="city"
          placeholder="Thành phố"
          value={formData.city}
          onChange={onChangeHandler}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          required
        />
        <input
          type="text"
          name="country"
          placeholder="Quốc gia"
          value={formData.country}
          onChange={onChangeHandler}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          required
        />
        <input
          type="text"
          name="phone"
          placeholder="Số điện thoại"
          value={formData.phone}
          onChange={onChangeHandler}
          className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
          required
        />
      </div>

      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal
            cartItems={selectedCartData}
            discount={discount}
            hideVoucherInput={true}
          />
        </div>

        <div className="mt-12">
          <Title text1="Phương thức thanh toán" />
          <div className="flex flex-col gap-3 lg:flex-row">
            <div
              onClick={() => setMethod("vnpay")}
              className="flex items-center gap-3 border border-gray-300 p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${
                  method === "vnpay" ? "bg-green-400" : ""
                }`}
              ></p>
              <img src={assets.vnpay_logo} className="h-5 mx-4" alt="" />
            </div>
            <div
              onClick={() => setMethod("momo")}
              className="flex items-center gap-3 border border-gray-300 p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${
                  method === "momo" ? "bg-green-400" : ""
                }`}
              ></p>
              <img src={assets.momo_logo} className="h-5 mx-4" alt="" />
            </div>
            <div
              onClick={() => setMethod("payos")}
              className="flex items-center gap-3 border border-gray-300 p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${
                  method === "payos" ? "bg-green-400" : ""
                }`}
              ></p>
              <img src={assets.payos_logo} className="h-5 mx-4" alt="" />
            </div>
            <div
              onClick={() => setMethod("cod")}
              className="flex items-center gap-3 border border-gray-300 p-2 px-3 cursor-pointer"
            >
              <p
                className={`min-w-3.5 h-3.5 border rounded-full ${
                  method === "cod" ? "bg-green-400" : ""
                }`}
              ></p>
              <p className="text-gray-500 text-sm font-medium mx-4">COD</p>
            </div>
          </div>
          <div className="text-gray-500 italic my-2 text-sm">
            (*COD: Thanh toán khi nhận hàng)
          </div>
        </div>

        <div className="w-full text-end mt-8">
          <button
            type="submit"
            className="bg-black text-white px-16 py-3 text-sm cursor-pointer hover:opacity-90"
          >
            Thanh toán
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
