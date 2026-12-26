import mongoose from "mongoose";
import messageSchema from "../schema/messageSchema.js";

const Message = mongoose.model("Message", messageSchema);

export default class MessageModel {
  async createMessage(data) {
    const msg = new Message(data);
    return await msg.save();
  }

  async getConversation(userA, userB) {
    return await Message.find({
      $or: [
        { sender: userA, receiver: userB },
        { sender: userB, receiver: userA },
      ],
    }).sort({ createdAt: 1 });
  }
  

  async markRead(sender, receiver) {
    return await Message.updateMany({ sender, receiver, read: false }, { $set: { read: true } });
  }

  async unreadCountForUser(userId) {
    return await Message.countDocuments({ receiver: userId, read: false });
  }

  async deleteConversation(userA, userB) {
    return await Message.deleteMany({
      $or: [
        { sender: userA, receiver: userB },
        { sender: userB, receiver: userA },
      ],
    });
  }
}
