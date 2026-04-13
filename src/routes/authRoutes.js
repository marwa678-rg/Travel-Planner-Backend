
const express = require("express");
const { authMiddleware } = require("../middlewares/authMiddleware");
const {register,verifyOtp,login,resendOtp,forgotPassword,resetPassword,
  myInfo
}=require("../controllers/authControllers");


const router = express.Router();


//Todo:Register
router.post("/register",register)

//Todo:VerifyOtp
router.post("/verify-otp",verifyOtp)

//Todo:Login
router.post("/login",login)

//Todo :Resend Otp
router.post("/resendOtp",resendOtp)


//Todo:forgot password
router.post("/forgotPassword",forgotPassword)

//Todo:resetPassword
router.post("/resetPassword",resetPassword)

//Todo:get my Info
router.get("/myInfo",authMiddleware,myInfo)



module.exports = router;