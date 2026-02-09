const jwt = require("jsonwebtoken");
const Admin = require("../../models/admin.model");

const requireAdminAuth = async (req, res, next) => {
  try {
    // Check if Authorization header exists
    if (!req.headers.authorization) {
      return res.status(401).json({ message: "Missing authorization header" });
    }

    // Extract token from "Bearer <token>" format
    const authHeader = req.headers.authorization;
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Invalid authorization format" });
    }

    const token = authHeader.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ message: "Missing token" });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.SECRET);

    // Check if admin exists in database
    const admin = await Admin.findById(decoded.id);

    if (admin) {
      req.userId = admin._id;
      req.adminUsername = admin.username;
      next();
    } else {
      res.status(401).json({ message: "Admin not found" });
    }
  } catch (error) {
    // Send specific error messages for debugging
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    } else if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }
    res.status(401).json({ message: "Unauthorized" });
  }
};

module.exports = requireAdminAuth;
