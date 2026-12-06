import jwt from "jsonwebtoken";

const adminAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.adminToken || req.cookies?.token;

    if (!token) {
      return res
        .status(401)
        .json({ message: "Not authorized, admin login required" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (
      !decoded ||
      decoded.role !== "admin" ||
      decoded.email !== process.env.ADMIN_EMAIL
    ) {
      return res
        .status(403)
        .json({ message: "Forbidden: admin access required" });
    }

    req.adminEmail = decoded.email;
    next();
  } catch (error) {
    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return res
        .status(401)
        .json({ message: "Invalid or expired admin token" });
    }
    console.log("adminAuth error", error.message);
    return res.status(500).json({ message: `adminAuth error ${error}` });
  }
};

export default adminAuth;
