import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        message: "Authorization token missing",
      });
    }

    // Expected format: Bearer TOKEN
    const token = /^Bearer\s+(\S+)$/i.exec(authHeader)?.[1];

    if (!token) {
      return res.status(401).json({
        message: "Token missing",
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!mongoose.isObjectIdOrHexString(decoded?.userId)) throw new Error("Invalid subject");

    // Attach logged-in user information to request
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

export default protect;