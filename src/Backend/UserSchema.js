const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    userId: {
      type: Number,
      unique: true,
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true
    },
    mobileNumber: {
      type: Number,
      required: true,
      unique: true
    }
  },
  {
    timestamps: true 
  }
);

module.exports = mongoose.model("User", userSchema);