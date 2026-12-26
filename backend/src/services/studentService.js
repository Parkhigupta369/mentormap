import bcrypt from "bcrypt";
import StudentModel from "../models/studentModel.js";
import PendingUserModel from "../models/pendingUserModel.js";
import { generateToken } from "../utils/generateToken.js";
import { validateRegistrationInput, validateLoginInput } from "../utils/validation.js";
import { generateVerificationToken, getVerificationTokenExpiry } from "../utils/tokenUtils.js";
import emailService from "./emailService.js";

export default class StudentService {
  constructor() {
    this.studentModel = new StudentModel();
    this.pendingUserModel = new PendingUserModel();
  }

  async register({ name, email, password, interests, bio }) {
    validateRegistrationInput({ name, email, password });

    // Check if email already exists in students or pending users
    const existingStudent = await this.studentModel.findByEmail(email);
    if (existingStudent) throw new Error("Student already exists");

    const existingPending = await this.pendingUserModel.findByEmail(email);
    if (existingPending) throw new Error("A verification email has already been sent to this email. Please check your inbox or wait before requesting a new one.");

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = generateVerificationToken();
    const verificationTokenExpires = getVerificationTokenExpiry();

    // Store in pending users collection - NOT creating actual student yet
    await this.pendingUserModel.createPendingUser({
      name,
      email,
      password: hashedPassword,
      role: 'student',
      additionalData: { interests, bio },
      verificationToken,
      verificationTokenExpires,
    });

    // Send verification email
    try {
      await emailService.sendVerificationEmail(email, verificationToken, name, 'student');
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

    const student = await this.studentModel.findByEmail(email);
    if (!student) throw new Error("Invalid email or password");

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) throw new Error("Invalid email or password");
    
    // Check if email is verified
    if (!student.isVerified) {
      throw new Error("Please verify your email before logging in. Check your inbox for the verification link.");
    }

    console.log("login successful");
    const token = generateToken(student._id, "student");

    return {
      id: student._id,
      name: student.name,
      email: student.email,
      role: "student",
      isVerified: student.isVerified,
      token,
    };
  }

  async updateProfile(id, updatedData) {
    const student = await this.studentModel.findById(id);
    if (!student) throw new Error("Student not found");
  
    const allowedFields = ["name", "bio", "interests"];
    const updateObj = {};
    
    allowedFields.forEach((field) => {
      if (updatedData[field] !== undefined) {
        updateObj[field] = updatedData[field];
      }
    });

    return await this.studentModel.updateStudent(id, updateObj);
  }

  async getAllStudents(filters = {}) {
    return await this.studentModel.findAll(filters);
  }

  async getStudentById(id) {
    const student = await this.studentModel.findById(id);
    if (!student) throw new Error("Student not found");
    return student;
  }

  async searchStudents(query) {
    if (!query) return await this.studentModel.findAll();
    return await this.studentModel.searchStudents(query);
  }

  // Get students matching mentor's skills
  async getStudentsForMentor(mentorSkills) {
    return await this.studentModel.findMatchingStudents(mentorSkills);
  }

  // Verify email and create actual account
  async verifyEmail(token) {
    // Find pending user by token
    const pendingUser = await this.pendingUserModel.findByVerificationToken(token);
    
    if (!pendingUser) {
      // Maybe the account was already verified, check if it exists
      // Since we deleted the pending user, we can't find it by token anymore
      throw new Error("Invalid or expired verification token. If you already verified your email, please login.");
    }

    // Check if student account already exists
    const existingStudent = await this.studentModel.findByEmail(pendingUser.email);
    if (existingStudent) {
      // Clean up pending user
      await this.pendingUserModel.deletePendingUser(pendingUser._id);
      
      // Account exists - this means it was already verified
      return {
        success: true,
        message: "Your account is already verified! You can now log in."
      };
    }

    // Now create the actual student account
    const student = await this.studentModel.createStudent({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password, // Already hashed
      interests: pendingUser.additionalData?.interests || [],
      bio: pendingUser.additionalData?.bio || '',
      isVerified: true, // Mark as verified since they clicked the link
    });

    // Delete pending user record
    await this.pendingUserModel.deletePendingUser(pendingUser._id);
    
    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(student.email, student.name, 'student');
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
    // Check if already a verified student
    const existingStudent = await this.studentModel.findByEmail(email);
    if (existingStudent) {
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
      await emailService.sendVerificationEmail(email, verificationToken, pendingUser.name, 'student');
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
    const student = await this.studentModel.findByGoogleId(googleProfile.id);
    
    if (student) {
      const token = generateToken(student._id, "student");
      return {
        id: student._id,
        name: student.name,
        email: student.email,
        role: "student",
        isVerified: student.isVerified,
        profilePicture: student.profilePicture,
        authProvider: student.authProvider,
        token,
      };
    }

    // If no student found, it will be created by Passport strategy
    throw new Error("Student not found after Google authentication");
  }
}

