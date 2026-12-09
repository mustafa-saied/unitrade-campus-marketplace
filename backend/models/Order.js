import mongoose from "mongoose";

export const ORDER_STATUSES = ["pending", "accepted", "completed", "rejected", "cancelled"];

const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, index: true },
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
    // Snapshot of the item at purchase time, so history survives later edits.
    itemTitle: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);
