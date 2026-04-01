
//Imports
const express = require("express");
const cors = require("cors");
const dotenv =require("dotenv");
//Internal Imports
const { connectToDatabase } = require("./config/dbConfig");

//Global Config
dotenv.config();  

//APP
const app = express();

//Global MiddleWares
app.use(express.json());
app.use= (cors({origin:JSON.parse(process.env.PRODUCTION_ENV)?
  process.env.CLIENT_ORIGIN:"*"
}));

const PORT = process.env.PORT || 3000;

//RateLimiter

//Main Route
app.get("/",(request,response)=>{
  response.send("Welcome to Travel Planner Application")
});

//API ROUTES



//Connect to DataBase
connectToDatabase();


//Server Connection
app.listen(PORT ,()=>{
  console.log(`Server is Running @ port :${PORT}`)
});