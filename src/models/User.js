
const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({

  //_______________AUth______________________
  email:{type:String,unique:true,required:true,trim:true},
  password:{type:String,required:true},
  role:{type:String,enum:["user","admin"],default:"user"},

  //_________________Profile___________________
  name:{type:String,minLength:2,maxLength:30,required:true},
  avatar:{type:String,default:""},
  bio:{type:String,maxlength:200},
  location:{type:String,maxlength:50},
  preferences:{type:[String],default:[]},

  
//_________________verification____________________
isVerify:{type:Boolean,default:false},
otp:{type:String,maxlength:6},
otpExpires:{type:Date},
//count of requests of otp => prevent spam
otpRequestCount:{type:Number,default:0},

//for password
resetPasswordToken:{type:String},
resetPasswordExpires:{type:Date},

},{timestamps:true});

const User = mongoose.model("User",userSchema);
module.exports ={User};