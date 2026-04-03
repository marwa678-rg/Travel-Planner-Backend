

const {generate}=require("otp-generator");

function generateOtp(){

  //Generate otp
  const otp = generate(6,{digits:true,specialChars:false});
  //otp expires
  const otpExpires = Date.now() + 1000*10*60
//10 minits
return{otp,otpExpires}
}

module.exports={generateOtp}