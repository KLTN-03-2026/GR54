import React, { useContext } from "react";
import { ShopContext } from "../context/ShopContext";
import { Link } from "react-router-dom";

const ProductItem = ({ id, image, name, price }) => {
  const { currency } = useContext(ShopContext);

  return (
    <Link to={`/product/${id}`} className="text-gray-700 cursor-pointer block">
      {/* 🌟 Thay đổi tại thẻ Div bọc ảnh và thẻ Img */}
      <div className="overflow-hidden bg-gray-100 aspect-[3/4] border border-gray-100 rounded">
        <img
          src={image[0]}
          className="w-full h-full object-cover object-top hover:scale-110 transition ease-in-out duration-300"
          alt={name}
        />
      </div>

      <p className="pt-3 pb-1 text-sm truncate">{name}</p>

      <p className="text-sm font-medium text-gray-900">
        {price.toLocaleString("vi-VN")}
        {currency}
      </p>
    </Link>
  );
};

export default ProductItem;
