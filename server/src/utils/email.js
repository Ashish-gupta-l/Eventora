import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config({
    path: "../../.env",
});

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
  service: "Gmail",  
//   secure: false, // use STARTTLS (upgrade connection to TLS after connecting)
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOtpEmail = async (email, otp, type) => {
    try{
        const title = type === "account_verification" ? "Account Verification" : "Event Booking";
        const msg = type === "account_verification" ? "Please use the following OTP to verify your account." : "Please use the following OTP to complete your event booking.";

        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: title,
            html: `
                <h2>Eventora - Email Verification</h2>
                <p>Your OTP is: <strong>${otp}</strong></p>
                <p>This OTP is valid for 5 minutes.</p>
                <p>${msg}</p>`
        });

        return true; // return karna jaruri hai nhi to ye function undefined return karega aur email send hone ke baad bhi error throw karega.
    } catch (error) {
        console.error("Error sending OTP email:", error);
        throw error;
    }
}


const sendBooking = async (email, Username, eventTitle) => {
    try{
       
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: `Event Booking confirmed - ${eventTitle}`,
            html: `
                <h2>Hi ${Username}</h2>
                <p>Your booking for the event <strong>${eventTitle}</strong> is successfully confirmed.</p>
                <p>Thank you for choosing Eventora.</p>`
        });
        return true;
    } catch (error) {
        console.error("Error sending booking confirmation email:", error);
        throw error;
    }
}

export { sendOtpEmail, sendBooking };