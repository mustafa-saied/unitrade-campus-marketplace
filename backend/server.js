import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import Student from "./models/Student.js";
import Item from "./models/Item.js";
import CartItem from "./models/CartItem.js";
import Order from "./models/Order.js";
import { uploadImage, deleteImage } from "./drive.js";
import { signToken, requireAuth, requireRole } from "./middleware/auth.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  console.error("Missing JWT_SECRET in environment (.env). Set it and restart.");
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""));
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "10mb" }));

/* ---------- helpers ---------- */

const toUser = (doc) => {
  const { password, __v, ...rest } = doc.toObject();
  return rest;
};

const toItem = (doc) => {
  const { _id, sellerId, reviews, imageId, __v, createdAt, updatedAt, ...rest } = doc.toObject();
  return {
    ...rest,
    id: String(_id),
    sellerId: String(sellerId),
    reviews: reviews.map((r) => ({ id: String(r._id), user: r.user, comment: r.comment })),
  };
};

// Contact details are only shared between the two parties once the seller accepts.
const toOrder = (doc) => {
  const o = doc.toObject();
  const revealContact = ["accepted", "completed"].includes(o.status);
  const party = (p) => ({
    id: String(p._id),
    fullName: p.fullName,
    ...(revealContact ? { phone: p.phone, email: p.email } : {}),
  });
  return {
    id: String(o._id),
    itemId: String(o.item),
    itemTitle: o.itemTitle,
    price: o.price,
    status: o.status,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    buyer: party(o.buyer),
    seller: party(o.seller),
  };
};

const getCart = async (studentId) => {
  const rows = await CartItem.find({ student: studentId }).sort({ createdAt: 1 });
  return rows.map(({ itemId, title, category, price, seller }) => ({ id: itemId, title, category, price, seller }));
};

const route = (message, fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email already exists" });
    if (error.name === "CastError") return res.status(400).json({ message: "Invalid id" });
    if (error.name === "ValidationError") return res.status(400).json({ message: Object.values(error.errors)[0].message });
    console.error(`${message}:`, error?.response?.data || error);
    const detail = error?.response?.data?.error_description || error?.message;
    res.status(500).json({ message: detail ? `${message}: ${detail}` : message });
  }
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const resolveImage = async (image) => {
  if (typeof image === "string" && image.startsWith("data:")) return uploadImage(image);
  return null;
};

const notFound = (res, what) => res.status(404).json({ message: `${what} not found` });
const forbidden = (res, action) => res.status(403).json({ message: `You can only ${action} your own items` });
const isBcryptHash = (value) => /^\$2[aby]\$/.test(value);

/* ---------- auth ---------- */

app.post("/api/register", route("Error registering student", async (req, res) => {
  const { fullName, email, phone, password } = req.body;
  if (typeof password !== "string" || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }
  // role is never taken from the request body: everyone registers as a student.
  const student = await Student.create({ fullName, email, phone, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: "Student registered successfully", user: toUser(student) });
}));

app.post("/api/login", route("Error logging in", async (req, res) => {
  const { email, password } = req.body;
  const student = await Student.findOne({ email: String(email || "").toLowerCase().trim() });
  let valid = false;
  if (student && typeof password === "string") {
    if (isBcryptHash(student.password)) {
      valid = await bcrypt.compare(password, student.password);
    } else if (student.password === password) {
      // Account created before hashing was added: upgrade it on first successful login.
      valid = true;
      student.password = await bcrypt.hash(password, 10);
      await student.save();
    }
  }
  if (!valid) return res.status(401).json({ message: "Invalid email or password" });
  res.json({ message: "Login successful", token: signToken(student), user: toUser(student) });
}));

app.get("/api/profile", requireAuth, route("Error fetching profile", async (req, res) => {
  const student = await Student.findById(req.user.id);
  if (!student) return notFound(res, "Student");
  res.json({ user: toUser(student) });
}));

app.put("/api/profile", requireAuth, route("Error updating profile", async (req, res) => {
  const { fullName, department, phone } = req.body;
  const student = await Student.findByIdAndUpdate(
    req.user.id,
    { fullName, department, phone },
    { new: true, runValidators: true }
  );
  if (!student) return notFound(res, "Student");
  res.json({ message: "Student updated successfully", user: toUser(student) });
}));

