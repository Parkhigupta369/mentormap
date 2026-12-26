import mongoose from "mongoose";
import mentorSchema from "../schema/mentorSchema.js";

const Mentor = mongoose.model("Mentor", mentorSchema);

export default class MentorModel {
  async createMentor(data) {
    const mentor = new Mentor(data);
    return await mentor.save();
  }

  async findByEmail(email) {
    return await Mentor.findOne({ email });
  }

  async findById(id) {
    return await Mentor.findById(id).select("-password");
  }

  async findAll(filter = {}) {
    return await Mentor.find(filter).select("-password");
  }

  async updateMentor(id, data) {
    return await Mentor.findByIdAndUpdate(id, data, { new: true }).select("-password");
  }

  async searchMentors(query) {
    const searchRegex = new RegExp(query, "i");
    return await Mentor.find({
      $or: [
        { name: searchRegex },
        { skills: searchRegex },
        { bio: searchRegex },
        { experience: searchRegex }
      ]
    }).select("-password");
  }

  // Get mentors matching student's interests
  async findMatchingMentors(studentInterests = []) {
    if (!studentInterests || studentInterests.length === 0) {
      return await Mentor.find({}).select("-password").limit(50);
    }

    // Find mentors whose skills match any of the student's interests
    return await Mentor.find({
      skills: { 
        $in: studentInterests.map(interest => new RegExp(interest, "i"))
      }
    }).select("-password");
  }

  // Delete mentor
  async deleteMentor(id) {
    return await Mentor.findByIdAndDelete(id);
  }

  // Bulk delete mentors
  async bulkDelete(ids) {
    return await Mentor.deleteMany({ _id: { $in: ids } });
  }

  // Find by verification token
  async findByVerificationToken(token) {
    return await Mentor.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: Date.now() }
    });
  }

  // Verify email
  async verifyEmail(id) {
    return await Mentor.findByIdAndUpdate(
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
    return await Mentor.findOne({ googleId });
  }
}
