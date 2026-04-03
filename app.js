const DatabaseConnection = require("./app/config/dbcon");
const express = require('express');
const ejs = require('ejs');
const path = require('path');


const app = express();
DatabaseConnection();
app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.set('view engine','ejs');
app.set("views", path.join(__dirname, "views"));
app.use(express.static("public"));

const authRoute = require('./app/routes/authRoute');
app.use('/api',authRoute)

const port = 3003

app.listen(port,()=>{
    console.log("server is running on port",port);
    
})