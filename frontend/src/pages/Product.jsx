import React, { useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import RelatedProducts from "../components/RelatedProducts";
import { toast } from "sonner"; // 1. Import toast từ sonner ở đây

const Product = () => {
  const { productId } = useParams();
  const { products, currency, addToCart } = useContext(ShopContext);
  const [productData, setProductData] = useState(false);
  const [image, setImage] = useState("");
  const [size, setSize] = useState("");

  useEffect(() => {
    const prod = products.find((item) => item._id === productId);
    if (prod) {
      setProductData(prod);
      setImage(prod.image[0]);
      setSize("");

      window.scrollTo(0, 0);
    }
  }, [productId, products]);

  if (!productData) return <div className="opacity-0"></div>;

  const isOutOfStock = productData.quantity === 0;

  // 2. Viết hàm xử lý khi click "Thêm vào giỏ hàng"
  const handleAddToCart = () => {
    if (!size) {
      toast.error("Vui lòng chọn size trước khi thêm vào giỏ hàng!");
      return;
    }

    // Gọi hàm từ Context để thêm sản phẩm
    addToCart(productData._id, size);

    // Bắn thông báo Sonner cực mượt
    toast.success("Thêm vào giỏ hàng thành công!", {
      description: `${productData.name} - Size: ${size}`,
    });
  };

  return (
    <div className="border-t-2 pt-10 transition-opacity ease-in duration-500 opacity-100">
      {/* Product data */}
      <div className="flex gap-12 sm:gap-12 flex-col sm:flex-row">
        {/* Product images */}
        <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex sm:flex-col overflow-x-auto sm:overflow-y-scroll justify-between sm:justify-normal sm:w-[18.7%] w-full">
            {productData.image.map((item, index) => (
              <img
                src={item}
                key={index}
                className="w-[24%] sm:w-full sm:mb-3 shrink-0 cursor-pointer"
                onClick={() => setImage(item)}
                alt=""
              />
            ))}
          </div>

          <div className="w-full sm:w-[80%]">
            <img src={image} className="w-full h-auto" alt="" />
          </div>
        </div>
        {/* End Product images */}

        {/* Product info */}
        <div className="flex-1">
          <h1 className="font-medium text-2xl mt-2">{productData.name}</h1>
          <div className="flex items-center gap-1 mt-2">
            <img src={assets.star_icon} className="w-3 5" alt="" />
            <img src={assets.star_icon} className="w-3 5" alt="" />
            <img src={assets.star_icon} className="w-3 5" alt="" />
            <img src={assets.star_icon} className="w-3 5" alt="" />
            <img src={assets.star_dull_icon} className="w-3 5" alt="" />
            <p className="pl-2">(122)</p>
          </div>
          <p className="mt-5 text-3xl font-medium">
            {productData.price.toLocaleString("vi-VN")}
            {currency}
          </p>
          <p className="mt-2 text-red-500 font-bold">
            {productData.quantity === 0
              ? "Hết hàng"
              : productData.quantity < 5
                ? `Còn ${productData.quantity} sản phẩm`
                : ""}
          </p>

          <p className="mt-5 text-gray-500 md:w-4/5">
            {productData.description}
          </p>

          {/* Select size */}
          <div className="flex flex-col gap-4 my-8">
            <p>Chọn size</p>
            <div className="flex gap-2">
              {productData.sizes.map((item) => (
                <button
                  disabled={item.qty === 0}
                  className={`border py-2 px-4 bg-gray-100 cursor-pointer ${
                    item.size === size ? "border-orange-500" : "border-gray-200"
                  } ${item.qty === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
                  key={item.size}
                  onClick={() => setSize(item.size)}
                >
                  {item.size}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Thay đổi onClick từ inline thành hàm handleAddToCart */}
          <button
            className={`bg-black text-white px-8 py-3 text-sm cursor-pointer active:bg-gray-700 hover:bg-gray-900 ${
              isOutOfStock || !size ? "opacity-50 cursor-not-allowed" : ""
            }`}
            onClick={handleAddToCart}
            disabled={isOutOfStock || !size}
          >
            Thêm vào giỏ hàng
          </button>

          <hr className="mt-8 sm:w-4/5 border-gray-400" />
        </div>
        {/* End Product info */}
      </div>

      {/* Description & Review */}
      <div className="mt-20">
        <div className="flex">
          <b className="border px-5 py-3 text-sm border-gray-300">Mô tả</b>
          <p className="border px-5 py-3 text-sm border-gray-300">
            Đánh giá (122)
          </p>
        </div>

        <div className="flex flex-col gap-4 border border-gray-300 px-6 py-6 text-base text-gray-500">
          <p>
            Tại CentralFashion, thời trang không chỉ là quần áo - đó là cách bạn
            thể hiện chính mình. Với đội ngũ tư vấn tận tâm và chính sách đổi
            trả linh hoạt, chúng tôi cam kết mang đến cho bạn trải nghiệm mua
            sắm thoải mái, nhanh chóng và đáng tin cậy nhất.
          </p>
          <p>
            Hãy để CentralFashion đồng hành cùng bạn trên hành trình khẳng định
            phong cách!
          </p>
        </div>
      </div>
      {/* End Description & Review */}

      {/* Related products */}
      <RelatedProducts
        category={productData.category}
        subCategory={productData.subCategory}
      />
      {/* End Related products */}
    </div>
  );
};

export default Product;
