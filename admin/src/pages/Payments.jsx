import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { backendUrl, currency } from "../App.jsx";
import { assets } from "../assets/assets.js";

const Payments = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter states
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [search, setSearch] = useState("");

  // Fetch orders
  const fetchAllOrders = async () => {
    if (!token) return;

    try {
      const response = await axios.post(
        backendUrl + "/api/order/list",
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        const sortedOrders = response.data.orders
          .slice()
          .sort((a, b) => new Date(b.date) - new Date(a.date));
        setOrders(sortedOrders);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const paymentStatusHandler = async (event, orderId) => {
    try {
      const newStatus = event.target.value === "paid";
      await axios.post(
        backendUrl + "/api/order/status",
        { orderId, payment: newStatus },
        { headers: { token } }
      );
      await fetchAllOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  // Filtered orders
  const filteredOrders = orders
    .filter((order) =>
      search
        ? (order.address.firstName + " " + order.address.lastName)
            .toLowerCase()
            .includes(search.toLowerCase())
        : true
    )
    .filter((order) =>
      paymentFilter === "all"
        ? true
        : order.payment === (paymentFilter === "paid")
    )
    .filter((order) =>
      methodFilter === "all"
        ? true
        : order.paymentMethod.toLowerCase() === methodFilter
    );

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold">Quản lý thanh toán</h2>

      {/* Filter */}
      <div className="flex flex-wrap gap-4 mb-4">
        <input
          type="text"
          placeholder="Tìm kiếm khách hàng..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border px-3 py-2 rounded"
        />

        <select
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border px-3 py-2 rounded"
        >
          <option value="all">Tất cả thanh toán</option>
          <option value="paid">Đã thanh toán</option>
          <option value="unpaid">Chưa thanh toán</option>
        </select>

        <select
          value={methodFilter}
          onChange={(e) => {
            setMethodFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border px-3 py-2 rounded"
        >
          <option value="all">Tất cả phương thức</option>
          <option value="cod">COD</option>
          <option value="momo">MoMo</option>
          <option value="vnpay">VNPay</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] items-center py-2 px-2 bg-gray-100 font-semibold text-sm border-b">
            <span>Biểu tượng</span>
            <span>Khách hàng</span>
            <span>Số tiền</span>
            <span>Phương thức</span>
            <span>Trạng thái</span>
            <span className="text-center">Ngày đặt</span>
          </div>

          {paginatedOrders.map((order) => (
            <div
              key={order._id}
              className="grid grid-cols-[1fr_2fr_1fr_1fr_1fr_1fr] items-center border-b py-3 px-2 hover:bg-gray-50 transition text-sm"
            >
              <img src={assets.parcel_icon} alt="" className="w-12" />

              <div>
                <p className="font-medium">
                  {order.address.firstName} {order.address.lastName}
                </p>
                <p>
                  {order.address.street}, {order.address.city},{" "}
                  {order.address.country}
                </p>
                <p>{order.address.phone}</p>
              </div>

              <p>
                {order.amount.toLocaleString("vi-VN")} {currency}
              </p>
              <p className="capitalize">{order.paymentMethod}</p>

              <select
                value={order.payment ? "paid" : "unpaid"}
                onChange={(e) => paymentStatusHandler(e, order._id)}
                className="p-2 font-semibold"
              >
                <option value="paid">Đã thanh toán</option>
                <option value="unpaid">Chưa thanh toán</option>
              </select>

              <div className="text-center">
                <p>{new Date(order.date).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div className="flex gap-2 justify-center mt-4">
        {currentPage > 1 && (
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &lt;
          </button>
        )}

        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 border rounded ${
              currentPage === i + 1 ? "bg-gray-300" : "hover:bg-gray-200"
            }`}
          >
            {i + 1}
          </button>
        ))}

        {currentPage < totalPages && (
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &gt;
          </button>
        )}
      </div>
    </div>
  );
};

export default Payments;
