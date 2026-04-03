
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");

//Global config
dotenv.config();


//Auth Middleware
function authMiddleware(request,response,next){
try {
  //validate headers
  const auth = request.headers["authorization"];
    if(!auth){
      return response.status(401).json({message:"Unauthorized"})
    }
  //validate token 
  const token = auth.split("")[1];
  if(!token){
    return response.status(401).json({message:"Unauthorized"});

  }

  //verifyToken
  const payload = jwt.verify(token,process.env.JWT_SECRET)
  //attach user info to request
  request.user = payload;
  next();
} catch (error) {
  console.log(error)
  response.status(401).json({message:"Unauthorized"})
}
}

module.exports ={authMiddleware};