const User = require('../models/user');
const OTPModel = require('../models/otpModel')
const bcrypt=require('bcryptjs')
const jwt=require('jsonwebtoken');
const sendMail = require('../utils/sendMail');
const user = require('../models/user');

class AuthController {
    //REGISTER
    async register (req, res) {
        
        try{
            const {name, email, password} = req.body;
        if(!name || !email || !password){
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }
        const existUser = await User.findOne({email})
        if(existUser){
             return res.status(400).json({
                success:false,
                message:"User already exists"
            })
        }
        const salt = await bcrypt.genSalt(10);
        const hashPassword = await bcrypt.hash(password,salt);
        const userData = new User({
            name,
            email,
            password:hashPassword

        })
        const user = await userData.save();
        await sendMail(req,user);
        return res.status(201).json({
                success: true,
                message: "User registered successfully and otp is send to your email",
                data:user
            })
        }catch(error){
             return res.status(500).json({
                success: false,
                message: err.message,
            })
        }
    }
    //VERIFY-OTP
    async verify(req,res){
        try{
            const {email,otp} = req.body;
            if( !email || !otp){
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }
        const existingUser = await User.findOne({email});
        if(!existingUser){
            return res.status(400).json({
                success:false,
                message:"Email doesn't exist"
            })
        }
        const emailVerification = await OTPModel.findOne({userId: existingUser._id, otp})
        if(!emailVerification){
            if(!existingUser.is_verified) {
                return res.status(400).json({
                success:false,
                message:"Invalid OTP"
            })
            }
            return res.status(400).json({
                success:false,
                message:"Invalid OTP"
            })
        }
        //check if OTP is expired
        const currentTime = new Date();
        const expirationTime = new Date(emailVerification.createdAt.getTime() + 5 * 60 * 1000)
        if(currentTime > expirationTime) {
            //OTP expired, send new OTP
            await sendMail(req,existingUser);
            return res.status(400).json({
                success:false,
                message:"OTP expired, new OTP sent to your mail"
            })
        }
        //OTP is valid

        await OTPModel.deleteMany({userId:existingUser._id});
        //  mark user as verified
            existingUser.is_verified = true;
            await existingUser.save();
        return res.status(200).json({
            success:true,
            message:"Email verified successfully"
        })
        }catch(error){
             return res.status(500).json({
                success: false,
                message: error.message,
            })
        }
    }
    //LOGIN
    async login(req,res){
        try{
            const {email,password} = req.body
            if( !email || !password){
            return res.status(400).json({
                success:false,
                message:"All fields are required"
            })
        }
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success:false,
                message:"user not found"
            })
        }
        const isMatch = await bcrypt.compare(password,user.password)
        if(!isMatch){
            return res.status(400).json({
                success:false,
                message:"Password do not match"
            })
        }
        if(!user.is_verified){
            return res.status(401).json({
                success:false,
                message:"Your account is not verified"
            })
        }
        const token = jwt.sign({
            id:user._id,
            name:user.name,
            email:user.email,
            role:user.role
        },process.env.ACCESS_TOKEN_SECRET,{expiresIn:"1h"})
        
        return res.status(200).json({
            success:true,
            message:"user login successful",
            token:token,
        })
        }catch(error){
             return res.status(500).json({
                success: false,
                message: err.message,
            })
        }
    }
    //DASHBOARD
    async dashboard(req,res){
        try{
            return res.status(200).json({
                success:true,
                message:`welcome to ${req.user.role} dashboard`,
                data:req.user
            })

        }catch(error){
            console.log(error);
        }
    }
}

module.exports = new AuthController();