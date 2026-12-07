import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "Order Placed",
  "Packing",
  "Shipped",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, "User ID is required"],
    },
    items: {
      type: Array,
      required: [true, "Order items are required"],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "Order must contain at least one item",
      },
    },
    amount: {
      type: Number,
      required: [true, "Order amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    address: {
      type: Object,
      required: [true, "Shipping address is required"],
    },
    status: {
      type: String,
      required: true,
      enum: {
        values: ORDER_STATUSES,
        message: "Invalid order status",
      },
      default: "Order Placed",
    },
    paymentMethod: {
      type: String,
      required: true,
      default: "COD",
    },
    payment: {
      type: Boolean,
      required: true,
      default: false,
    },
    date: {
      type: Number,
      default: () => Date.now(),
    },
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);

export default Order;
