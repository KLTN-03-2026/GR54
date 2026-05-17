import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import Title from "./Title";
import ProductItem from "./ProductItem.jsx";

const LatestCollection = () => {
  const { products } = useContext(ShopContext);
  const [latestProducts, setLatestProducts] = useState([]);

  useEffect(() => {
    setLatestProducts(products.slice(0, 10));
  }, [products]);

  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Title text1={"BỘ SƯU TẬP"} text2={"MỚI"} />
        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          Đột phá diện mạo với những thiết kế mới nhất nằm trong bộ sưu tập độc
          quyền mùa này. Trải nghiệm sự kết hợp hoàn hảo giữa chất liệu cao cấp,
          form dáng phóng khoáng và những gam màu xu hướng, giúp bạn tự tin
          khẳng định phong cách riêng bản sắc cá nhân độc nhất tại
          CentralFashion.
        </p>
      </div>

      {/* Render product */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {latestProducts.map((item, index) => {
          return (
            <ProductItem
              key={index}
              id={item._id}
              image={item.image}
              name={item.name}
              price={item.price}
            />
          );
        })}
      </div>
    </div>
  );
};

export default LatestCollection;
