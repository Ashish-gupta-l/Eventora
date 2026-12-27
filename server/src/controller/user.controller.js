import { User } from "../model/User.model.js";
import{ randomInt} from "crypto"
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendOtpEmail } from "../utils/email.js";
import { Otp } from "../model/otp.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";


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

      const createdUser = await User.findOne({email}).select("-password");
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
        throw new ApiError(500, "Error sending OTP email");
      }

      //maximum verification attempts

      return res.status(200)
      .json(new ApiResponse(200, createdUser, "User registered successfully. Please check your email for OTP verification."))
  

    } catch (error) {
      throw error;
  }
})



export { registerUser };