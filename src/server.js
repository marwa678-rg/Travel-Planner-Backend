
//Imports
const express = require("express");
const cors = require("cors");
const dotenv =require("dotenv");
const rateLimit = require("express-rate-limit");
//Internal Imports
const { connectToDatabase } = require("./config/dbConfig");
const authRoutes = require("./routes/authRoutes");
//Global Config
dotenv.config();  

//APP
const app = express();

//Global MiddleWares
app.use(express.json());
app.use(cors({
  origin:JSON.parse(process.env.PRODUCTION_ENV)?
  process.env.CLIENT_ORIGIN:"*"
}));

const PORT = process.env.PORT || 3000;

//RateLimiter
const limiter = rateLimit({
  windowMs:15*60*1000,
  max:100,
});
app.use(limiter);
//Main Route
app.get("/",(request,response)=>{
  response.send("Welcome to Travel Planner Application")
});

//API ROUTES
app.use("/api/v1/auth",authRoutes)


//Connect to DataBase
connectToDatabase();


//Server Connection
app.listen(PORT ,function(){
  console.log(`Server is Running @ port :${PORT}`)
});