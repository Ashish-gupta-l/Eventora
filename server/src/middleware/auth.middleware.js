import jwt from "jsonwebtoken"
import { User } from "../model/user.model.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"

export const verifyJWT = asyncHandler(async (req,res,next)=>{
    try {
        const token = req.cookies?.accessToken || req.headers("Authorization")?.replace("Bearer","")
        if(!token){
            throw new ApiError(401,"Unauthorized access");
        }

        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decoded._id).select("-password -refreshToken");

        if(!user){
            throw new ApiError(401,"Unauthorized access");
        }

        req.user = user;
        next();
        
    } catch (error) {
        throw new ApiError(401,error.message || "Unauthorized access");
    }
})

export const verifyAdmin = asyncHandler(async (req,res,next)=>{
    try {
        if(!req.user || req.user.role !== "admin"){
            throw new ApiError(401,"Unauthorized access");
        }
        next();
    } catch (error) {
        throw new ApiError(401,error.message || "Unauthorized access");
    }
})