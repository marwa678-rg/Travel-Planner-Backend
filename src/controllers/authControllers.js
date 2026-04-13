
//Imports
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
//Internal imports
const { registerSchema, verifySchema, loginSchema, resendOtpSchema, resetPasswordSchema, forgotPasswordSchema } = require("../validation/userValidate");
const{User} =require("../models/User");
const { generateOtp } = require("../utils/generateOtp");
const{sendMail}= require("../utils/sendMails");





//Todo:REGISTER ROUTE
async function register(req,res){
  try {
  //Validate 
    const{error,value}=registerSchema.validate(req.body,{abortEarly:false,});
    if(error){
      return res.status(400).json({messages:error.details.map((e)=>e.message)})
    }
  //Extract Data
    const{email,password,name}=value;
  //checkuser
    const userExisting = await User.findOne({email});
  if(userExisting){
    return res.status(400).json({message:"User Already Exists"});
  }
  //Hash Password
    const hashPassword = await bcrypt.hash(password,12);
  //Generate Otp  & OTP expire
    const {otp,otpExpires}=generateOtp();

//createUser
    const user= await User.create({
          name,
          email,
          password:hashPassword,
          otp,
          otpExpires,
        });
//sendMail
  await sendMail(email,"otp code",`Your OTP IS : ${otp}`);
  res.status(201).json({message:"OTP  Sent To Your Mail"});
    } catch (error) {
      console.log(error);
      res.status(500).json({message:"Internal Server Error"})
      
    }
}


//Verify OTP

  async function verifyOtp(req,res){
    try {
      //validate
      const{error,value}=verifySchema.validate(req.body,{abortEarly:false,});
      if(error){
        return res.status(400).json({messages:error.details.map((e)=>e.message)});
      }    
      //Extract Data
      const{email,otp}=value;
      //validate user
      const user = await User.findOne({email});
      if(!user){
        return res.status(400).json({message:"Invalid Email"});
      }
      //validate otp
      if(user.otp !== otp || user.otpExpires < Date.now()){
        return res.status(400).json({message:"Invalid otp or Expired otp "});
      }  
      //verify user
      user.isVerify=true;
      //clear otp 
      user.otp= undefined;
      user.otpExpires=undefined;
      //saveuser
      await user.save();
      res.status(200).json({message:"Account Verified Successfuly"});
    } catch (error) {
      console.log(error);
      res.status(500).json({message:"Internal Server Error"})
    }
  }


  //Login 
  async function login(req,res){
    try {
      //validate
      const {error,value}=loginSchema.validate(req.body,{abortEarly:false,});
      if(error){
        return res.status(400).json({messsages:error.details.map((e)=>e.message)});

      }
      //Extract Data
      const {email,password}=value;
      //check user 
      const user = await User.findOne({email});
      if(!user){
        return res.status(400).json({message:"Invalid Email"});
      }
      const isMatch = await bcrypt.compare(password,user.password);
      if(!isMatch){
        return res.status(400).json({message:"Invalid Email or Password"});

      }
      //check is verify
      if(!user.isVerify){
        return res.status(403).json({message:"Acconunt Not Verified Yet",
          isVerify:false,
          email:user.email,//redirect to verify otp as frontend
        });
      
      }
//Generate Token
const token =jwt.sign({id:user._id,role:user.role},
  process.env.JWT_SECRET,
  {expiresIn:process.env.JWT_EXPIRES_IN}
);
res.json({message:"Loggedin Successfully",token,
  user:{
    id:user._id,
    role:user.role,
    email:user.email,
    name:user.name,
  },
})


    } catch (error) {
       console.log(error);
      res.status(500).json({message:"Internal Server Error"})
    }
  }

