import express from "express"
import { adminLogin, adminLogout, googleLogin, login, logout, register } from "../controller/authController.js"

const authRoutes = express.Router()

authRoutes.post("/registration",register)
authRoutes.post("/login",login)
authRoutes.post("/googlelogin",googleLogin)
authRoutes.post("/admin",adminLogin)
authRoutes.get("/adminlogout",adminLogout)
authRoutes.get("/logout",logout)

export default authRoutes