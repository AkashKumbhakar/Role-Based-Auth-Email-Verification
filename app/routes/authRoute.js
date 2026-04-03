const express=require('express');
const AuthController = require('../controllers/authController');
const authCheck = require('../middlewares/authCheck');



const router=express.Router();


router.post('/register',AuthController.register)
router.post('/verify-otp',AuthController.verify)
router.post('/login',AuthController.login)

router.get('/dashboard',authCheck,AuthController.dashboard)



module.exports=router