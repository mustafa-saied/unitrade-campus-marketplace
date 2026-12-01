import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    itemId: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    seller: { type: String, trim: true },
  },
  { timestamps: true }
);

cartItemSchema.index({ student: 1, itemId: 1 }, { unique: true });

export default mongoose.model("CartItem", cartItemSchema);
