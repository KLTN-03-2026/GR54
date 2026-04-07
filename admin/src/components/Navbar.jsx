import React from "react";
import { assets } from "../assets/assets";

const Navbar = ({ setToken }) => {
  return (
    <div className="flex items-center py-2 px-[4%] justify-between">
      <img src={assets.logo} className="w-[max(10%,80px)]" alt="" />
      <div className="max-w-[250px]">
        <p className="text-xl font-semibold text-gray-600 tracking-widest text-center">
          ADMIN PANEL
        </p>
      </div>

      <button
        onClick={() => setToken("")}
        className="bg-gray-600 text-white px-5 py-2 sm:px-7 sm:py-2 rounded-full text-xs sm:text-sm cursor-pointer"
      >
        Đăng xuất
      </button>
    </div>
  );
};

export default Navbar;