// Admin only: list all students.
app.get("/api/Student", requireAuth, requireRole("admin"), route("Error fetching students", async (req, res) => {
  res.json(await Student.find().select("-password"));
}));

/* ---------- items ---------- */

app.get("/api/items", route("Error fetching items", async (req, res) => {
  const search = String(req.query.search || "").trim();
  const category = String(req.query.category || "");
  const filter = {};
  if (search) filter.$or = [
    { title: { $regex: escapeRegex(search), $options: "i" } },
    { description: { $regex: escapeRegex(search), $options: "i" } },
  ];
  if (category && category !== "All") filter.category = category;
  const items = await Item.find(filter).sort({ createdAt: -1 });
  res.json({ items: items.map(toItem) });
}));

app.post("/api/items", requireAuth, route("Error creating item", async (req, res) => {
  const { title, category, price, description, image } = req.body;
  const student = await Student.findById(req.user.id);
  if (!student) return notFound(res, "Seller");
  const uploaded = await resolveImage(image);
  const item = await Item.create({
    title, category, price, description,
    image: uploaded ? uploaded.url : image,
    imageId: uploaded ? uploaded.id : "",
    seller: student.fullName,
    sellerId: student._id,
  });
  res.status(201).json({ message: "Item created", item: toItem(item) });
}));

app.put("/api/items/:id", requireAuth, route("Error updating item", async (req, res) => {
  const { title, category, price, description, image } = req.body;
  const item = await Item.findById(req.params.id);
  if (!item) return notFound(res, "Item");
  if (String(item.sellerId) !== req.user.id) return forbidden(res, "edit");
  if (item.status !== "available") {
    return res.status(409).json({ message: "This item is part of an order and can no longer be edited" });
  }
  Object.assign(item, { title, category, price, description });
  const uploaded = await resolveImage(image);
  if (uploaded) {
    await deleteImage(item.imageId);
    Object.assign(item, { image: uploaded.url, imageId: uploaded.id });
  }
  await item.save();
  res.json({ message: "Item updated", item: toItem(item) });
}));

app.delete("/api/items/:id", requireAuth, route("Error deleting item", async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return notFound(res, "Item");
  if (String(item.sellerId) !== req.user.id) return forbidden(res, "delete");
  if (item.status !== "available") {
    return res.status(409).json({ message: "This item is part of an order and cannot be deleted" });
  }
  await deleteImage(item.imageId);
  await item.deleteOne();
  await CartItem.deleteMany({ itemId: String(item._id) });
  res.json({ message: "Item deleted" });
}));

// Only a buyer whose order for this item was completed may review it.
app.post("/api/items/:id/reviews", requireAuth, route("Error adding review", async (req, res) => {
  const { comment } = req.body;
  const item = await Item.findById(req.params.id);
  if (!item) return notFound(res, "Item");
  const purchased = await Order.exists({ item: item._id, buyer: req.user.id, status: "completed" });
  if (!purchased) {
    return res.status(403).json({ message: "Only buyers who completed an order for this item can review it" });
  }
  const student = await Student.findById(req.user.id);
  item.reviews.push({ user: student.fullName, comment });
  await item.save();
  res.status(201).json({ message: "Review added", item: toItem(item) });
}));

/* ---------- cart (always the logged-in student's own) ---------- */

app.get("/api/cart", requireAuth, route("Error fetching cart", async (req, res) => {
  res.json({ cart: await getCart(req.user.id) });
}));

app.post("/api/cart", requireAuth, route("Error adding to cart", async (req, res) => {
  const item = await Item.findById(req.body.itemId);
  if (!item) return notFound(res, "Item");
  if (String(item.sellerId) === req.user.id) return res.status(400).json({ message: "You cannot buy your own item" });
  if (item.status !== "available") return res.status(409).json({ message: "This item is no longer available" });
  // Price/title come from the database, never from the client.
  await CartItem.findOneAndUpdate(
    { student: req.user.id, itemId: String(item._id) },
    { $setOnInsert: { title: item.title, category: item.category, price: item.price, seller: item.seller } },
    { upsert: true, runValidators: true }
  );
  res.status(201).json({ message: "Added to cart", cart: await getCart(req.user.id) });
}));