//Resend Otp
async function resendOtp(req,res){
  try {
    //validate
    const {error,value}=resendOtpSchema.validate(req.body,{abortEarly:false,});
    if(error){
      return res.status(400).json({message:error.message});
    }
    //Extract Data
    const {email}=value;
    //check user
    const user = await User.findOne({email});
    if(!user){
      return res.status(400).json({message:"This Email is not related to User "});
    }
    //check user Verification 
    if(user.isVerify){
      return res.status(400).json({message:"Your Account is Already Verified"})
    }
    //Limit Otp Resend 
    if(user.otpRequestCount >=2){
      return res.status(400).json({message:"OTP Limit reached ,Try Again Later ..."})
    }
    //Generate OTP & OtpExpires
    const {otp,otpExpires}=generateOtp();
    //update User
    user.otp=otp;
    user.otpExpires=otpExpires;
    user.otpRequestCount +=1;
    //save user
    await user.save();
    //sendEmail
    await sendEmail(email,"New Otp Code",`Your OTP Is: ${otp}`)
    res.json({message:"Otp Sent Successfully ",count:user.otpRequestCount})

  } catch (error) {
       console.log(error);
      res.status(500).json({message:"Internal Server Error"})
  }
}
  
//forgot Password
async function forgotPassword(req,res){
  try {
    //validate
    const {error,value}=forgotPasswordSchema.validate(req.body,{abortEarly:false,});
    if(error){
      return res.status(400).json({message:error.message})
    }
    //Extract Data
    const {email}=value;
    //checkUser
    const user = await User.findOne({email});
    if(!user){
      return res.status(400).json({message:"This Email is not related to user"});
    }
    //generate Token 
      const resetPasswordToken = crypto.randomBytes(32).toString("hex");
      const resetPasswordExpires = Date.now()+ 10*60*1000; //10 minites
      //UpdateUser
      user.resetPasswordToken = resetPasswordToken;
      user.resetPasswordExpires= resetPasswordExpires;
      //save User 
      await user.save();
    //Send Mail
    const resetUrl =`${process.env.CLIENT_ORIGIN}/reset-password/${resetPasswordToken}`
    await sendMail(email,"Reset Password",`
  <h3>Password Reset</h3>
  <p>Click The Button To Reset Your Password :</p>
  <a href="${resetUrl}" 
  style="
  display:inline-block;
  padding:10px 16px;
  background:#7c3aed;
  color:#fff;
  text-decoration:none;
  border-radius:6px;
  font-weight:bold;">
  Reset Password
  </a>
  `)
      res.json({message:"Reset Password Link To Your Mail ."})
  } catch (error) {
     console.log(error);
      res.status(500).json({message:"Internal Server Error"})
  }
}

//Reset Password
async function resetPassword(req,res){
  try {
    //Vlidate
    const{error,value}=resetPasswordSchema.validate(req.body,{abortEarly:false,});
    if(error){
      return res.status(400).json({messages:error.details.map((e)=>e.message)})
    }
    //Extract Data
    const{token,newPassword}=value;
    //check Token
    const user = await User.findOne({
      resetPasswordToken:token,
      resetPasswordExpires:{$gt:Date.now()},
    });
    if(!user){
      return res.status(400).json({message:"Invalid Token or Expired"});
    }
    //Hash New Password
    const password= await bcrypt.hash(newPassword,12);
    //Update User
    user.password = password;
    //clear
    user.resetPasswordToken=undefined;
    user.resetPasswordExpires= undefined;
    //save User
    await user.save();
    res.json({message:"Password Changed Successfully"});

  } catch (error) {
     console.log(error);
      res.status(500).json({message:"Internal Server Error"})
  }
}


// Get My Info
async function myInfo(req,res){
  try {
    //extract User From Authmiddleware
    const userId = req.user?.id;
    //avoid Send Sensitive Data
    const user = await User.findById(userId).select("-password -otp ");
    //check user
    if(!user){
      return res.status(404).json({message:"User Not Found"});
    }
    res.status(200).json(user);

    
  } catch (error) {
    console.log(error);
      res.status(500).json({message:"Internal Server Error"})
  }
}
  module.exports={
    register,
    verifyOtp,
    login,
    resendOtp,
    forgotPassword,
    resetPassword,
    myInfo,
    
  }