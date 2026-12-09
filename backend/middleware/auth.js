import jwt from "jsonwebtoken";

export const signToken = (student) =>
  jwt.sign({ id: String(student._id), role: student.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// Verifies the "Authorization: Bearer <token>" header and sets req.user = { id, role }.
export const requireAuth = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Authentication required" });
  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, role };
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token, please log in again" });
  }
};

export const requireRole = (role) => (req, res, next) =>
  req.user?.role === role ? next() : res.status(403).json({ message: "You do not have permission to do this" });
