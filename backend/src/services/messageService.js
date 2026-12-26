import MessageModel from "../models/messageModel.js";

export default class MessageService {
  constructor() {
    this.messageModel = new MessageModel();
  }

  async sendMessage({ sender, receiver, content }) {
    if (!sender || !receiver || !content) throw new Error("Invalid message data");
    return await this.messageModel.createMessage({ sender, receiver, content });
  }

  async getConversation(userA, userB) {
    return await this.messageModel.getConversation(userA, userB);
  }

  async markConversationRead(sender, receiver) {
    return await this.messageModel.markRead(sender, receiver);
  }

  async getUnreadCount(userId) {
    return await this.messageModel.unreadCountForUser(userId);
  }

  async deleteConversation(userA, userB) {
    return await this.messageModel.deleteConversation(userA, userB);
  }
}
