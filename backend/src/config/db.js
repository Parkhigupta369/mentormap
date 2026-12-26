import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); 

class Database {
  constructor() {
    this.mongoUri = process.env.MONGO_URI;
  }

  async connect() {
    try {
      await mongoose.connect(this.mongoUri);
      console.log("MongoDB connected successfully");
    } catch (error) {
      console.error(" MongoDB connection error:", error.message);
      process.exit(1);
    }
  }
}

export default new Database();
