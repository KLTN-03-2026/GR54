import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { backendUrl } from "../App";

const Customers = ({ token }) => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [rankFilter, setRankFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchUsers = async () => {
    try {
      const res = await axios.get(
        backendUrl + `/api/admin/users/all-with-rank?search=${search}`,
        { headers: { token } }
      );
      if (res.data.success) setUsers(res.data.users);
      else toast.error(res.data.message);
    } catch (error) {
      toast.error("Không thể tải danh sách khách hàng!");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const removeUser = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa người dùng này?")) return;
    try {
      const res = await axios.post(
        backendUrl + "/api/admin/users/remove",
        { id },
        { headers: { token } }
      );
      if (res.data.success) {
        toast.success(res.data.message);
        fetchUsers();
      }
    } catch (error) {
      toast.error("Xóa thất bại!");
    }
  };

  const toggleLock = async (id) => {
    try {
      const res = await axios.post(
        backendUrl + "/api/admin/users/toggle-lock",
        { id },
        { headers: { token } }
      );
      if (res.data.success) fetchUsers();
    } catch (error) {
      toast.error("Thao tác thất bại!");
    }
  };

  const setRole = async (id, role) => {
    try {
      const res = await axios.post(
        backendUrl + "/api/admin/users/set-role",
        { id, role },
        { headers: { token } }
      );
      if (res.data.success) fetchUsers();
    } catch (error) {
      toast.error("Thao tác thất bại!");
    }
  };

  // Filter by rank
  const filteredUsers =
    rankFilter === "all" ? users : users.filter((u) => u.rank === rankFilter);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold mb-6">Quản lý người dùng</h2>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row gap-3 mb-4 items-center">
        <input
          type="text"
          placeholder="Tìm kiếm theo email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border rounded p-2 flex-1 min-w-[200px]"
        />
        <select
          value={rankFilter}
          onChange={(e) => {
            setRankFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="border rounded p-2 min-w-[150px]"
        >
          <option value="all">Tất cả</option>
          <option value="Vàng">Khách hàng Vàng</option>
          <option value="Bạc">Khách hàng Bạc</option>
          <option value="Đồng">Khách hàng Đồng</option>
          <option value="Chưa mua">Chưa mua</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border rounded">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 text-left">Họ tên</th>
              <th className="px-4 py-2 text-left">Email</th>
              <th className="px-4 py-2 text-left">Số điện thoại</th>
              <th className="px-4 py-2 text-left">Khóa</th>
              <th className="px-4 py-2 text-left">Role</th>
              <th className="px-4 py-2 text-left">Tổng đơn hàng</th>
              <th className="px-4 py-2 text-left">Hạng</th>
              <th className="px-4 py-2 text-left">Hành động</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedUsers.map((user) => (
              <tr key={user._id}>
                <td className="px-4 py-2">{user.name}</td>
                <td className="px-4 py-2">{user.email}</td>
                <td className="px-4 py-2">{user.phone || "Không có"}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => toggleLock(user._id)}
                    className={`px-2 py-1 rounded text-white cursor-pointer ${
                      user.isLocked ? "bg-red-500" : "bg-green-500"
                    }`}
                  >
                    {user.isLocked ? "Đã khóa" : "Mở khóa"}
                  </button>
                </td>
                <td className="px-4 py-2">
                  <select
                    value={user.role}
                    onChange={(e) => setRole(user._id, e.target.value)}
                    className="border rounded p-1"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-2">{user.totalOrders || 0}</td>
                <td className="px-4 py-2">{user.rank || "Chưa mua"}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => removeUser(user._id)}
                    className="text-red-500 font-bold px-2 py-1 border rounded cursor-pointer active:bg-red-500 active:text-white"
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

export default Customers;
