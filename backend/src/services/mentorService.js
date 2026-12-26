import bcrypt from "bcrypt";
import MentorModel from "../models/mentorModel.js";
import PendingUserModel from "../models/pendingUserModel.js";
import { generateToken } from "../utils/generateToken.js";
import { validateRegistrationInput, validateLoginInput } from "../utils/validation.js";
import { generateVerificationToken, getVerificationTokenExpiry } from "../utils/tokenUtils.js";
import emailService from "./emailService.js";

export default class MentorService {
  constructor() {
    this.mentorModel = new MentorModel();
    this.pendingUserModel = new PendingUserModel();
  }

  async register({ name, email, password, skills, bio, experience }) {
    validateRegistrationInput({ name, email, password });

    // Check if email already exists in mentors or pending users
    const existingMentor = await this.mentorModel.findByEmail(email);
    if (existingMentor) throw new Error("Mentor already exists");

    const existingPending = await this.pendingUserModel.findByEmail(email);
    if (existingPending) throw new Error("A verification email has already been sent to this email. Please check your inbox or wait before requesting a new one.");

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = generateVerificationToken();
    const verificationTokenExpires = getVerificationTokenExpiry();

    // Store in pending users collection - NOT creating actual mentor yet
    await this.pendingUserModel.createPendingUser({
      name,
      email,
      password: hashedPassword,
      role: 'mentor',
      additionalData: { skills, bio, experience },
      verificationToken,
      verificationTokenExpires,
    });

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, verificationToken, name, 'mentor');
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw new Error('Failed to send verification email. Please try again later.');
    }

    return {
      message: "Registration pending! Please check your email to verify your account and complete registration."
    };
  }

  async login({ email, password }) {
    validateLoginInput({ email, password });

    const mentor = await this.mentorModel.findByEmail(email);
    if (!mentor) throw new Error("Invalid email or password");

    const isMatch = await bcrypt.compare(password, mentor.password);
    if (!isMatch) throw new Error("Invalid email or password");

    // Check if email is verified
    if (!mentor.isVerified) {
      throw new Error("Please verify your email before logging in. Check your inbox for the verification link.");
    }

    const token = generateToken(mentor._id, "mentor");

    return {
      id: mentor._id,
      name: mentor.name,
      email: mentor.email,
      role: "mentor",
      isVerified: mentor.isVerified,
      token,
    };
  }

  async getAllMentors(filters = {}) {
    return await this.mentorModel.findAll(filters);
  }

  async getMentorById(id) {
    const mentor = await this.mentorModel.findById(id);
    if (!mentor) throw new Error("Mentor not found");
    return mentor;
  }

  async updateProfile(id, updatedData) {
    const mentor = await this.mentorModel.findById(id);
    if (!mentor) throw new Error("Mentor not found");

    const allowedFields = ["name", "bio", "skills", "experience"];
    const updateObj = {};
    
    allowedFields.forEach((field) => {
      if (updatedData[field] !== undefined) {
        updateObj[field] = updatedData[field];
      }
    });

    return await this.mentorModel.updateMentor(id, updateObj);
  }

  async searchMentors(query) {
    if (!query) return await this.mentorModel.findAll();
    return await this.mentorModel.searchMentors(query);
  }

  // Get mentors matching student's interests
  async getMentorsForStudent(studentInterests) {
    return await this.mentorModel.findMatchingMentors(studentInterests);
  }

  async verifyEmail(token) {
    // Find pending user by token
    const pendingUser = await this.pendingUserModel.findByVerificationToken(token);
    
    if (!pendingUser) {
      // Maybe the account was already verified, check if it exists
      throw new Error("Invalid or expired verification token. If you already verified your email, please login.");
    }

    // Check if mentor account already exists
    const existingMentor = await this.mentorModel.findByEmail(pendingUser.email);
    if (existingMentor) {
      // Clean up pending user
      await this.pendingUserModel.deletePendingUser(pendingUser._id);
      
      // Account exists - this means it was already verified
      return {
        success: true,
        message: "Your account is already verified! You can now log in."
      };
    }

    // Now create the actual mentor account
    const mentor = await this.mentorModel.createMentor({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password, // Already hashed
      skills: pendingUser.additionalData?.skills || [],
      bio: pendingUser.additionalData?.bio || '',
      experience: pendingUser.additionalData?.experience || '',
      isVerified: true, // Mark as verified since they clicked the link
    });

    // Delete pending user record
    await this.pendingUserModel.deletePendingUser(pendingUser._id);

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(mentor.email, mentor.name, 'mentor');
    } catch (error) {
      console.error('Failed to send welcome email:', error);
    }

    return {
      success: true,
      message: "Email verified successfully! Your account has been created. You can now log in."
    };
  }

  // Resend verification email
  async resendVerificationEmail(email) {
    // Check if already a verified mentor
    const existingMentor = await this.mentorModel.findByEmail(email);
    if (existingMentor) {
      throw new Error("This account is already verified. Please login.");
    }

    // Find pending user
    const pendingUser = await this.pendingUserModel.findByEmail(email);
    if (!pendingUser) {
      throw new Error("No pending registration found with this email. Please register first.");
    }

    // Generate new token
    const verificationToken = generateVerificationToken();
    const verificationTokenExpires = getVerificationTokenExpiry();

    // Update pending user with new token
    pendingUser.verificationToken = verificationToken;
    pendingUser.verificationTokenExpires = verificationTokenExpires;
    await pendingUser.save();

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, verificationToken, pendingUser.name, 'mentor');
    } catch (error) {
      console.error('Failed to send verification email:', error);
      throw new Error('Failed to send verification email. Please try again later.');
    }

    return {
      message: "Verification email resent successfully. Please check your inbox."
    };
  }

  // Google OAuth callback handler
  async handleGoogleAuth(googleProfile) {
    const mentor = await this.mentorModel.findByGoogleId(googleProfile.id);
    
    if (mentor) {
      const token = generateToken(mentor._id, "mentor");
      return {
        id: mentor._id,
        name: mentor.name,
        email: mentor.email,
        role: "mentor",
        isVerified: mentor.isVerified,
        profilePicture: mentor.profilePicture,
        authProvider: mentor.authProvider,
        token,
      };
    }

    // If no mentor found, it will be created by Passport strategy
    throw new Error("Mentor not found after Google authentication");
  }
}