app.delete("/api/cart/:itemId", requireAuth, route("Error removing from cart", async (req, res) => {
  await CartItem.deleteOne({ student: req.user.id, itemId: req.params.itemId });
  res.json({ message: "Removed from cart", cart: await getCart(req.user.id) });
}));

/* ---------- orders (the business workflow) ----------
 * Checkout turns the cart into one order per item:
 *   item: available -> reserved           order: pending
 * Then:
 *   seller accepts   pending  -> accepted
 *   seller rejects   pending  -> rejected   (item released back to available)
 *   buyer cancels    pending/accepted -> cancelled (item released)
 *   seller completes accepted -> completed  (item marked sold)
 */

const transitions = {
  accept: { by: "seller", from: ["pending"], to: "accepted" },
  reject: { by: "seller", from: ["pending"], to: "rejected", itemStatus: "available" },
  cancel: { by: "buyer", from: ["pending", "accepted"], to: "cancelled", itemStatus: "available" },
  complete: { by: "seller", from: ["accepted"], to: "completed", itemStatus: "sold" },
};

const populateOrder = (query) => query.populate("buyer", "fullName phone email").populate("seller", "fullName phone email");

app.post("/api/orders", requireAuth, route("Error placing order", async (req, res) => {
  const rows = await CartItem.find({ student: req.user.id }).sort({ createdAt: 1 });
  if (rows.length === 0) return res.status(400).json({ message: "Your cart is empty" });

  const created = [];
  const skipped = [];
  for (const row of rows) {
    if (!mongoose.isValidObjectId(row.itemId)) { skipped.push(row.title); continue; }
    // Atomic reservation: only one buyer can flip an item from available to reserved.
    const item = await Item.findOneAndUpdate(
      { _id: row.itemId, status: "available", sellerId: { $ne: req.user.id } },
      { status: "reserved" },
      { new: true }
    );
    if (!item) { skipped.push(row.title); continue; }
    try {
      const order = await Order.create({
        buyer: req.user.id,
        seller: item.sellerId,
        item: item._id,
        itemTitle: item.title,
        price: item.price,
      });
      created.push(order._id);
    } catch (error) {
      await Item.findByIdAndUpdate(item._id, { status: "available" });
      throw error;
    }
  }
  await CartItem.deleteMany({ student: req.user.id });

  if (created.length === 0) {
    return res.status(409).json({ message: "None of the items in your cart are available any more" });
  }
  const orders = await populateOrder(Order.find({ _id: { $in: created } }));
  res.status(201).json({ message: "Order placed", orders: orders.map(toOrder), skipped });
}));

app.get("/api/orders", requireAuth, route("Error fetching orders", async (req, res) => {
  const [purchases, sales] = await Promise.all([
    populateOrder(Order.find({ buyer: req.user.id }).sort({ createdAt: -1 })),
    populateOrder(Order.find({ seller: req.user.id }).sort({ createdAt: -1 })),
  ]);
  res.json({ purchases: purchases.map(toOrder), sales: sales.map(toOrder) });
}));

app.patch("/api/orders/:id/status", requireAuth, route("Error updating order", async (req, res) => {
  const rule = transitions[req.body.action];
  if (!rule) return res.status(400).json({ message: "Unknown action" });

  const updated = await Order.findOneAndUpdate(
    { _id: req.params.id, [rule.by]: req.user.id, status: { $in: rule.from } },
    { status: rule.to },
    { new: true }
  );
  if (!updated) {
    const order = await Order.findById(req.params.id);
    if (!order) return notFound(res, "Order");
    if (String(order[rule.by]) !== req.user.id) {
      return res.status(403).json({ message: `Only the ${rule.by} can ${req.body.action} this order` });
    }
    return res.status(409).json({ message: `A ${order.status} order cannot be ${req.body.action}ed` });
  }
  if (rule.itemStatus) await Item.findByIdAndUpdate(updated.item, { status: rule.itemStatus });
  const order = await populateOrder(Order.findById(updated._id));
  res.json({ message: `Order ${rule.to}`, order: toOrder(order) });
}));

/* ---------- start ---------- */

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected Successfully");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((error) => {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  });
