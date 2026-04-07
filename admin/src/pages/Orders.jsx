import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl, currency } from "../App.jsx";
import { toast } from "sonner";
import { assets } from "../assets/assets.js";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter states
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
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
        // Sắp xếp theo ngày đặt: mới nhất lên đầu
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

  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(
        backendUrl + "/api/order/status",
        { orderId, status: event.target.value },
        { headers: { token } }
      );

      if (response.data.success) {
        await fetchAllOrders();
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || error.message);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, [token]);

  // Filtered & paginated
  const filteredOrders = orders
    .filter((order) =>
      search
        ? (order.address.firstName + " " + order.address.lastName)
            .toLowerCase()
            .includes(search.toLowerCase())
        : true
    )
    .filter((order) =>
      statusFilter === "all" ? true : order.status === statusFilter
    )
    .filter((order) =>
      paymentFilter === "all"
        ? true
        : order.payment === (paymentFilter === "paid")
    );

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold">Quản lý đơn hàng</h2>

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
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border px-3 py-2 rounded"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="Đã đặt hàng">Đã đặt hàng</option>
          <option value="Đang đóng gói">Đang đóng gói</option>
          <option value="Đã gửi hàng">Đã gửi hàng</option>
          <option value="Đang giao hàng">Đang giao hàng</option>
          <option value="Đã giao hàng">Đã giao hàng</option>
        </select>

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
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-[0.5fr_2fr_1fr_1fr_1fr_1fr] items-center py-2 px-2 bg-gray-100 font-semibold text-sm border-b">
            <span>Biểu tượng</span>
            <span>Thông tin đơn hàng</span>
            <span>Số lượng</span>
            <span>Thanh toán</span>
            <span>Ngày đặt</span>
            <span className="text-center">Hành động</span>
          </div>

          {paginatedOrders.map((order) => (
            <div
              key={order._id}
              className="grid grid-cols-[0.5fr_2fr_1fr_1fr_1fr_1fr] items-start border-b py-3 px-2 hover:bg-gray-50 transition text-sm"
            >
              <img src={assets.parcel_icon} alt="" className="w-12" />

              <div>
                {order.items.map((item, idx) => (
                  <p key={idx} className="py-0.5">
                    {item.name} x {item.quantity} <span>{item.size}</span>
                  </p>
                ))}

                <p className="mt-2 font-medium">
                  {order.address.firstName} {order.address.lastName}
                </p>
                <p>
                  {order.address.street}, {order.address.city},{" "}
                  {order.address.country}
                </p>
                <p>{order.address.phone}</p>
              </div>

              <p>{order.items.length}</p>
              <p>{order.payment ? "Đã thanh toán" : "Chưa thanh toán"}</p>
              <p>{new Date(order.date).toLocaleDateString()}</p>

              <select
                onChange={(e) => statusHandler(e, order._id)}
                className="p-2 font-semibold"
                value={order.status}
              >
                <option value="Đã đặt hàng">Đã đặt hàng</option>
                <option value="Đang đóng gói">Đang đóng gói</option>
                <option value="Đã gửi hàng">Đã gửi hàng</option>
                <option value="Đang giao hàng">Đang giao hàng</option>
                <option value="Đã giao hàng">Đã giao hàng</option>
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-4">
        {currentPage > 1 && (
          <button
            onClick={() => setCurrentPage((p) => p - 1)}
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
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &gt;
          </button>
        )}
      </div>
    </div>
  );
};

export default Orders;
