// backend/controllers/stockController.js
import productModel from "../models/productModel.js";

// Nhập kho
const importStock = async (req, res) => {
  try {
    const { productId, size, qty, note } = req.body;

    if (!productId || !size || !qty)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin nhập kho" });

    const quantity = Number(qty);
    if (quantity <= 0)
      return res
        .status(400)
        .json({ success: false, message: "Số lượng phải > 0" });

    const product = await productModel.findById(productId);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Sản phẩm không tồn tại" });

    // Cập nhật size
    let sizes = [...product.sizes];
    let found = sizes.find((s) => s.size === size);

    if (!found) {
      found = { size, qty: 0 };
      sizes.push(found);
    }

    found.qty += quantity;

    product.sizes = sizes;
    product.markModified("sizes");

    // Cập nhật tổng số lượng
    product.quantity = sizes.reduce((acc, s) => acc + s.qty, 0);

    // Lưu lịch sử
    product.stockHistory.push({
      type: "import",
      size,
      qty: quantity,
      note: note || "",
      date: Date.now(),
    });

    await product.save();

    res.json({ success: true, message: "Nhập kho thành công", product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Xuất kho
const exportStock = async (req, res) => {
  try {
    const { productId, size, qty, note } = req.body;

    if (!productId || !size || !qty)
      return res
        .status(400)
        .json({ success: false, message: "Thiếu thông tin xuất kho" });

    const quantity = Number(qty);
    if (quantity <= 0)
      return res
        .status(400)
        .json({ success: false, message: "Số lượng phải > 0" });

    const product = await productModel.findById(productId);
    if (!product)
      return res
        .status(404)
        .json({ success: false, message: "Sản phẩm không tồn tại" });

    let sizes = [...product.sizes];
    let found = sizes.find((s) => s.size === size);

    if (!found)
      return res
        .status(400)
        .json({ success: false, message: `Size ${size} không tồn tại` });

    if (found.qty < quantity)
      return res.status(400).json({
        success: false,
        message: `Kho size ${size} chỉ còn ${found.qty}`,
      });

    found.qty -= quantity;

    product.sizes = sizes;
    product.markModified("sizes");
    product.quantity = sizes.reduce((acc, s) => acc + s.qty, 0);

    product.stockHistory.push({
      type: "export",
      size,
      qty: quantity,
      note: note || "",
      date: Date.now(),
    });

    await product.save();

    res.json({ success: true, message: "Xuất kho thành công", product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Lấy danh sách kho
const listInventory = async (req, res) => {
  try {
    const products = await productModel.find({}, "name sizes quantity");

    // Đảm bảo đủ 5 size mặc định
    const defaultSizes = ["S", "M", "L", "XL", "XXL"];
    products.forEach((p) => {
      const sizesMap = new Map(p.sizes.map((s) => [s.size, s.qty]));
      p.sizes = defaultSizes.map((s) => ({
        size: s,
        qty: sizesMap.get(s) || 0,
      }));
    });

    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export { importStock, exportStock, listInventory };
