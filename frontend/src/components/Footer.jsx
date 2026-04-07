import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div>
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        <div>
          <img src={assets.logo} className="mb-5 w-32" alt="" />
          <p className="w-full md:w-2/3 text-gray-600">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. At odit
            aut, ea autem unde officiis incidunt nostrum, fugit nihil numquam
            iste consequatur accusantium! Quibusdam delectus, hic mollitia eum
            ratione voluptatem!
          </p>
        </div>

        <div>
          <p className="text-xl font-medium mb-5 uppercase">Central Fashion</p>
          <ul className="flex flex-col gap-1 text-gray-600">
            <li>Trang chủ</li>
            <li>Về chúng tôi</li>
            <li>Giao hàng</li>
            <li>Chính sách bảo mật</li>
          </ul>
        </div>

        <div>
          <p className="text-xl font-medium mb-5 uppercase">Liên hệ</p>
          <ul className="flex flex-col gap-1 text-gray-600">
            <li>Số điện thoại: 0912147204</li>
            <li>Email: centralfashion@gmail.com</li>
          </ul>
        </div>
      </div>

      <div>
        <hr className="border-gray-400" />
        <p className="py-5 text-sm text-center">
          Copyright © 2025 Central Fashion. All rights reserved
        </p>
      </div>
    </div>
  );
};

export default Footer;
