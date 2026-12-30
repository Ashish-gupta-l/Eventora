import { User } from "../model/User.model.js";
import{ randomInt} from "crypto"
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOtpEmail } from "../utils/email.js";
import { Otp } from "../model/otp.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const generateAccessAndRefreshToken = async (userId,role)=>{
  try{
    const user = await User.findById(userId);
    if(!user){
      throw new ApiError(404, "User not found");
    }

    const accessToken = await user.GenerateAccessToken();
    const refreshToken = await user.GenerateRefreshToken();

    return {accessToken, refreshToken};
  } 
  catch (error) {
    throw new ApiError(500, "Error while generating Access and Refresh tokens");
  }
}


const registerUser = asyncHandler(async (req, res)=>{
  const {username, email, password} = req.body;
  if(!username || !email || !password){
    throw new ApiError(400, "All fields are mandatory");
  }
  else if(email.includes("@") === false){
    throw new ApiError(400, "Please enter a valid email address");
  }

  const userExists = await User.findOne({$or: [{username}, {email}]});

  if(userExists){
    throw new ApiError(400, "User already exists");
  }

    try {
    
      const user = await User.create({
      username,
      email,
      password,
      role: "user",
      isVerified: false
      })

      const createdUser = await User.findOne({email}).select("-password -refreshToken");
      if(!createdUser){
        throw new ApiError(500, "User registration failed");
      }

      
      // const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otp = randomInt(100000, 1000000).toString();
      console.log(`OTP for ${email}: ${otp}`);
      const otpCreate = await Otp.create({
        email,
        otp,
        action: "account_verification",
      });

      if(!otpCreate){
        throw new ApiError(500, "Error creating OTP");
      }

      const emailSent = await sendOtpEmail(email, otp, "account_verification");
      if(!emailSent){
        console.log(`${email}`);
        
        throw new ApiError(500, "Error sending OTP email");
      }

      //maximum verification attempts

      return res.status(200)
      .json(new ApiResponse(200, createdUser, "User registered successfully. Please check your email for OTP verification."))
  

    } catch (error) {
      throw error;
  }
})

const loginUser = asyncHandler(async (req, res)=>{
  const {email, password} = req.body;
  if(!email || !password){
    throw new ApiError(400, "All fields are mandatory");
  }
  if(email.includes("@") === false){
    throw new ApiError(400, "Please enter a valid email address");
  }

  const user = await User.findOne({email});
  if(!user){
    throw new ApiError(404, "User not found");
  }

  const isPasswordValid = await user.isPasswordMatched(password);
  if(!isPasswordValid){
    throw new ApiError(401, "Invalid password");
  }

  if(!user.isVerified && user.role === "user"){
    const otp = randomInt(100000, 1000000).toString();
    console.log(`OTP for ${email}: ${otp}`);
    await Otp.deleteMany({email, action: "account_verification"});
    await Otp.create({
      email,
      otp,
      action: "account_verification",
    });

    await sendOtpEmail(email, otp, "account_verification");

    throw new ApiError(401, "Please verify your email before logging in");
  }

  const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id, user.role);

  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "strict"
  }

  return res.status(200)
  .cookie("refreshToken", refreshToken, options)
  .cookie("accessToken", accessToken, options)
  .json(new ApiResponse(200, {user:loggedInUser, accessToken, refreshToken}, "User logged in successfully"));
})

const verifyOtp = asyncHandler(async (req,res)=>{
  const {email, otp} = req.body;
  if(!email || !otp){
    throw new ApiError(400, "All fields are mandatory");
  }

  const otpRecord = await Otp.findOne({email,otp, action: "account_verification"});
  if(!otpRecord){
    throw new ApiError(400, "Invalid OTP or OTP has expired");
  }

  const user = await User.findOneAndUpdate({email}, {isVerified: true}, {new: true});
  if(!user){
    throw new ApiError(404, "User not found");
  }

  await Otp.deleteMany({email, action: "account_verification"});

  
  const {accessToken, refreshToken} = await generateAccessAndRefreshToken(user._id, user.role);

  const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "strict"
  }

  return res.status(200)
  .cookie("refreshToken", refreshToken, options)
  .cookie("accessToken", accessToken, options)
  .json(new ApiResponse(200, {user:loggedInUser, accessToken, refreshToken}, "otp verified successfully, user logged in successfully"));
})

export { 
  registerUser,
  loginUser,
  verifyOtp
};