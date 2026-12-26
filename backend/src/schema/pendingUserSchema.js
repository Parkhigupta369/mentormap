import mongoose from "mongoose";

const pendingUserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // Already hashed
    role: { type: String, enum: ['student', 'mentor'], required: true },
    // Role-specific data stored as JSON
    additionalData: { type: mongoose.Schema.Types.Mixed },
    verificationToken: { type: String, required: true },
    verificationTokenExpires: { type: Date, required: true },
  },
  { timestamps: true }
);

export default pendingUserSchema;
