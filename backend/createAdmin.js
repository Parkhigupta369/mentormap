import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import adminSchema from "./src/schema/adminSchema.js";

dotenv.config();

const Admin = mongoose.model("Admin", adminSchema);

const createSuperAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");

    const adminName = process.env.ADMIN_NAME || "Super Admin";
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error("Please set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file");
      process.exit(1);
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log("Admin already exists!");
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create admin
    const admin = new Admin({
      name: adminName,
      email: adminEmail,
      password: hashedPassword,
      role: "admin",
      isSuperAdmin: true,
    });

    await admin.save();
    console.log("✅ Super Admin created successfully!");
    console.log(`Email: ${adminEmail}`);
    
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    process.exit(1);
  }
};

createSuperAdmin();
