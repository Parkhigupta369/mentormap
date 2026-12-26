import MessageService from "../services/messageService.js";

export default class MessageController {
  constructor() {
    this.messageService = new MessageService();
  }

  sendMessage = async (req, res) => {
    try {
      const sender = req.user.id;
      const { receiver, content } = req.body;
      const message = await this.messageService.sendMessage({ sender, receiver, content });
      res.status(201).json({ success: true, data: message });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  getConversation = async (req, res) => {
    try {
      const userA = req.user.id;
      const userB = req.params.userId;
      const messages = await this.messageService.getConversation(userA, userB);
      res.status(200).json({ success: true, data: messages });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  markRead = async (req, res) => {
    try {
      const sender = req.params.userId; // messages from this sender
      const receiver = req.user.id;
      await this.messageService.markConversationRead(sender, receiver);
      res.status(200).json({ success: true, message: 'Messages marked as read' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  unreadCount = async (req, res) => {
    try {
      const userId = req.user.id;
      const count = await this.messageService.getUnreadCount(userId);
      res.status(200).json({ success: true, data: { unread: count } });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  deleteConversation = async (req, res) => {
    try {
      const userA = req.user.id;
      const userB = req.params.userId;
      await this.messageService.deleteConversation(userA, userB);
      res.status(200).json({ success: true, message: 'Conversation deleted successfully' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };
}
