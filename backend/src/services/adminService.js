import bcrypt from "bcrypt";
import AdminModel from "../models/adminModel.js";
import StudentModel from "../models/studentModel.js";
import MentorModel from "../models/mentorModel.js";
import { generateToken } from "../utils/generateToken.js";
import { validateRegistrationInput, validateLoginInput } from "../utils/validation.js";

export default class AdminService {
  constructor() {
    this.adminModel = new AdminModel();
    this.studentModel = new StudentModel();
    this.mentorModel = new MentorModel();
  }

  async login({ email, password }) {
    validateLoginInput({ email, password });

    const admin = await this.adminModel.findByEmail(email);
    if (!admin) throw new Error("Invalid email or password");

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) throw new Error("Invalid email or password");

    const token = generateToken(admin._id, "admin");

    return {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: "admin",
      isSuperAdmin: admin.isSuperAdmin,
      token,
    };
  }

  // Get all students with pagination
  async getAllStudents(page = 1, limit = 20, search = "") {
    const skip = (page - 1) * limit;
    let query = {};
    
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query = {
        $or: [
          { name: searchRegex },
          { email: searchRegex },
          { interests: searchRegex }
        ]
      };
    }

    const students = await this.studentModel.findAll(query);
    const total = students.length;
    const paginatedStudents = students.slice(skip, skip + limit);

    return {
      students: paginatedStudents,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Get all mentors with pagination
  async getAllMentors(page = 1, limit = 20, search = "") {
    const skip = (page - 1) * limit;
    let query = {};
    
    if (search) {
      const searchRegex = new RegExp(search, "i");
      query = {
        $or: [
          { name: searchRegex },
          { email: searchRegex },
          { skills: searchRegex }
        ]
      };
    }

    const mentors = await this.mentorModel.findAll(query);
    const total = mentors.length;
    const paginatedMentors = mentors.slice(skip, skip + limit);

    return {
      mentors: paginatedMentors,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  // Delete single student
  async deleteStudent(id) {
    const student = await this.studentModel.findById(id);
    if (!student) throw new Error("Student not found");
    
    await this.studentModel.deleteStudent(id);
    return { message: "Student deleted successfully" };
  }

  // Delete single mentor
  async deleteMentor(id) {
    const mentor = await this.mentorModel.findById(id);
    if (!mentor) throw new Error("Mentor not found");
    
    await this.mentorModel.deleteMentor(id);
    return { message: "Mentor deleted successfully" };
  }

  // Bulk delete students
  async bulkDeleteStudents(ids) {
    const result = await this.studentModel.bulkDelete(ids);
    return { message: `${result.deletedCount} students deleted successfully`, deletedCount: result.deletedCount };
  }

  // Bulk delete mentors
  async bulkDeleteMentors(ids) {
    const result = await this.mentorModel.bulkDelete(ids);
    return { message: `${result.deletedCount} mentors deleted successfully`, deletedCount: result.deletedCount };
  }

  // Get dashboard statistics
  async getDashboardStats() {
    const students = await this.studentModel.findAll();
    const mentors = await this.mentorModel.findAll();

    return {
      totalStudents: students.length,
      totalMentors: mentors.length,
      totalUsers: students.length + mentors.length,
      recentStudents: students.slice(-5).reverse(),
      recentMentors: mentors.slice(-5).reverse(),
    };
  }

  // Update student by admin
  async updateStudent(id, data) {
    return await this.studentModel.updateStudent(id, data);
  }

  // Update mentor by admin
  async updateMentor(id, data) {
    return await this.mentorModel.updateMentor(id, data);
  }
}
