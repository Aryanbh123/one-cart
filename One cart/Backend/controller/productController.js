import fs from "fs";
import mongoose from "mongoose";
import uploadOnCloudinary from "../config/cloudinary.js";
import Product from "../model/productModel.js";

const IMAGE_FIELDS = ["image1", "image2", "image3", "image4"];

const cleanupTempFiles = (files = {}) => {
  for (const field of IMAGE_FIELDS) {
    const filePath = files?.[field]?.[0]?.path;
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};

const parseSizes = (rawSizes) => {
  if (Array.isArray(rawSizes)) {
    return rawSizes.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof rawSizes !== "string") {
    return [];
  }
  const trimmed = rawSizes.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((s) => String(s).trim()).filter(Boolean);
      }
    } catch {
      return [];
    }
  }

  return trimmed
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

/**
 * Creates a new product with up to 4 uploaded images (admin only).
 */
export const addProduct = async (req, res) => {
  const rawFiles = req.files || {};
  const files = req.file ? { ...rawFiles, image1: [req.file] } : rawFiles;

  try {
    const {
      name,
      description,
      price,
      originalPrice,
      category,
      subCategory,
      sizes,
      bestseller,
      badge,
    } = req.body || {};

    const primaryImage = files.image1?.[0] || req.file;
    if (!primaryImage) {
      cleanupTempFiles(files);
      return res
        .status(400)
        .json({ message: "Primary product image (image1) is required" });
    }

    const parsedPrice = Number(price);
    if (
      !name?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !subCategory?.trim() ||
      price === undefined ||
      price === "" ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      cleanupTempFiles(files);
      return res.status(400).json({
        message:
          "Valid name, description, non-negative price, category, and subCategory are required",
      });
    }

    const parsedSizes = parseSizes(sizes);
    if (parsedSizes.length === 0) {
      cleanupTempFiles(files);
      return res
        .status(400)
        .json({ message: "At least one product size is required" });
    }

    let parsedOriginalPrice = null;
    if (originalPrice !== undefined && originalPrice !== "" && originalPrice !== null) {
      const num = Number(originalPrice);
      if (!Number.isFinite(num) || num < 0) {
        cleanupTempFiles(files);
        return res
          .status(400)
          .json({ message: "originalPrice must be a valid non-negative number" });
      }
      parsedOriginalPrice = num;
    }

    const fileSlots = [
      primaryImage,
      files.image2?.[0] || null,
      files.image3?.[0] || null,
      files.image4?.[0] || null,
    ];

    const uploadedUrls = await Promise.all(
      fileSlots.map((file) => (file ? uploadOnCloudinary(file.path) : null))
    );

    if (!uploadedUrls[0]) {
      return res.status(502).json({
        message: "Failed to upload primary product image to Cloudinary",
      });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: parsedPrice,
      originalPrice: parsedOriginalPrice,
      image1: uploadedUrls[0],
      image2: uploadedUrls[1] || "",
      image3: uploadedUrls[2] || "",
      image4: uploadedUrls[3] || "",
      category: category.trim(),
      subCategory: subCategory.trim(),
      sizes: parsedSizes,
      bestseller: bestseller === true || bestseller === "true",
      badge: badge?.trim() || "",
      date: Date.now(),
    });

    return res.status(201).json({
      message: "Product added successfully",
      product,
    });
  } catch (error) {
    cleanupTempFiles(files);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    console.log("addProduct error", error.message);
    return res.status(500).json({ message: `addProduct error ${error.message}` });
  }
};

/**
 * Lists products with optional category, bestseller, or search query filters.
 */
export const listProducts = async (req, res) => {
  try {
    const { category, bestseller, search } = req.query || {};
    const filter = {};

    if (category && category !== "All") {
      filter.category = category;
    }
    if (bestseller === "true") {
      filter.bestseller = true;
    }
    if (search?.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { category: { $regex: escaped, $options: "i" } },
        { subCategory: { $regex: escaped, $options: "i" } },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ count: products.length, products });
  } catch (error) {
    console.log("listProducts error", error.message);
    return res
      .status(500)
      .json({ message: `listProducts error ${error.message}` });
  }
};

/**
 * Deletes a product by ID (admin only).
 */
export const removeProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res
      .status(200)
      .json({ message: "Product removed successfully", product });
  } catch (error) {
    console.log("removeProduct error", error.message);
    return res
      .status(500)
      .json({ message: `removeProduct error ${error.message}` });
  }
};
