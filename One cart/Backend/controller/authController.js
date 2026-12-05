import User from "../model/userModel.js"
import validator from "validator"
import bcrypt from "bcryptjs"
import { gentoken } from "../config/token.js"

const setTokenCookie = async (res, userId) => {
    const token = await gentoken(userId)
    res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    })
}

// registration controller
export const register = async (req,res) =>{
    try{
        const {name,email,password} = req.body
        const existUser = await User.findOne({email})
        if(existUser){
            return res.status(400).json({message:"User already exist"})
        }
        if(!validator.isEmail(email)){
            return res.status(400).json({message:"Enter valid email"})
        }
        if(password.length < 8){
            return res.status(400).json({message:"Password must be at least 8 characters"})
        }
        let hashPassword = await bcrypt.hash(password,10)
        
        const user = await User.create({name,email,password:hashPassword})
        await setTokenCookie(res, user._id)
        return res.status(201).json({
            message:"User registered successfully",user})
    }catch(error){
        console.log("register error")
        return res.status(500).json({message:`registor error ${error}`})    
    }
}

// login controller
export const login = async (req,res) =>{
    try{
        let {email,password} = req.body || {};
        if(!email || !password){
            return res.status(400).json({message:"Email and password are required"})
        }
        let user = await User.findOne({email})
        if(!user){
            return res.status(404).json({message:"User is not found"})
        }
        if(!user.password){
            return res.status(400).json({message:"This account uses Google Sign-In. Please continue with Google."})
        }
        let isMatch = await bcrypt.compare(password,user.password)
        if(!isMatch){
            return res.status(400).json({message:"incorrect password"})
        }
        await setTokenCookie(res, user._id)
        return res.status(200).json({message:"Login successfully", user})
    }catch(error){
        console.log("login error")
        return res.status(500).json({message:`login error ${error}`})    
 
    }

}

// google login controller
export const googleLogin = async (req,res) =>{
    try{
        const {name,email} = req.body || {}
        if(!email || !validator.isEmail(email)){
            return res.status(400).json({message:"Valid email is required"})
        }
        let user = await User.findOne({email})
        if(!user){
            user = await User.create({
                name: name?.trim() || email.split("@")[0],
                email
            })
        }
        await setTokenCookie(res, user._id)
        return res.status(200).json({message:"Google authentication successful", user})
    }catch(error){
        console.log("google login error")
        return res.status(500).json({message:`google login error ${error}`})
    }
}

//logout controller
export const logout = async (req,res) =>{
    try{
        res.clearCookie("token")
        return res.status(200).json({message:"logout successfully"})
    }catch(error){
        console.log("logout error")
        return res.status(500).json({message:`logout error ${error}`})    
    }
    
}

