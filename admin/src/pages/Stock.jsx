import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl } from "../App";
import { toast } from "sonner";

const Stock = ({ token }) => {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // số sản phẩm mỗi trang

  const fetchProducts = async () => {
    try {
      const res = await axios.get(backendUrl + "/api/stock/list", {
        headers: { token },
      });
      if (res.data.success) setProducts(res.data.products);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleStock = async (type) => {
    if (!selectedProduct || !selectedSize || qty === "") {
      toast.error("Chọn sản phẩm, size và nhập số lượng!");
      return;
    }

    const quantity = Number(qty);
    if (isNaN(quantity)) {
      toast.error("Số lượng không hợp lệ!");
      return;
    }

    if (quantity === 0) {
      toast.error("Vui lòng nhập số lượng lớn hơn 0!");
      return;
    }

    if (quantity < 0) {
      toast.error("Số lượng phải là số dương!");
      return;
    }

    try {
      const res = await axios.post(
        backendUrl + `/api/stock/${type}`,
        { productId: selectedProduct, size: selectedSize, qty: quantity, note },
        { headers: { token } }
      );

      if (res.data.success) {
        toast.success(res.data.message);
        setQty("");
        setNote("");
        setSelectedSize("");
        setSelectedProduct(null);
        fetchProducts();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const sizeList = ["S", "M", "L", "XL", "XXL"];
  const currentSizes = selectedProduct
    ? products.find((p) => p._id === selectedProduct)?.sizes ||
      sizeList.map((s) => ({ size: s, qty: 0 }))
    : sizeList.map((s) => ({ size: s, qty: 0 }));

  // --- PHÂN TRANG ---
  const totalPages = Math.ceil(products.length / itemsPerPage);
  const paginatedProducts = products.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-bold">Quản lý kho</h2>

      {/* Chọn sản phẩm */}
      <div className="flex gap-2 items-center flex-wrap">
        <select
          value={selectedProduct || ""}
          onChange={(e) => {
            setSelectedProduct(e.target.value);
            setSelectedSize("");
          }}
          className="border px-3 py-2 rounded"
        >
          <option value="">Chọn sản phẩm</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} - Tổng: {p.quantity}
            </option>
          ))}
        </select>

        {/* Chọn size */}
        <div className="flex gap-2 flex-wrap my-2">
          {sizeList.map((s) => {
            const sizeObj = currentSizes.find((cs) => cs.size === s) || {
              size: s,
              qty: 0,
            };
            return (
              <button
                key={s}
                onClick={() => setSelectedSize(s)}
                className={`px-3 py-1 rounded border cursor-pointer ${
                  selectedSize === s
                    ? "bg-orange-200 border-orange-500"
                    : "bg-gray-100 border-gray-300"
                }`}
              >
                {s} - {sizeObj.qty}
              </button>
            );
          })}
        </div>

        <input
          type="number"
          placeholder="Số lượng"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="border px-3 py-2 rounded w-32"
        />

        <button
          onClick={() => handleStock("import")}
          className="bg-green-500 text-white px-4 py-2 rounded"
        >
          Nhập kho
        </button>
        <button
          onClick={() => handleStock("export")}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Xuất kho
        </button>
      </div>

      {/* Bảng hiển thị kho */}
      <table className="min-w-full border mt-4">
        <thead className="bg-gray-100">
          <tr>
            <th className="border px-2 py-1">Tên sản phẩm</th>
            <th className="border px-2 py-1">Size</th>
            <th className="border px-2 py-1">Số lượng</th>
          </tr>
        </thead>
        <tbody>
          {paginatedProducts.map((p) =>
            sizeList.map((s) => {
              const sizeObj = p.sizes.find((cs) => cs.size === s);
              return (
                <tr key={p._id + s} className="text-center">
                  <td className="border px-2 py-1">{p.name}</td>
                  <td className="border px-2 py-1">{s}</td>
                  <td className="border px-2 py-1">
                    {sizeObj ? sizeObj.qty : 0}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-center gap-2 mt-4">
        {currentPage > 1 && (
          <button
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &lt;
          </button>
        )}

        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i + 1}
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
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-3 py-1 border rounded hover:bg-gray-200"
          >
            &gt;
          </button>
        )}
      </div>
    </div>
  );
};

export default Stock;
