import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Student from "./models/Student.js";
import Item from "./models/Item.js";
import CartItem from "./models/CartItem.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));

const toUser = (doc) => {
  const { password, ...rest } = doc.toObject();
  return rest;
};

const toItem = (doc) => {
  const { _id, sellerId, reviews, __v, createdAt, updatedAt, ...rest } = doc.toObject();
  return {
    ...rest,
    id: String(_id),
    sellerId: String(sellerId),
    reviews: reviews.map((r) => ({ id: String(r._id), user: r.user, comment: r.comment })),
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
    res.status(500).json({ message });
  }
};

const notFound = (res, what) => res.status(404).json({ message: `${what} not found` });
const forbidden = (res, action) => res.status(403).json({ message: `You can only ${action} your own items` });

app.get("/api/Student", route("Error fetching students", async (req, res) => {
  res.json(await Student.find().select("-password"));
}));

app.post("/api/register", route("Error registering student", async (req, res) => {
  const { fullName, email, phone, password } = req.body;
  const student = await Student.create({ fullName, email, phone, password });
  res.status(201).json({ message: "Student registered successfully", user: toUser(student) });
}));

app.post("/api/login", route("Error logging in", async (req, res) => {
  const { email, password } = req.body;
  const student = await Student.findOne({ email: (email || "").toLowerCase().trim(), password });
  if (!student) return res.status(401).json({ message: "Invalid email or password" });
  res.json({ message: "Login successful", user: toUser(student) });
}));

app.put(["/api/User/:id", "/api/Student/:id"], route("Error updating student", async (req, res) => {
  const { fullName, department, phone } = req.body;
  const student = await Student.findByIdAndUpdate(
    req.params.id,
    { fullName, department, phone },
    { new: true, runValidators: true }
  );
  if (!student) return notFound(res, "Student");
  res.json({ message: "Student updated successfully", user: toUser(student) });
}));

app.get("/api/items", route("Error fetching items", async (req, res) => {
  const items = await Item.find().sort({ createdAt: -1 });
  res.json({ items: items.map(toItem) });
}));

app.post("/api/items", route("Error creating item", async (req, res) => {
  const { title, category, price, description, image, sellerId } = req.body;
  const student = await Student.findById(sellerId);
  if (!student) return notFound(res, "Seller");
  const item = await Item.create({ title, category, price, description, image, seller: student.fullName, sellerId: student._id });
  res.status(201).json({ message: "Item created", item: toItem(item) });
}));

app.put("/api/items/:id", route("Error updating item", async (req, res) => {
  const { title, category, price, description, image, sellerId } = req.body;
  const item = await Item.findById(req.params.id);
  if (!item) return notFound(res, "Item");
  if (String(item.sellerId) !== String(sellerId)) return forbidden(res, "edit");
  Object.assign(item, { title, category, price, description, image });
  await item.save();
  res.json({ message: "Item updated", item: toItem(item) });
}));

app.delete("/api/items/:id", route("Error deleting item", async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return notFound(res, "Item");
  if (String(item.sellerId) !== String(req.query.sellerId)) return forbidden(res, "delete");
  await item.deleteOne();
  await CartItem.deleteMany({ itemId: String(item._id) });
  res.json({ message: "Item deleted" });
}));

app.post("/api/items/:id/reviews", route("Error adding review", async (req, res) => {
  const { user, comment } = req.body;
  const item = await Item.findById(req.params.id);
  if (!item) return notFound(res, "Item");
  item.reviews.push({ user, comment });
  await item.save();
  res.status(201).json({ message: "Review added", item: toItem(item) });
}));

app.get("/api/cart/:studentId", route("Error fetching cart", async (req, res) => {
  res.json({ cart: await getCart(req.params.studentId) });
}));

app.post("/api/cart/:studentId", route("Error adding to cart", async (req, res) => {
  const { id, title, category, price, seller } = req.body;
  const student = await Student.findById(req.params.studentId);
  if (!student) return notFound(res, "Student");
  await CartItem.findOneAndUpdate(
    { student: student._id, itemId: String(id) },
    { $setOnInsert: { title, category, price, seller } },
    { upsert: true, runValidators: true }
  );
  res.status(201).json({ message: "Added to cart", cart: await getCart(student._id) });
}));

app.delete("/api/cart/:studentId/:itemId", route("Error removing from cart", async (req, res) => {
  const { studentId, itemId } = req.params;
  await CartItem.deleteOne({ student: studentId, itemId });
  res.json({ message: "Removed from cart", cart: await getCart(studentId) });
}));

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
