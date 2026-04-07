import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";
import Title from "../components/Title";

const Orders = () => {
  const { backendUrl, token, currency } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);

  // 📦 Lấy toàn bộ đơn hàng của user
  const loadOrders = async () => {
    try {
      if (!token) return;

      const response = await axios.post(
        `${backendUrl}/api/order/userorders`,
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        setOrders(response.data.orders.reverse()); // giữ nguyên cấu trúc đơn hàng
      }
    } catch (error) {
      console.log("Lỗi load đơn hàng:", error.message);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [token]);

  // 👀 Theo dõi đơn hàng riêng (reload 1 đơn)
  const handleTrackOrder = async (orderId) => {
    try {
      const response = await axios.post(
        `${backendUrl}/api/order/userorders`,
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        const updatedOrder = response.data.orders.find(
          (o) => o._id === orderId
        );
        if (updatedOrder) {
          setOrders((prev) =>
            prev.map((o) => (o._id === orderId ? updatedOrder : o))
          );
        }
      }
    } catch (error) {
      console.log("Lỗi theo dõi đơn hàng:", error.message);
    }
  };

  return (
    <div className="border-t pt-16">
      <div className="text-2xl mb-6">
        <Title text1={"Đơn hàng của bạn"} />
      </div>

      {orders.length === 0 ? (
        <p className="text-gray-500">Bạn chưa có đơn hàng nào.</p>
      ) : (
        orders.map((order, index) => (
          <div
            key={order._id}
            className="border-t border-b border-gray-300 py-6 mb-6 text-gray-700"
          >
            {/* Thông tin chung của đơn */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4">
              <div>
                <p className="font-medium text-base">
                  Mã đơn: <span className="text-gray-500">{order._id}</span>
                </p>
                <p className="text-sm mt-1">
                  Ngày đặt:{" "}
                  <span className="text-gray-500">
                    {new Date(order.date).toLocaleDateString("vi-VN")}
                  </span>
                </p>
                <p className="text-sm mt-1">
                  Phương thức:{" "}
                  <span className="text-gray-500">{order.paymentMethod}</span>
                </p>
                <p className="text-sm mt-1">
                  Thanh toán:{" "}
                  <span className="text-gray-500">
                    {order.payment ? "Đã thanh toán" : "Chưa thanh toán"}
                  </span>
                </p>
              </div>

              <div className="mt-4 md:mt-0 flex items-center gap-3">
                {/* Hiển thị trạng thái có màu động */}
                <div className="flex items-center gap-2">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      order.status === "Đã giao hàng"
                        ? "bg-green-500"
                        : order.status === "Đang giao hàng"
                        ? "bg-yellow-500"
                        : order.status === "Đang đóng gói"
                        ? "bg-blue-500"
                        : order.status === "Đã đặt hàng"
                        ? "bg-gray-400"
                        : "bg-orange-500"
                    } transition-all duration-300`}
                  ></span>

                  <p
                    className={`font-medium text-sm md:text-base transition-colors duration-300 ${
                      order.status === "Đã giao hàng"
                        ? "text-green-600"
                        : order.status === "Đang giao hàng"
                        ? "text-yellow-600"
                        : order.status === "Đang đóng gói"
                        ? "text-blue-600"
                        : "text-gray-600"
                    }`}
                  >
                    {order.status}
                  </p>
                </div>

                <button
                  onClick={() => handleTrackOrder(order._id)}
                  className="border border-gray-300 px-4 py-2 text-sm font-medium rounded-sm cursor-pointer hover:bg-gray-100 transition"
                >
                  Theo dõi đơn hàng
                </button>
              </div>
            </div>

            {/* Danh sách sản phẩm trong đơn */}
            <div>
              {order.items.map((item, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 py-3 border-t border-gray-200 text-sm"
                >
                  <img
                    src={item.image[0]}
                    alt={item.name}
                    className="w-16 sm:w-20 rounded"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-gray-500 mt-1">
                      {item.price.toLocaleString("vi-VN")}
                      {currency} | Số lượng: {item.quantity} | Size: {item.size}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Tổng tiền */}
            <div className="text-right mt-4 font-semibold">
              Tổng tiền:{" "}
              <span className="text-green-600">
                {order.amount.toLocaleString("vi-VN")}
                {currency}
              </span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Orders;
