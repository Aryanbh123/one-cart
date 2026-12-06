import express from "express";
import {
  deleteUser,
  getAdmin,
  getAllUsers,
  getCurrentUser,
} from "../controller/userController.js";
import adminAuth from "../middleware/adminAuth.js";
import isAuth from "../middleware/isAuth.js";

const userRoutes = express.Router();

// Storefront user route
userRoutes.get("/getcurrentuser", isAuth, getCurrentUser);

// Admin user routes
userRoutes.get("/getadmin", adminAuth, getAdmin);
userRoutes.get("/all", adminAuth, getAllUsers);
userRoutes.delete("/:id", adminAuth, deleteUser);

export default userRoutes;
