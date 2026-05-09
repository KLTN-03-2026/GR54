import React, { useEffect, useState } from "react";
import { backendUrl, currency } from "../App";
import axios from "axios";
import { toast } from "sonner";
import { assets } from "../assets/assets";

const List = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Form state
  const [images, setImages] = useState([null, null, null, null]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Men");
  const [subCategory, setSubCategory] = useState("Topwear");
  const [bestseller, setBestseller] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterSubCategory, setFilterSubCategory] = useState("");
  const [filterBestseller, setFilterBestseller] = useState("");

  // Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get(backendUrl + "/api/product/list");
      if (res.data.success) setProducts(res.data.products);
      else toast.error(res.data.message);
    } catch (error) {
      toast.error("Không thể tải danh sách sản phẩm!");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Add / Edit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Number(price) <= 0) {
      return toast.error("Giá sản phẩm phải lớn hơn 0");
    }

    try {
      const hasImage = images.some((img) => img !== null);

      if (!editingProduct && !hasImage) {
        return toast.error("Vui lòng upload ít nhất 1 ảnh");
      }

      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("category", category);
      formData.append("subCategory", subCategory);
      formData.append("bestseller", bestseller);

      const defaultSizes = ["S", "M", "L", "XL", "XXL"];
      formData.append(
        "sizes",
        JSON.stringify(defaultSizes.map((s) => ({ size: s, qty: 0 }))),
      );

      if (editingProduct) {
        formData.append("existingImages", JSON.stringify(editingProduct.image));
      }

      images.forEach((img, idx) => {
        if (img) formData.append(`image${idx + 1}`, img);
      });

      let url = backendUrl + "/api/product/add";
      let method = "post";

      if (editingProduct) {
        url = backendUrl + "/api/product/update";
        method = "put";
        formData.append("productId", editingProduct._id);
      }

      const res = await axios({
        method: method,
        url: url,
        data: formData,
        headers: { token },
      });

      if (res.data.success) {
        toast.success(res.data.message);
        resetForm();
        fetchProducts();
        setShowForm(false);
      } else toast.error(res.data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setImages([null, null, null, null]);
    setName("");
    setDescription("");
    setPrice("");
    setCategory("Men");
    setSubCategory("Topwear");
    setBestseller(false);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price);
    setCategory(product.category);
    setSubCategory(product.subCategory);
    setBestseller(product.bestseller);
    setImages([null, null, null, null]);
    setShowForm(true);
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa sản phẩm này?")) return;
    try {
      const res = await axios.post(
        backendUrl + "/api/product/remove",
        { id },
        { headers: { token } },
      );
      if (res.data.success) {
        toast.success(res.data.message);
        fetchProducts();
      } else toast.error(res.data.message);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearchTerm = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "" || product.category === filterCategory;
    const matchesSubCategory =
      filterSubCategory === "" || product.subCategory === filterSubCategory;

    // Logic cho 'Bán chạy'
    const matchesBestseller =
      filterBestseller === "" || // Không lọc theo bestseller khi filterBestseller rỗng
      (filterBestseller === "true" && product.bestseller) || // Lọc sản phẩm bán chạy
      (filterBestseller === "false" && !product.bestseller); // Lọc sản phẩm không bán chạy

    return (
      matchesSearchTerm &&
      matchesCategory &&
      matchesSubCategory &&
      matchesBestseller
    );
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-2">
        <h2 className="text-xl font-bold">Quản lý sản phẩm</h2>
        <button
          onClick={() => {
            setShowForm(!showForm);
            resetForm();
          }}
          className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition"
        >
          {showForm ? "Đóng form" : "Thêm sản phẩm"}
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex gap-4 items-center">
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border px-3 py-2 rounded w-full max-w-lg"
        />
      </div>

      {/* Filter Comboboxes */}
      <div className="flex gap-4 items-center">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="border px-3 py-2 rounded"
        >
          <option value="">Tất cả danh mục</option>
          <option value="Men">Nam</option>
          <option value="Women">Nữ</option>
          <option value="Kids">Trẻ em</option>
        </select>

        <select
          value={filterSubCategory}
          onChange={(e) => setFilterSubCategory(e.target.value)}
          className="border px-3 py-2 rounded"
        >
          <option value="">Tất cả phụ danh mục</option>
          <option value="Topwear">Áo</option>
          <option value="Bottomwear">Quần</option>
          <option value="Winterwear">Áo khoác</option>
        </select>

        <select
          value={filterBestseller}
          onChange={(e) => setFilterBestseller(e.target.value)}
          className="border px-3 py-2 rounded"
        >
          <option value="">Tất cả sản phẩm</option>
          <option value="true">Bán chạy</option>
          <option value="false">Không bán chạy</option>
        </select>
      </div>

      {/* Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 rounded shadow-md flex flex-col gap-4"
        >
          <div className="flex gap-4 flex-wrap">
            {[0, 1, 2, 3].map((idx) => {
              const preview = images[idx]
                ? URL.createObjectURL(images[idx])
                : editingProduct?.image?.[idx] || assets.upload_area;

              return (
                <div key={idx} className="relative flex flex-col items-center">
                  <img
                    src={preview}
                    alt=""
                    className="w-24 h-24 object-cover rounded border cursor-pointer hover:opacity-80 transition"
                    onClick={() => document.getElementById(`img${idx}`).click()}
                  />
                  {(images[idx] || editingProduct?.image?.[idx]) && (
                    <span
                      onClick={() => {
                        const newImgs = [...images];
                        newImgs[idx] = null;
                        setImages(newImgs);
                        if (editingProduct) {
                          const updated = [...editingProduct.image];
                          updated[idx] = null;
                          setEditingProduct({
                            ...editingProduct,
                            image: updated,
                          });
                        }
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 flex items-center justify-center rounded-full cursor-pointer"
                    >
                      ✕
                    </span>
                  )}
                  <input
                    id={`img${idx}`}
                    type="file"
                    hidden
                    onChange={(e) => {
                      const newImgs = [...images];
                      newImgs[idx] = e.target.files[0];
                      setImages(newImgs);
                    }}
                  />
                </div>
              );
            })}
          </div>

          <input
            type="text"
            placeholder="Tên sản phẩm"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border px-3 py-2 rounded w-full max-w-lg"
          />
          <textarea
            placeholder="Mô tả sản phẩm"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className="border px-3 py-2 rounded w-full max-w-lg"
          />
          <div className="flex flex-wrap gap-4 items-center">
            <input
              type="number"
              placeholder="Giá"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              className="border px-3 py-2 rounded w-32"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="border px-3 py-2 rounded"
            >
              <option value="Men">Nam</option>
              <option value="Women">Nữ</option>
              <option value="Kids">Trẻ em</option>
            </select>
            <select
              value={subCategory}
              onChange={(e) => setSubCategory(e.target.value)}
              className="border px-3 py-2 rounded"
            >
              <option value="Topwear">Áo</option>
              <option value="Bottomwear">Quần</option>
              <option value="Winterwear">Áo khoác</option>
            </select>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={bestseller}
                onChange={() => setBestseller(!bestseller)}
              />
              Bán chạy
            </label>
          </div>

          <button
            type="submit"
            className="bg-black text-white px-4 py-2 rounded hover:bg-gray-800 transition"
          >
            {editingProduct ? "Cập nhật" : "Thêm sản phẩm"}
          </button>
        </form>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr_1fr] items-center py-2 px-2 bg-gray-100 font-semibold text-sm border-b">
            <span>Hình ảnh</span>
            <span>Tên</span>
            <span>Danh mục</span>
            <span>Giá</span>
            <span>Bán chạy</span>
            <span>Số lượng</span>
            <span className="text-center">Hành động</span>
          </div>

          {paginatedProducts.map((item) => (
            <div
              key={item._id}
              className="grid grid-cols-[1fr_3fr_1fr_1fr_1fr_1fr_1fr] items-center py-2 px-2 border-b hover:bg-gray-50 transition text-sm"
            >
              <img
                src={item.image[0]}
                alt=""
                className="w-16 h-16 object-cover rounded"
              />
              <span>{item.name}</span>
              <span>{item.category}</span>
              <span>
                {item.price.toLocaleString("vi-VN")} {currency}
              </span>
              <span>{item.bestseller ? "✔️" : ""}</span>
              <span>{item.quantity}</span>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => handleEdit(item)}
                  className="text-blue-500 hover:underline"
                >
                  Sửa
                </button>
                <button
                  onClick={() => handleRemove(item._id)}
                  className="text-red-500 hover:underline"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      <div className="flex gap-2 justify-center mt-4">
        {currentPage > 1 && (
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &lt;
          </button>
        )}

        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            onClick={() => setCurrentPage(i + 1)}
            className={`px-3 py-1 border rounded ${
              currentPage === i + 1 ? "bg-gray-300" : "hover:bg-gray-200"
            }`}
          >
            {i + 1}
          </button>
        ))}

        {currentPage < totalPages && (
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &gt;
          </button>
        )}
      </div>
    </div>
  );
};

export default List;
