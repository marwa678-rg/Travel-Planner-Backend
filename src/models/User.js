
const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({

  //_______________AUth______________________
  email:{type:String,unique:true,required:true,trim:true},
  password:{type:String,required:true},
  role:{type:String,enum:["user","admin"],default:"user"},

  //_________________Profile___________________
  name:{type:String,minLength:2,maxLength:30,required:true},
  
//_________________verification____________________
isVerify:{type:Boolean,default:false},
otp:{type:String,maxlength:6},
otpExpires:{type:Date},
//count of requests of otp => prevent spam
otpRequestCount:{type:Number,default:0},

//for password
resetPasswordToken:{type:String},
resetPasswordExpires:{type:Date},

});

const User = mongoose.model("User ", userSchema);
module.exports ={User};