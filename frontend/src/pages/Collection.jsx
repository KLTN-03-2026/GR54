import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import { assets } from "../assets/assets";
import Title from "../components/Title";
import ProductItem from "../components/ProductItem";

const Collection = () => {
  const { products, search, showSearch, currentPage, setCurrentPage } =
    useContext(ShopContext);

  const [showFilter, setShowFilter] = useState(false);
  const [filterProducts, setFilterProducts] = useState([]);

  const [category, setCategory] = useState([]);
  const [subCategory, setSubCategory] = useState([]);
  const [sortType, setSortType] = useState("all");

  // Price filter state
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");

  // Pagination
  const itemsPerPage = 8;

  // Toggle Category
  const toggleCategory = (e) => {
    if (category.includes(e.target.value)) {
      setCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setCategory((prev) => [...prev, e.target.value]);
    }
  };

  // Toggle subcategory
  const toggleSubCategory = (e) => {
    if (subCategory.includes(e.target.value)) {
      setSubCategory((prev) => prev.filter((item) => item !== e.target.value));
    } else {
      setSubCategory((prev) => [...prev, e.target.value]);
    }
  };

  // Filter products
  const applyFilter = () => {
    let productCopy = [...products];

    if (showSearch && search.trim()) {
      productCopy = productCopy.filter((item) =>
        item.name.toLowerCase().includes(search.toLowerCase().trim()),
      );
    }

    if (category.length > 0) {
      productCopy = productCopy.filter((item) =>
        category.includes(item.category),
      );
    }

    if (subCategory.length > 0) {
      productCopy = productCopy.filter((item) =>
        subCategory.includes(item.subCategory),
      );
    }

    // 🌟 SỬA TẠI ĐÂY: Tách riêng Min và Max để khách nhập 1 trong 2 ô vẫn lọc được bình thường
    if (priceMin !== "") {
      productCopy = productCopy.filter(
        (item) => item.price >= Number(priceMin),
      );
    }

    if (priceMax !== "") {
      productCopy = productCopy.filter(
        (item) => item.price <= Number(priceMax),
      );
    }

    return productCopy;
  };

  // Sort
  const applySort = (productsToSort) => {
    if (sortType === "all") return productsToSort;

    let sorted = [...productsToSort];

    switch (sortType) {
      case "low-high":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "high-low":
        sorted.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        sorted.sort((a, b) => (b.date || 0) - (a.date || 0));
        break;
      case "oldest":
        sorted.sort((a, b) => (a.date || 0) - (b.date || 0));
        break;
      default:
        break;
    }

    return sorted;
  };

  // 🌟 SỬA TẠI ĐÂY: Tự động đưa trang về 1 khi bất kỳ điều kiện bộ lọc nào thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [search, showSearch, category, subCategory, priceMin, priceMax, sortType]);

  useEffect(() => {
    const filtered = applyFilter();
    const sorted = applySort(filtered);
    setFilterProducts(sorted);
  }, [
    products,
    search,
    showSearch,
    category,
    subCategory,
    priceMin,
    priceMax,
    sortType,
  ]);

  const totalPages = Math.ceil(filterProducts.length / itemsPerPage);
  const paginatedProducts = filterProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="flex flex-col sm:flex-row gap-1 sm:gap-10 pt-10 border-t">
      {/* LEFT FILTER */}
      <div className="min-w-60">
        <p
          className="my-2 text-xl flex items-center cursor-pointer gap-2"
          onClick={() => setShowFilter(!showFilter)}
        >
          Bộ lọc tìm kiếm
          <img
            src={assets.dropdown_icon}
            className={`h-3 sm:hidden ${showFilter ? "rotate-90" : ""}`}
            alt=""
          />
        </p>

        {/* CATEGORY */}
        <div
          className={`border border-gray-300 pl-5 py-3 mt-6 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">Dành cho</p>
          <div className="flex flex-col gap-2 text-sm text-gray-700">
            {["Men", "Women", "Kids"].map((c) => (
              <label key={c} className="flex gap-2 cursor-pointer items-center">
                <input
                  type="checkbox"
                  value={c}
                  checked={category.includes(c)}
                  onChange={toggleCategory}
                  className="cursor-pointer"
                />
                {c === "Men" ? "Nam" : c === "Women" ? "Nữ" : "Trẻ em"}
              </label>
            ))}
          </div>
        </div>

        {/* SUBCATEGORY */}
        <div
          className={`border border-gray-300 pl-5 py-3 my-5 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">Sản phẩm</p>
          <div className="flex flex-col gap-2 text-sm text-gray-700">
            {["Topwear", "Bottomwear", "Winterwear"].map((sc) => (
              <label
                key={sc}
                className="flex gap-2 cursor-pointer items-center"
              >
                <input
                  type="checkbox"
                  value={sc}
                  checked={subCategory.includes(sc)}
                  onChange={toggleSubCategory}
                  className="cursor-pointer"
                />
                {sc === "Topwear"
                  ? "Áo"
                  : sc === "Bottomwear"
                    ? "Quần"
                    : "Áo khoác"}
              </label>
            ))}
          </div>
        </div>

        {/* PRICE FILTER */}
        <div
          className={`border border-gray-300 pl-5 py-3 mb-5 ${
            showFilter ? "" : "hidden"
          } sm:block`}
        >
          <p className="mb-3 text-sm font-medium">Khoảng giá (VND)</p>

          <div className="flex gap-3 mb-4 mr-4">
            <input
              type="number"
              placeholder="Giá từ"
              className="border px-2 py-1 rounded w-full text-sm outline-none focus:border-orange-500"
              value={priceMin}
              onChange={(e) => {
                let v = e.target.value;
                if (v < 0) v = 0;
                setPriceMin(v);
              }}
            />

            <input
              type="number"
              placeholder="Đến"
              className="border px-2 py-1 rounded w-full text-sm outline-none focus:border-orange-500"
              value={priceMax}
              onChange={(e) => {
                let v = e.target.value;
                if (v < 0) v = 0;
                setPriceMax(v);
              }}
            />
          </div>
        </div>
      </div>

      {/* RIGHT PRODUCT AREA */}
      <div className="flex-1">
        <div className="flex justify-between items-center mb-4 flex-wrap">
          <Title text1="Tất cả" text2="sản phẩm" />

          <div className="flex items-center gap-2 text-sm sm:text-base">
            Xếp theo:
            <select
              className="border-2 border-gray-300 px-2 py-1 rounded cursor-pointer outline-none"
              value={sortType}
              onChange={(e) => setSortType(e.target.value)}
            >
              <option value="all">Tất cả</option>
              <option value="newest">Mới nhất</option>
              <option value="oldest">Cũ nhất</option>
              <option value="low-high">Giá tăng dần</option>
              <option value="high-low">Giá giảm dần</option>
            </select>
          </div>
        </div>

        {/* PRODUCT LIST */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 gap-y-6">
          {paginatedProducts.length > 0 ? (
            paginatedProducts.map((item) => (
              <ProductItem
                key={item._id}
                id={item._id}
                name={item.name}
                price={item.price}
                image={item.image}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-10 text-gray-400">
              Không tìm thấy sản phẩm nào phù hợp với bộ lọc.
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex gap-2 justify-center mt-10">
            {currentPage > 1 && (
              <button
                onClick={() => {
                  setCurrentPage((p) => p - 1);
                  window.scrollTo(0, 0);
                }}
                className="px-3 py-1 border rounded hover:bg-gray-200 transition-colors cursor-pointer"
              >
                &lt;
              </button>
            )}

            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrentPage(i + 1);
                  window.scrollTo(0, 0); // Cuộn lên đầu trang khi chuyển trang
                }}
                className={`px-3 py-1 border rounded transition-all cursor-pointer ${
                  currentPage === i + 1
                    ? "bg-black text-white font-medium"
                    : "hover:bg-gray-200"
                }`}
              >
                {i + 1}
              </button>
            ))}

            {currentPage < totalPages && (
              <button
                onClick={() => {
                  setCurrentPage((p) => p + 1);
                  window.scrollTo(0, 0);
                }}
                className="px-3 py-1 border rounded hover:bg-gray-200 transition-colors cursor-pointer"
              >
                &gt;
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Collection;
