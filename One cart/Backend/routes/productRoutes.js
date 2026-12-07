import express from "express";
import {
  addProduct,
  listProducts,
  removeProduct,
} from "../controller/productController.js";
import adminAuth from "../middleware/adminAuth.js";
import upload from "../middleware/multer.js";

const productRoutes = express.Router();

const uploadProductImages = upload.fields([
  { name: "image1", maxCount: 1 },
  { name: "image2", maxCount: 1 },
  { name: "image3", maxCount: 1 },
  { name: "image4", maxCount: 1 },
]);

const handleProductUpload = (req, res, next) => {
  uploadProductImages(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

productRoutes.post("/add", adminAuth, handleProductUpload, addProduct);
productRoutes.get("/list", listProducts);
productRoutes.delete("/:id", adminAuth, removeProduct);

export default productRoutes;
