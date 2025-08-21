const User = require('../model/userModel');
const Profile = require("../model/ProfileModel");
const bcrypt = require('bcrypt');
var jwt = require('jsonwebtoken');


async function createUserController(req, res, next) {
  try {
    const data = {
      name: req.body.name,
      email: req.body.email,
      password: req.body.password
    };

    if (!data.name || !data.email || !data.password) {
      return res.status(400).json({
        message: "Please provide all details"
      });
    }

    const checkUser  = await User.findOne({ email: data.email });
    if (checkUser ) {
      return res.status(400).json({
        message: "User  already exists with this email"
      });
    }

    const encryptedPassword = await bcrypt.hash(data.password, 10);
    data.password = encryptedPassword; 

    const user = new User(data);
    await user.save();

    const profileData ={
      user: user._id,
      bio: "",
      profilePicture: "",
      skills: [],
      github: "",
      linkedin: "",
      portfolioUrl: ""
    }
    const profile = new Profile(profileData);
    await profile.save();

    res.status(201).json({
      message: "User  created successfully",
      user: user
    });
  } catch (error) {
    console.error(error); 
    res.status(500).json({
      message: "Error creating user",
      error: error.message
    });
  }
}

async function LoginHandlerController(req, res) {
  try {
    const email = req.body.email;
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide all details"
      });
    }

    const checkUser  = await User.findOne({ email }).select('+password');
    if (!checkUser ) {
      return res.status(400).json({
        message: "User  does not exist with this email"
      });
    }

    const checkPassword = await bcrypt.compare(password, checkUser .password);
    if (checkPassword) {

      const token = jwt.sign({
        id: checkUser._id, 
        role: checkUser.role,
      },
      process.env.AUTH_SECRET_KEY, 
      {
        expiresIn: "1h"
      }
      
    );
      return res.status(200).json({
        message: "Login successful",
        accessToken: token
      });
      
    } else {
      return res.status(400).json({
        message: "Login failed",
      });
    }
  } catch (error) {
    console.error(error); // Log the error for debugging
    res.status(500).json({
      message: "Error during login",
      error: error.message
    });
  }
}
async function getUserListController(req, res) {
  const userList = await User.find();
  res.status(200).json({
    message: "User list fetched Successfully",
    users: userList
  });
}
async function updateProfileMeController(req, res) {

}
async function viewMyProfileController(req, res) {
  const { id } = req.user;
  
}
async function updateProfileofUserController(req, res) {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name: name.trim() },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error updating user", error: error.message });
  }
}

module.exports = {
  createUserController,
  LoginHandlerController,
  getUserListController,
  updateProfileMeController,
  viewMyProfileController,
  updateProfileofUserController
}
