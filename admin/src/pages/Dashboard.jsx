import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl, currency } from "../App";
import { toast } from "sonner";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AA00FF"];

const Dashboard = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  // Filter state
  const [filter, setFilter] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [filteredOrders, setFilteredOrders] = useState([]);

  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    todayOrders: 0,
  });

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      const res = await axios.post(
        backendUrl + "/api/order/list",
        {},
        { headers: { token } }
      );
      if (res.data.success) setOrders(res.data.orders);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Fetch Users
  const fetchUsers = async () => {
    try {
      const res = await axios.get(backendUrl + "/api/admin/users/all", {
        headers: { token },
      });
      if (res.data.success) {
        setUsers(res.data.users);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchUsers();
  }, []);

  // ---------------------------
  // FILTER ORDERS
  // ---------------------------
  useEffect(() => {
    let result = [...orders];

    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Bộ lọc mặc định
    if (filter === "today") {
      result = result.filter(
        (o) => new Date(o.date).toDateString() === today.toDateString()
      );
    }

    if (filter === "week") {
      result = result.filter((o) => new Date(o.date) >= startOfWeek);
    }

    if (filter === "month") {
      result = result.filter((o) => new Date(o.date) >= startOfMonth);
    }

    // ---------------------------
    // KIỂM TRA NGÀY BẮT ĐẦU > NGÀY KẾT THÚC
    // ---------------------------
    if (filter === "range") {
      if (!startDate || !endDate) {
        toast.error("Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc");
        setFilteredOrders([]);
        return;
      }

      const s = new Date(startDate);
      const e = new Date(endDate);

      if (s > e) {
        toast.error("Ngày bắt đầu không thể lớn hơn ngày kết thúc!");
        setFilteredOrders([]);
        return;
      }

      result = result.filter((o) => {
        const d = new Date(o.date);
        return d >= s && d <= e;
      });
    }

    setFilteredOrders(result);
  }, [filter, startDate, endDate, orders]);

  // ---------------------------
  // CALCULATE STATS
  // ---------------------------
  useEffect(() => {
    const totalRevenue = filteredOrders.reduce(
      (sum, order) => sum + (order.payment ? order.amount : 0),
      0
    );
    const totalOrders = filteredOrders.length;
    const today = new Date().toDateString();
    const todayOrders = filteredOrders.filter(
      (o) => new Date(o.date).toDateString() === today
    ).length;

    setStats({ totalRevenue, totalOrders, todayOrders });
  }, [filteredOrders]);

  // ---------------------------
  // CHART DATA
  // ---------------------------

  // Revenue by month
  const monthlyRevenue = Array(12).fill(0);
  filteredOrders.forEach((o) => {
    if (o.payment) monthlyRevenue[new Date(o.date).getMonth()] += o.amount;
  });
  const chartRevenueMonth = monthlyRevenue.map((v, i) => ({
    month: `T${i + 1}`,
    revenue: v,
  }));

  // Last 30 days
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    return d.toLocaleDateString("vi-VN");
  });
  const chartRevenue30 = last30Days.map((date) => {
    const ordersOnDay = filteredOrders.filter(
      (o) => new Date(o.date).toLocaleDateString("vi-VN") === date
    );
    return {
      date,
      revenue: ordersOnDay.reduce(
        (sum, o) => sum + (o.payment ? o.amount : 0),
        0
      ),
      orders: ordersOnDay.length,
    };
  });

  // Top 5 customers
  const topCustomers = users
    .map((u) => {
      const userOrders = filteredOrders.filter(
        (o) => o.userId === u._id && o.payment
      );
      const totalSpent = userOrders.reduce((sum, o) => sum + o.amount, 0);
      return { name: u.name, totalSpent };
    })
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, 5);

  // ---------------------------
  // PAYMENT METHODS (MoMo + VNPay luôn hiển thị)
  // ---------------------------
  const paymentMethods = {
    Momo: 0,
    VnPay: 0,
  };

  filteredOrders.forEach((o) => {
    const method = o.paymentMethod || "Khác";
    paymentMethods[method] = (paymentMethods[method] || 0) + 1;
  });

  const paymentData = [
    { name: "Momo", value: paymentMethods["Momo"], color: "#AA00FF" },
    { name: "VnPay", value: paymentMethods["VnPay"], color: "#00C49F" },

    ...Object.entries(paymentMethods)
      .filter(([name]) => name !== "Momo" && name !== "VnPay")
      .map(([name, value], idx) => ({
        name,
        value,
        color: COLORS[idx % COLORS.length],
      })),
  ];

  // Customers by month
  const customersByMonth = Array(12).fill(0);
  filteredOrders.forEach((o) => {
    if (o.userId) {
      const month = new Date(o.date).getMonth();
      customersByMonth[month]++;
    }
  });
  const customerChartData = customersByMonth.map((v, i) => ({
    month: `T${i + 1}`,
    value: v,
  }));

  // ---------------------------
  // RENDER
  // ---------------------------
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-bold">Dashboard Admin</h1>

      {/* FILTER UI */}
      <div className="bg-white p-4 shadow rounded flex flex-wrap gap-3 items-end">
        <select
          className="border p-2 rounded"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Tất cả</option>
          <option value="today">Hôm nay</option>
          <option value="week">Tuần này</option>
          <option value="month">Tháng này</option>
          <option value="range">Khoảng thời gian</option>
        </select>

        {filter === "range" && (
          <>
            <div>
              <label>Từ ngày</label>
              <input
                type="date"
                className="border p-2 rounded ml-2"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <label>Đến ngày</label>
              <input
                type="date"
                className="border p-2 rounded ml-2"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SummaryBox
          label="Tổng doanh thu"
          value={stats.totalRevenue.toLocaleString("vi-VN") + " " + currency}
        />
        <SummaryBox label="Tổng đơn hàng" value={stats.totalOrders} />
        <SummaryBox label="Đơn hàng hôm nay" value={stats.todayOrders} />
        <SummaryBox label="Tổng khách hàng" value={users.length} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Revenue 12 months */}
        <ChartBox title="Doanh thu 12 tháng">
          <LineChart data={chartRevenueMonth}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="revenue" stroke="#3b82f6" />
          </LineChart>
        </ChartBox>

        {/* Revenue last 30 days */}
        <ChartBox title="Doanh thu & Đơn hàng 30 ngày">
          <LineChart data={chartRevenue30}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Line type="monotone" dataKey="revenue" stroke="#3b82f6" />
            <Line type="monotone" dataKey="orders" stroke="#FF8042" />
          </LineChart>
        </ChartBox>

        {/* Payment methods */}
        <ChartBox title="Phương thức thanh toán">
          <PieChart>
            <Pie
              data={paymentData}
              dataKey="value"
              nameKey="name"
              outerRadius={80}
              label
            >
              {paymentData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ChartBox>

        {/* Customers by month */}
        <ChartBox title="Khách hàng theo tháng">
          <BarChart data={customerChartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#82ca9d" />
          </BarChart>
        </ChartBox>

        {/* Top 5 Customers */}
        <div className="bg-white p-4 shadow rounded">
          <p className="font-semibold mb-2">Top 5 khách hàng</p>
          <ul>
            {topCustomers.map((c, i) => (
              <li key={i} className="border-b p-2 flex justify-between">
                <span>{c.name}</span>
                <span>
                  {c.totalSpent.toLocaleString("vi-VN")} {currency}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white p-5 shadow rounded">
        <p className="font-semibold mb-3">Đơn hàng gần nhất</p>
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 text-left">Khách hàng</th>
              <th className="p-2 text-left">Số tiền</th>
              <th className="p-2 text-left">Phương thức</th>
              <th className="p-2 text-left">Thanh toán</th>
              <th className="p-2 text-left">Ngày</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.slice(0, 5).map((order) => (
              <tr key={order._id} className="border-t">
                <td className="p-2">
                  {order.address.firstName} {order.address.lastName}
                </td>
                <td className="p-2">
                  {order.amount.toLocaleString("vi-VN")} {currency}
                </td>
                <td className="p-2 capitalize">{order.paymentMethod}</td>
                <td className="p-2">
                  {order.payment ? "Đã thanh toán" : "Chưa thanh toán"}
                </td>
                <td className="p-2">
                  {new Date(order.date).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const SummaryBox = ({ label, value }) => (
  <div className="bg-white p-4 shadow rounded">
    <p className="text-gray-500">{label}</p>
    <p className="text-2xl font-bold">{value}</p>
  </div>
);

const ChartBox = ({ title, children }) => (
  <div className="bg-white p-4 shadow rounded h-[300px]">
    <p className="font-semibold mb-2">{title}</p>
    <ResponsiveContainer width="100%" height="100%">
      {children}
    </ResponsiveContainer>
  </div>
);

export default Dashboard;
