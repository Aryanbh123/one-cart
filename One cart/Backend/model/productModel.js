import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    originalPrice: {
      type: Number,
      min: [0, "Original price cannot be negative"],
      default: null,
    },
    image1: {
      type: String,
      required: [true, "Primary product image (image1) is required"],
    },
    image2: {
      type: String,
      default: "",
    },
    image3: {
      type: String,
      default: "",
    },
    image4: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: {
        values: ["Men", "Women", "Kids"],
        message: "Category must be Men, Women, or Kids",
      },
    },
    subCategory: {
      type: String,
      required: [true, "Sub-category is required"],
      trim: true,
    },
    sizes: {
      type: [String],
      required: [true, "Available sizes are required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one size is required",
      },
    },
    bestseller: {
      type: Boolean,
      default: false,
    },
    badge: {
      type: String,
      trim: true,
      default: "",
    },
    date: {
      type: Number,
      default: () => Date.now(),
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1, subCategory: 1, bestseller: 1 });

const Product =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export default Product;
