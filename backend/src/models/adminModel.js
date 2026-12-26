import mongoose from "mongoose";
import adminSchema from "../schema/adminSchema.js";

const Admin = mongoose.model("Admin", adminSchema);

export default class AdminModel {
  async createAdmin(data) {
    const admin = new Admin(data);
    return await admin.save();
  }

  async findByEmail(email) {
    return await Admin.findOne({ email });
  }

  async findById(id) {
    return await Admin.findById(id).select("-password");
  }

  async findAll() {
    return await Admin.find({}).select("-password");
  }

  async updateAdmin(id, data) {
    return await Admin.findByIdAndUpdate(id, data, { new: true }).select("-password");
  }

  async deleteAdmin(id) {
    return await Admin.findByIdAndDelete(id);
  }
}
