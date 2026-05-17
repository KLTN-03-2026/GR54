import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ["user", "bot"],
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    intent: {
      type: String,
      default: "unknown",
    },
    products: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "product" },
        name: String,
        price: Number,
        image: Array,
        category: String,
        subCategory: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

const chatSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
    userId: {
      type: String,
      default: null,
    },
    messages: [chatMessageSchema],
    lastIntent: {
      type: String,
      default: "unknown",
    },
  },
  {
    timestamps: true,
  }
);

const chatModel =
  mongoose.models.chat || mongoose.model("chat", chatSchema);

export default chatModel;