import React, { useContext, useEffect, useState, useRef } from "react";
import { assets } from "../assets/assets";
import { Link, NavLink } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { Bell } from "lucide-react";

const Navbar = () => {
  const [visible, setVisible] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [todayCoupons, setTodayCoupons] = useState([]);
  const notifRef = useRef(null);

  const {
    setShowSearch,
    getCartCount,
    navigate,
    token,
    setToken,
    setCartItems,
    backendUrl,
  } = useContext(ShopContext);

  const logout = () => {
    navigate("/login");
    localStorage.removeItem("token");
    setToken("");
    setCartItems({});
  };

  // Lấy voucher hôm nay
  useEffect(() => {
    if (!token) return;
    axios
      .get(`${backendUrl}/api/coupon/today`, { headers: { token } })
      .then((res) => {
        if (res.data.success) setTodayCoupons(res.data.coupons);
      })
      .catch((err) => console.log(err));
  }, [token]);

  // Click ngoài popup để ẩn
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="flex items-center justify-between py-5 font-medium relative">
      {/* Logo */}
      <Link to="/">
        <img src={assets.logo} className="w-36" alt="" />
      </Link>

      {/* Menu */}
      <ul className="hidden sm:flex gap-5 text-sm text-gray-700">
        <NavLink to="/" className="flex flex-col items-center gap-1">
          <p>Trang chủ</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
        <NavLink to="/collection" className="flex flex-col items-center gap-1">
          <p>Bộ sưu tập</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
        <NavLink to="/about" className="flex flex-col items-center gap-1">
          <p>Giới thiệu</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
        <NavLink to="/contact" className="flex flex-col items-center gap-1">
          <p>Liên hệ</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
      </ul>

      {/* Right icons */}
      <div className="flex items-center gap-6 relative">
        {/* Search */}
        <img
          src={assets.search_icon}
          className="w-5 cursor-pointer"
          onClick={() => setShowSearch(true)}
          alt=""
        />

        {/* Voucher notification */}
        <div className="relative" ref={notifRef}>
          <Bell
            className="w-5 h-5 cursor-pointer text-gray-700"
            onClick={() => setShowNotif((prev) => !prev)}
          />
          {todayCoupons.length > 0 && (
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-600 rounded-full"></span>
          )}

          {showNotif && (
            <div className="absolute right-0 mt-2 w-64 bg-white border rounded shadow-lg z-50">
              <div className="p-2 font-bold border-b">Voucher hôm nay</div>
              <ul className="max-h-60 overflow-y-auto">
                {todayCoupons.length > 0 ? (
                  todayCoupons.map((c) => (
                    <li key={c._id} className="p-2 border-b hover:bg-gray-100">
                      <p className="font-medium">{c.code}</p>
                      <p className="text-sm text-gray-600">
                        Giảm{" "}
                        {c.type === "percent"
                          ? `${c.discount}%`
                          : `${c.discount}₫`}
                      </p>
                    </li>
                  ))
                ) : (
                  <li className="p-2 text-gray-500">
                    Hôm nay không có voucher nào
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Avatar */}
        <div className="group relative">
          <img
            onClick={() => (token ? null : navigate("/login"))}
            src={assets.profile_icon}
            className="w-5 cursor-pointer"
            alt=""
          />
          {token && (
            <div className="group-hover:block hidden absolute dropdown-menu right-0 pt-4">
              <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 text-gray-500 rounded">
                <p
                  onClick={() => navigate("/profile")}
                  className="cursor-pointer hover:text-black"
                >
                  Tài khoản
                </p>
                <p
                  onClick={() => navigate("/orders")}
                  className="cursor-pointer hover:text-black"
                >
                  Đơn hàng
                </p>
                <p onClick={logout} className="cursor-pointer hover:text-black">
                  Đăng xuất
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Cart */}
        <Link to="/cart" className="relative">
          <img src={assets.cart_icon} className="w-5 min-w-5" alt="" />
          <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
            {getCartCount()}
          </p>
        </Link>

        {/* Mobile menu icon */}
        <img
          src={assets.menu_icon}
          className="w-5 cursor-pointer sm:hidden"
          alt=""
          onClick={() => setVisible(true)}
        />
      </div>

      {/* Sidebar menu for small */}
      <div
        className={`absolute top-0 right-0 bottom-0 overflow-hidden bg-white transition-all ${
          visible ? "w-full" : "w-0"
        }`}
      >
        <div className="flex flex-col text-gray-600">
          <div
            className="flex items-center gap-4 p-3"
            onClick={() => setVisible(false)}
          >
            <img
              src={assets.dropdown_icon}
              className="h-4 rotate-180 cursor-pointer"
              alt=""
            />
            <p>Quay lại</p>
          </div>

          <NavLink
            to="/"
            className="py-2 pl-6 border-b border-gray-300"
            onClick={() => setVisible(false)}
          >
            Trang chủ
          </NavLink>
          <NavLink
            to="/collection"
            className="py-2 pl-6 border-b border-gray-300"
            onClick={() => setVisible(false)}
          >
            Bộ sưu tập
          </NavLink>
          <NavLink
            to="/about"
            className="py-2 pl-6 border-b border-gray-300"
            onClick={() => setVisible(false)}
          >
            Giới thiệu
          </NavLink>
          <NavLink
            to="/contact"
            className="py-2 pl-6 border-b border-gray-300"
            onClick={() => setVisible(false)}
          >
            Liên hệ
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
