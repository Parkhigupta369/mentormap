import mongoose from "mongoose";
import studentSchema from "../schema/studentSchema.js";

const Student = mongoose.model("Student", studentSchema);

export default class StudentModel {
  async createStudent(data) {
    const student = new Student(data);
    return await student.save();
  }

  async findByEmail(email) {
    return await Student.findOne({ email });
  }

  async findById(id) {
    return await Student.findById(id).select("-password");
  }

  async findAll(filter = {}) {
    return await Student.find(filter).select("-password");
  }

  async updateStudent(id, data) {
    return await Student.findByIdAndUpdate(id, data, { new: true }).select("-password");
  }

  async searchStudents(query) {
    const searchRegex = new RegExp(query, "i");
    return await Student.find({
      $or: [
        { name: searchRegex },
        { interests: searchRegex },
        { bio: searchRegex }
      ]
    }).select("-password");
  }

  // Get students matching mentor's skills
  async findMatchingStudents(mentorSkills = []) {
    if (!mentorSkills || mentorSkills.length === 0) {
      return await Student.find({}).select("-password").limit(50);
    }

    // Find students whose interests match any of the mentor's skills
    return await Student.find({
      interests: { 
        $in: mentorSkills.map(skill => new RegExp(skill, "i"))
      }
    }).select("-password");
  }

  // Delete student
  async deleteStudent(id) {
    return await Student.findByIdAndDelete(id);
  }

  // Bulk delete students
  async bulkDelete(ids) {
    return await Student.deleteMany({ _id: { $in: ids } });
  }

  // Find by verification token
  async findByVerificationToken(token) {
    return await Student.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() }
    });
  }

  // Verify email
  async verifyEmail(id) {
    return await Student.findByIdAndUpdate(
      id,
      {
        isVerified: true,
        verificationToken: undefined,
        verificationTokenExpires: undefined
      },
      { new: true }
    ).select("-password");
  }

  // Find by Google ID
  async findByGoogleId(googleId) {
    return await Student.findOne({ googleId });
  }
}
