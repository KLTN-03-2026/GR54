import React from "react";
import Title from "../components/Title";
import { assets } from "../assets/assets";
import NewsletterBox from "../components/NewsletterBox";

const Contact = () => {
  return (
    <div>
      <div className="text-center text-2xl pt-10 border-t">
        <Title text1={"Liên hệ với chúng tôi"} />
      </div>

      <div className="my-10 flex flex-col justify-center md:flex-row gap-10 mb-28">
        <img
          src={assets.contact_img}
          className="w-full md:max-w-[480px]"
          alt=""
        />
        <div className="flex flex-col justify-center items-start gap-6">
          <p className="font-semibold text-xl text-gray-600">
            Thông tin cửa hàng
          </p>
          <p className="text-gray-500">
            Địa chỉ: 29 Nguyễn Hành, phường Cẩm Lệ, TP Đà Nẵng
          </p>
          <p className="text-gray-500">Tel: 0912147204</p>
          <p className="text-gray-500">Email: centralfashion@gmail.com</p>
        </div>
      </div>

      <NewsletterBox />
    </div>
  );
};

export default Contact;
