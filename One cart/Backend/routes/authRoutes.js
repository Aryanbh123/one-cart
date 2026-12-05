import express from "express"
import { googleLogin, login, logout, register } from "../controller/authController.js"

const authRoutes = express.Router()

authRoutes.post("/registration",register)
authRoutes.post("/login",login)
authRoutes.post("/googlelogin",googleLogin)
authRoutes.get("/logout",logout)

export default authRoutes