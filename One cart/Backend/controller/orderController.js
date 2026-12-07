import mongoose from "mongoose";
import Order, { ORDER_STATUSES } from "../model/orderModel.js";
import User from "../model/userModel.js";

/**
 * Places a new storefront order and clears the user's cart.
 */
export const placeOrder = async (req, res) => {
  try {
    const userId = req.userId;
    const { items, amount, address, paymentMethod } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "Order must include at least one item" });
    }

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
      return res
        .status(400)
        .json({ message: "Valid non-negative order amount is required" });
    }

    if (!address || typeof address !== "object") {
      return res
        .status(400)
        .json({ message: "Shipping address is required" });
    }

    const order = await Order.create({
      userId: String(userId),
      items,
      amount: parsedAmount,
      address,
      paymentMethod: paymentMethod || "COD",
      payment: false,
      status: "Order Placed",
      date: Date.now(),
    });

    await User.findByIdAndUpdate(userId, { cartData: {} });

    return res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    console.log("placeOrder error", error.message);
    return res
      .status(500)
      .json({ message: `placeOrder error ${error.message}` });
  }
};

/**
 * Lists orders belonging to the signed-in storefront user.
 */
export const userOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: String(req.userId) }).sort({
      createdAt: -1,
    });
    return res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    console.log("userOrders error", error.message);
    return res
      .status(500)
      .json({ message: `userOrders error ${error.message}` });
  }
};

/**
 * Lists all store orders for the admin dashboard (supports ?status= & ?search=).
 */
export const allOrders = async (req, res) => {
  try {
    const { status, search } = req.query || {};
    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search?.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const orFilters = [
        { "address.firstName": { $regex: escaped, $options: "i" } },
        { "address.lastName": { $regex: escaped, $options: "i" } },
        { "address.email": { $regex: escaped, $options: "i" } },
        { "address.city": { $regex: escaped, $options: "i" } },
        { "address.phone": { $regex: escaped, $options: "i" } },
        { paymentMethod: { $regex: escaped, $options: "i" } },
      ];
      if (mongoose.Types.ObjectId.isValid(search.trim())) {
        orFilters.push({ _id: search.trim() });
      }
      filter.$or = orFilters;
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({ count: orders.length, orders });
  } catch (error) {
    console.log("allOrders error", error.message);
    return res.status(500).json({ message: `allOrders error ${error.message}` });
  }
};

/**
 * Updates an order's fulfillment status (admin only).
 */
export const updateStatus = async (req, res) => {
  try {
    const { orderId, status } = req.body || {};
    if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
      return res.status(400).json({ message: "Valid orderId is required" });
    }
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({ message: "Order status updated", order });
  } catch (error) {
    console.log("updateStatus error", error.message);
    return res
      .status(500)
      .json({ message: `updateStatus error ${error.message}` });
  }
};
