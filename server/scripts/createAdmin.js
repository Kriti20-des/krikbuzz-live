require("dotenv").config();

const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL.trim().toLowerCase();

    let admin = await User.findOne({ email });

    if (admin) {
      admin.name = "Krikbuzz Admin";
      admin.password = process.env.ADMIN_PASSWORD;
      admin.role = "admin";
      await admin.save();
    } else {
      admin = await User.create({
        name: "Krikbuzz Admin",
        email,
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
      });
    }

    console.log("Admin account created/updated successfully");
    console.log("Admin email:", admin.email);

  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();