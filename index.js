const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./db");
dotenv.config();
connectDB();
const userModel = require("./model/userModel");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  return res.status(200).json({
    message: "greeting app is working",
    status: "success",
  });
});


app.post("/register", async (req, res) => {
  const { username, name, email, password } = req.body;

  try {
    const userEmailExist = await userModel.findOne({ email });

    if (userEmailExist) {
      return res.status(400).json({ message: "email already exist" });
    }

    const userNameExist = await userModel.findOne({ username });
    if (userNameExist) {
      return res.status(400).json({ message: "Username already exist" });
    }

    const userObj = new userModel({
      username: username,
      name: name,
      email: email,
      password: password,
    });

    console.log(userObj);

    const userDb = await userObj.save();

    console.log("data saved");

    return res.send({
      status: 201,
      message: "User created successfully",
      user: userDb,
    });
  } catch (error) {
    return res.status(500).json({
      status: 500,
      message: "Server Error",
      error: error.message,
    });
  }
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await userModel.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.password !== password) {
      return res.status(401).json({ message: "Invalid password" });
    }

    return res.status(200).json({
      message: "Login successful",
      user,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/google-login", async (req, res) => {
  const { name, email, profilePhoto } = req.body;

  try {
    let user = await userModel.findOne({ email });

    if (user) {
      return res.status(200).json({
        message: "Login success",
        user,
      });
    }

    const newUser = new userModel({
      name,
      email,
      username: email.split("@")[0],
      profilePhoto,
      password: "GOOGLE_AUTH_USER",
    });

    const savedUser = await newUser.save();

    return res.status(201).json({
      message: "User created",
      user: savedUser,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


app.patch("/userupdate/:email", async (req, res) => {
  console.log("update profile execute");
  const email = req.params.email;
  const needToUpdateInfo = req.body;

  try {
    const find = await userModel.find({ email: email });

    const updatedInfo = await userModel.findOneAndUpdate(
      { email },
      needToUpdateInfo,
      { new: true },
    );

    if (!updatedInfo) {
      return res.status(404).json({ message: "User not found" });
    }

    return res
      .status(200)
      .json({ message: "Profile updated successfully", updatedInfo });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong", error });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port:${process.env.PORT}`);
});
