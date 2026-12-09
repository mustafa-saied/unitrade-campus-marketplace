import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: { type: String, required: true, trim: true },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const itemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: ["Textbooks", "Electronics", "Supplies"], default: "Textbooks" },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    imageId: { type: String, default: "" },
    status: { type: String, enum: ["available", "reserved", "sold"], default: "available", index: true },
    seller: { type: String, required: true, trim: true },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Item", itemSchema);
