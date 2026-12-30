import express from "express";
import cors from "cors";


const app = express();
app.use(cors({
    origin : process.env.CORS_ORIGIN,
    credentials : true
}));


app.use(express.json({limit: "16kb"})) //user data ko json me convert karega
app.use(express.urlencoded({extended:true, limit: "16kb"}))   //html form se aane wale data ko read karega
app.use(express.static("public"))   //Public folder ki static files ko directly browser mein accessible banana.


//import
import userRouter from "./routes/user.routes.js"

//decleare
app.use("/api/v1/user", userRouter);

export {app} 