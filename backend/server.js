import express from "express";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import cors from "cors";
import passport from "passport";
import connectDB from "./src/config/db.js";
import cleanupService from "./src/services/cleanupService.js";
import configureGoogleAuth from "./src/config/passport.js";

import studentRoutes from "./src/routes/studentRoutes.js";
import mentorRoutes from "./src/routes/mentorRoutes.js";
import messageRoutes from "./src/routes/messageRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";

dotenv.config();
connectDB.connect();

const app = express();

// Trust proxy for production environments (Render, Heroku, etc.)
// This allows Express to trust the X-Forwarded-Proto header from reverse proxies
// which is necessary for secure cookies to work properly
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// CORS configuration
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:5176",
  process.env.FRONTEND_URL, // From .env for production
].filter(Boolean); // Remove undefined values

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

// Initialize Passport
app.use(passport.initialize());
configureGoogleAuth();

app.use("/api/students", studentRoutes);
app.use("/api/mentors", mentorRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => res.send("Backend is running"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  // Start cleanup jobs for unverified accounts
  cleanupService.startCleanupJobs();
});
