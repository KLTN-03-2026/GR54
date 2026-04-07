import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl } from "../App.jsx";
import { toast } from "sonner";

const Coupons = ({ token }) => {
  const [coupons, setCoupons] = useState([]);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [type, setType] = useState("percent");
  const [status, setStatus] = useState("active");
  const [endDate, setEndDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Lấy danh sách coupon
  const fetchCoupons = async () => {
    if (!token) return;
    try {
      const res = await axios.get(
        backendUrl +
          `/api/coupon/${
            filterStatus === "all" ? "list" : "filter?status=" + filterStatus
          }`,
        {
          headers: { token },
        }
      );
      if (res.data.success) setCoupons(res.data.coupons);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [token, filterStatus]);

  // Tạo coupon
  const handleCreate = async () => {
    if (!code.trim() || !discount || !endDate) {
      toast.error("Vui lòng điền đầy đủ thông tin và ngày kết thúc");
      return;
    }

    const startDate = new Date();

    if (startDate > new Date(endDate)) {
      toast.error("Ngày kết thúc phải sau ngày tạo");
      return;
    }

    try {
      const res = await axios.post(
        backendUrl + "/api/coupon/create",
        {
          code,
          discount: Number(discount),
          type,
          status,
          startDate,
          endDate: new Date(endDate),
        },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        fetchCoupons();
        setCode("");
        setDiscount("");
        setEndDate("");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  // Xóa coupon
  const handleDelete = async (id) => {
    try {
      const res = await axios.delete(backendUrl + "/api/coupon/delete/" + id, {
        headers: { token },
      });
      if (res.data.success) {
        toast.success(res.data.message);
        fetchCoupons();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  // Pagination logic
  const totalPages = Math.ceil(coupons.length / itemsPerPage);
  const paginatedCoupons = coupons.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">Quản lý voucher</h2>

      {/* Form tạo voucher */}
      <div className="flex gap-2 flex-wrap items-center">
        <input
          placeholder="Code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <input
          type="number"
          placeholder="Discount"
          value={discount}
          onChange={(e) => setDiscount(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="percent">Phần trăm</option>
          <option value="amount">Tiền mặt</option>
        </select>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <button
          onClick={handleCreate}
          className="bg-blue-500 text-white px-3 py-1 rounded"
        >
          Tạo
        </button>
      </div>

      <div className="flex gap-2 items-center">
        <label className="font-semibold">Lọc trạng thái:</label>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border px-2 py-1 rounded"
        >
          <option value="all">Tất cả</option>
          <option value="active">Còn hoạt động</option>
          <option value="inactive">Hết hạn</option>
        </select>
      </div>

      {/* Table voucher */}
      <div className="overflow-x-auto mt-4">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-2 py-1">Code</th>
              <th className="border px-2 py-1">Discount</th>
              <th className="border px-2 py-1">Type</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Ngày tạo</th>
              <th className="border px-2 py-1">Ngày kết thúc</th>
              <th className="border px-2 py-1">Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCoupons.map((c) => (
              <tr key={c._id} className="text-center">
                <td className="border px-2 py-1">{c.code}</td>
                <td className="border px-2 py-1">{c.discount}</td>
                <td className="border px-2 py-1">{c.type}</td>
                <td className="border px-2 py-1">{c.status}</td>
                <td className="border px-2 py-1">
                  {new Date(c.startDate).toLocaleDateString()}
                </td>
                <td className="border px-2 py-1">
                  {new Date(c.endDate).toLocaleDateString()}
                </td>
                <td className="border px-2 py-1">
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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

export default Coupons;
