import mongoose from "mongoose";
import User from "../model/userModel.js";

/**
 * Returns the authenticated storefront user's profile (excluding password).
 */
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "user is not found" });
    }
    return res.status(200).json(user);
  } catch (error) {
    console.log("getCurrentUser error", error.message);
    return res.status(500).json({ message: `getCurrentUser error ${error}` });
  }
};

/**
 * Returns the authenticated admin session details verified by adminAuth.
 */
export const getAdmin = async (req, res) => {
  try {
    const email = req.adminEmail;
    if (!email) {
      return res.status(404).json({ message: "Admin is not found" });
    }
    return res.status(200).json({ email, role: "admin" });
  } catch (error) {
    console.log("getAdmin error", error.message);
    return res.status(500).json({ message: `getAdmin error ${error}` });
  }
};

/**
 * Lists all registered storefront users for the admin panel (supports ?search=).
 */
export const getAllUsers = async (req, res) => {
  try {
    const search = req.query?.search?.trim();
    const filter = search
      ? {
          $or: [
            { name: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
            { email: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } },
          ],
        }
      : {};

    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: users.length, users });
  } catch (error) {
    console.log("getAllUsers error", error.message);
    return res.status(500).json({ message: `getAllUsers error ${error}` });
  }
};

/**
 * Deletes a storefront user account by ID (admin only).
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const deletedUser = await User.findByIdAndDelete(id).select("-password");
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res
      .status(200)
      .json({ message: "User deleted successfully", user: deletedUser });
  } catch (error) {
    console.log("deleteUser error", error.message);
    return res.status(500).json({ message: `deleteUser error ${error}` });
  }
};
