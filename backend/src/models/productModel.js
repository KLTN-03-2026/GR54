import mongoose from "mongoose";

const defaultSizes = ["S", "M", "L", "XL", "XXL"];

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: Array, required: true },
  category: { type: String, required: true },
  subCategory: { type: String, required: true },
  bestseller: { type: Boolean, default: false },
  date: { type: Number, required: true },

  // Kho theo size
  sizes: {
    type: [
      {
        size: { type: String, required: true },
        qty: { type: Number, default: 0 },
      },
    ],
    default: defaultSizes.map((s) => ({ size: s, qty: 0 })),
  },
  quantity: { type: Number, default: 0 }, // tổng số lượng
  stockHistory: [
    {
      type: { type: String, enum: ["import", "export"], required: true },
      size: { type: String },
      qty: { type: Number, required: true },
      date: { type: Number, default: Date.now },
      note: { type: String },
    },
  ],
});

const productModel =
  mongoose.models.product || mongoose.model("product", productSchema);

export default productModel;
