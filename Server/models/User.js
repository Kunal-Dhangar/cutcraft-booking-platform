const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    minlength: [2, "Name must be at least 2 characters"],
    maxlength: [50, "Name must be at most 50 characters"]
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please enter a valid email"
    ]
  },
  passwordHash: {
    type: String,
    required: [true, "Password is required"]
  },
  role: {
    type: String,
    enum: ["user", "barber"],
    default: "user",
    required: true
  },
  imageUrl: {
    type: String, // URL of the user's profile image
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
