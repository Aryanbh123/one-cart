import express from "express";
import {
  allOrders,
  placeOrder,
  updateStatus,
  userOrders,
} from "../controller/orderController.js";
import adminAuth from "../middleware/adminAuth.js";
import isAuth from "../middleware/isAuth.js";

const orderRoutes = express.Router();

// Admin order routes
orderRoutes.get("/list", adminAuth, allOrders);
orderRoutes.post("/status", adminAuth, updateStatus);

// Storefront user order routes
orderRoutes.post("/place", isAuth, placeOrder);
orderRoutes.get("/userorders", isAuth, userOrders);

export default orderRoutes;
