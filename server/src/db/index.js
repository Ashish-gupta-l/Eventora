import mongoose from "mongoose";
import { mongodb_name } from "../constant.js";

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(`${process.env.MONGODB_URI}/${mongodb_name}`);
    console.log(`MongoDB connected || ${connection.connection.host}`);
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

export default connectDB;