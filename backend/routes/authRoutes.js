const express = require("express");
const router = express.Router();
const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

router.post("/register", async(req,res)=>{
  const {name,email,password} = req.body;

  const exist = await Student.findOne({email});
  if(exist){
    return res.status(400).json({msg:"Email already exists"});
  }

  const hashed = await bcrypt.hash(password,10);

  const user = await Student.create({
    name,
    email,
    password:hashed
  });

  res.json(user);
});

router.post("/login", async(req,res)=>{
  const {email,password} = req.body;

  const user = await Student.findOne({email});

  if(!user){
    return res.status(400).json({msg:"Invalid login"});
  }

  const ok = await bcrypt.compare(password,user.password);

  if(!ok){
    return res.status(400).json({msg:"Invalid login"});
  }

  const token = jwt.sign(
    {id:user._id},
    process.env.JWT_SECRET,
    {expiresIn:"1d"}
  );

  res.json({token});
});

module.exports = router;