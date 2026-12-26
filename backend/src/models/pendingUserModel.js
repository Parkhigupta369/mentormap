import mongoose from "mongoose";
import pendingUserSchema from "../schema/pendingUserSchema.js";

const PendingUser = mongoose.model("PendingUser", pendingUserSchema);

export default class PendingUserModel {
  async createPendingUser(data) {
    const pendingUser = new PendingUser(data);
    return await pendingUser.save();
  }

  async findByVerificationToken(token) {
    const now = new Date();
    return await PendingUser.findOne({
      verificationToken: token,
      verificationTokenExpires: { $gt: now }
    });
  }

  async findByEmail(email) {
    return await PendingUser.findOne({ email });
  }

  async deletePendingUser(id) {
    return await PendingUser.findByIdAndDelete(id);
  }

  async deleteExpiredPendingUsers() {
    const now = new Date();
    return await PendingUser.deleteMany({
      verificationTokenExpires: { $lt: now }
    });
  }
}
