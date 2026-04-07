import React, { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import { Routes, Route } from "react-router-dom";
// import Add from "./pages/Add.jsx";
import List from "./pages/List.jsx";
import Orders from "./pages/Orders.jsx";
import Login from "./components/Login.jsx";
import Customers from "./pages/Customers.jsx";
import Payments from "./pages/Payments.jsx";
import Coupons from "./pages/Coupons.jsx";
import Stock from "./pages/Stock.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import { Toaster } from "sonner";

export const backendUrl = import.meta.env.VITE_BACKEND_URL;
export const currency = "₫";

const App = () => {
  const [token, setToken] = useState(localStorage.getItem("token") || "");

  useEffect(() => {
    localStorage.setItem("token", token);
  }, [token]);

  return (
    <div className="bg-gray-50 min-h-screen">
      <Toaster />
      {token === "" ? (
        <Login setToken={setToken} />
      ) : (
        <>
          <Navbar setToken={setToken} />
          <div className="flex min-h-[calc(100vh-64px)]">
            <Sidebar />
            <main className="flex-1 p-6 overflow-x-auto">
              <Routes>
                <Route
                  path="/customers"
                  element={<Customers token={token} />}
                />
                {/* <Route path="/add" element={<Add token={token} />} /> */}
                <Route path="/list" element={<List token={token} />} />
                <Route path="/orders" element={<Orders token={token} />} />
                <Route path="/payments" element={<Payments token={token} />} />
                <Route path="/coupons" element={<Coupons token={token} />} />
                <Route path="/stock" element={<Stock token={token} />} />
                <Route
                  path="/dashboard"
                  element={<Dashboard token={token} />}
                />
              </Routes>
            </main>
          </div>
        </>
      )}
    </div>
  );
};

export default App;
