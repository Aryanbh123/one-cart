import jwt from "jsonwebtoken";

const isAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({ message: "user does not have token" });
        }

        const verifyToken = jwt.verify(token, process.env.JWT_SECRET);
        if (!verifyToken || !verifyToken.userId) {
            return res.status(401).json({ message: "invalid token" });
        }

        req.userId = verifyToken.userId;
        next();
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "invalid or expired token" });
        }
        console.log("isAuth error", error.message);
        return res.status(500).json({ message: `isAuth error ${error}` });
    }
};

export default isAuth;
